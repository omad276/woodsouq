// AcoustiCal — Phase 0 iOS Spike
// ================================
// PURPOSE: prove three things on a real device before committing to the
// architecture.  Log the numbers; they are the deliverable, not the code.
//
// GO / NO-GO EXPERIMENTS (run all three before Phase 1):
//
//   1. BACKGROUND CAPTURE — lock the screen while recording and confirm
//      buffers keep arriving.  If they stop, AVAudioSession with
//      .playAndRecord + .allowBluetooth is not active enough; you need
//      a silent background audio track to hold the session alive.
//
//   2. IMU ISOLATION — record motion while chewing vs while doing head
//      turns only.  If the distributions overlap, jaw motion cannot be
//      isolated from head motion with the headphone IMU, and
//      imu_activity_floor in EngineConfig must be set so the gate falls
//      back to audio-only for everyone.
//
//   3. LATENCY — measure time from buffer receipt to gate decision.
//      Target: < 250 ms end-to-end at 16 kHz / 0.5 s frames.
//
// NOT TESTED IN THIS FILE:  this scaffold compiles on the basis of
// documented Apple APIs (iOS 16+, AirPods Pro 2+).  It has not been run
// through Xcode or on a device.  Treat it as the starting point for the
// spike, not finished code.  You WILL fix compile details.
//
// DEPENDENCIES:  none beyond the system frameworks listed in the imports.
// Add AVFoundation, CoreMotion, and Accelerate to your target.

import AVFoundation
import CoreMotion
import Accelerate
import Foundation

// MARK: - Config (must match EngineConfig in acousticat_core.py)

private enum Config {
    static let sampleRate: Double = 16_000
    static let frameSeconds: Double = 0.5
    static let imuActivityFloor: Double = 0.05   // matches EngineConfig default
}

// MARK: - IMU Activity (mirrors imu_activity() in acousticat_core.py)

private func imuActivity(_ samples: [CMDeviceMotion]) -> Double {
    guard samples.count > 1 else { return 0 }
    let mags = samples.map { m -> Double in
        let a = m.userAcceleration
        return (a.x * a.x + a.y * a.y + a.z * a.z).squareRoot()
    }
    let mean = mags.reduce(0, +) / Double(mags.count)
    let variance = mags.map { ($0 - mean) * ($0 - mean) }.reduce(0, +) / Double(mags.count)
    return variance.squareRoot()
}

// MARK: - Phase 0 Spike Controller

@MainActor
final class Phase0SpikeController: NSObject {

    // MARK: Audio

    private let audioEngine = AVAudioEngine()
    private var frameBuffer: [Float] = []
    private let frameSamples: Int

    // MARK: IMU

    private let motionManager = CMHeadphoneMotionManager()
    private var imuWindow: [CMDeviceMotion] = []
    private let imuWindowSamples = 400   // ~2 s at 200 Hz

    // MARK: Logging

    private var frameIndex = 0

    override init() {
        frameSamples = Int(Config.sampleRate * Config.frameSeconds)
        super.init()
    }

    // MARK: - Start

    func start() {
        configureAudioSession()
        startAudioCapture()
        startIMU()
        print("[Phase0] spike started — lock screen now to test background capture")
    }

    func stop() {
        audioEngine.stop()
        motionManager.stopDeviceMotionUpdates()
        print("[Phase0] stopped")
    }

    // MARK: - Audio session
    // .playAndRecord keeps the session alive when the screen locks.
    // .allowBluetooth routes through AirPods rather than the built-in mic.

    private func configureAudioSession() {
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playAndRecord,
                                    mode: .measurement,
                                    options: [.allowBluetooth, .allowBluetoothA2DP])
            try session.setPreferredSampleRate(Config.sampleRate)
            try session.setActive(true)
        } catch {
            print("[Phase0] AVAudioSession error:", error)
        }
    }

    // MARK: - Audio capture

    private func startAudioCapture() {
        let input = audioEngine.inputNode
        let format = AVAudioFormat(standardFormatWithSampleRate: Config.sampleRate, channels: 1)
            ?? input.outputFormat(forBus: 0)

        input.installTap(onBus: 0, bufferSize: 4096, format: format) { [weak self] buffer, _ in
            self?.handleAudioBuffer(buffer)
        }

        do {
            try audioEngine.start()
        } catch {
            print("[Phase0] AVAudioEngine start error:", error)
        }
    }

    private func handleAudioBuffer(_ buffer: AVAudioPCMBuffer) {
        guard let channelData = buffer.floatChannelData?[0] else { return }
        let samples = Array(UnsafeBufferPointer(start: channelData,
                                                count: Int(buffer.frameLength)))
        frameBuffer.append(contentsOf: samples)

        while frameBuffer.count >= frameSamples {
            let frame = Array(frameBuffer.prefix(frameSamples))
            frameBuffer.removeFirst(frameSamples)
            processFrame(frame)
        }
    }

    // MARK: - Per-frame processing (placeholder gate)

    private func processFrame(_ samples: [Float]) {
        frameIndex += 1
        let rms = rmsLevel(samples)

        // Placeholder gate: RMS floor only (replace with trained model).
        // The Python engine's full feature vector (spectral entropy, centroid,
        // MFCC) requires a bridged Python runtime or a re-implementation in
        // Swift/Accelerate — that is Phase 1 work, not this spike.
        let gateDecision = rms > 0.01 ? "POSSIBLE_EATING" : "AMBIENT_DROP"

        print(String(format: "[Phase0] frame %04d  rms=%.4f  gate=%@",
                     frameIndex, rms, gateDecision))

        // Experiment 1: if this log stops printing after screen lock, the
        // background audio session is not configured correctly.
    }

    // MARK: - IMU

    private func startIMU() {
        guard CMHeadphoneMotionManager.isDeviceMotionAvailable() else {
            print("[Phase0] CMHeadphoneMotionManager not available — wired or non-Pro AirPods?")
            return
        }

        motionManager.startDeviceMotionUpdates(to: .main) { [weak self] motion, error in
            guard let self, let motion else { return }
            self.imuWindow.append(motion)
            if self.imuWindow.count > self.imuWindowSamples {
                self.imuWindow.removeFirst()
            }
            if self.imuWindow.count == self.imuWindowSamples {
                self.evaluateIMU()
            }
        }
    }

    private func evaluateIMU() {
        let activity = imuActivity(imuWindow)
        let fallback = activity < Config.imuActivityFloor
        print(String(format: "[Phase0] IMU activity=%.4f  audio_centric_fallback=%@",
                     activity, fallback ? "YES" : "no"))
        // Experiment 2: chew while keeping your head still and watch this
        // number.  If activity stays below imuActivityFloor even while
        // chewing, the jaw motion is too subtle for this sensor — set
        // imuActivityFloor = 0 to always use audio-centric mode.
    }

    // MARK: - Helpers

    private func rmsLevel(_ samples: [Float]) -> Float {
        var rms: Float = 0
        vDSP_rmsqv(samples, 1, &rms, vDSP_Length(samples.count))
        return rms
    }
}

// MARK: - Minimal SwiftUI harness (add to your ContentView for the spike)
//
// import SwiftUI
//
// struct Phase0View: View {
//     @State private var controller: Phase0SpikeController?
//     @State private var running = false
//
//     var body: some View {
//         VStack(spacing: 24) {
//             Text("Phase 0 Spike").font(.headline)
//             Text(running ? "Running — check Xcode console" : "Tap to start")
//             Button(running ? "Stop" : "Start") {
//                 if running {
//                     controller?.stop(); controller = nil; running = false
//                 } else {
//                     let c = Phase0SpikeController(); c.start()
//                     controller = c; running = true
//                 }
//             }
//             .buttonStyle(.borderedProminent)
//         }
//         .padding()
//     }
// }
