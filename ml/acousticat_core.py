#!/usr/bin/env python3
"""
AcoustiCal v2.2 — Reference Core Engine (pre-training)
======================================================

A behavioral / mindful-eating signal engine. It does NOT estimate calories or
macronutrients. It turns earbud audio (+ optional headphone IMU) into:

  Tier 1 (descriptive mechanical states): Hard/Crisp, Dense/Chewy,
          Soft/Low-resistance, Fluid/Non-masticated.
  Tier 2 (derived behavioral metrics): rolling bite rate, chews-per-bite,
          inter-bite interval, and a personalized pacing comparison.

DESIGN PRINCIPLE: every output label must be falsifiable from the raw signal
alone, and stay descriptive rather than evaluative.

--------------------------------------------------------------------------------
WHAT IS REAL vs WHAT IS A STUB  (read before extending)
--------------------------------------------------------------------------------
REAL (working, testable now):
  * DSP features: spectral entropy (Welch PSD), centroid, band-energy ratio,
    ZCR, crest factor, log-mel + MFCC.
  * Chew detection (envelope peak-picking) and bite segmentation.
  * Rolling-window bite-based pacing and personalized calibration with guards.
  * IMU fallback decided over an aggregate window (not a single frame).
  * Fail-safe gate: audio is PASSED only on positive evidence of mastication;
    everything else is DROPPED, so bystander speech is never retained.

STUB (architecture is correct; the DECISION RULE must be replaced by a model
trained on Phase-1 labeled data):
  * SpeechGate     -> the threshold rule is a transparent placeholder; the
                      .train(X, y) hook and full feature vector are ready for a
                      logistic-regression / small MFCC CNN drop-in.
  * TextureClassifier -> same: placeholder rule now, .train(X, y) hook ready.

NOTE: passing the bundled self-test only proves the arithmetic is internally
consistent on synthetic signals. It is NOT validation of real-world accuracy.
"Verified" status is earned only after Phase-1 data goes through a trained
classifier. The placeholder thresholds will also raise false positives on loud
broadband non-speech noise (that is what training fixes); they are tuned to
fail safe on the privacy-critical case (human voice).

Dependencies: numpy, scipy.  Run `python3 acousticat_core.py` for the self-test.
"""

from __future__ import annotations

import warnings
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from scipy.fft import dct
from scipy.signal import welch


# ----------------------------------------------------------------------------
# Configuration
# ----------------------------------------------------------------------------
@dataclass
class EngineConfig:
    sample_rate: int = 16_000          # Hz; 16k keeps the high band that marks crisp textures
    frame_seconds: float = 0.5
    n_mfcc: int = 13
    n_mels: int = 26
    fmin: float = 50.0
    fmax: Optional[float] = None

    # --- Fail-safe gate thresholds (placeholder rule; tune / replace via train) ---
    gate_ambient_rms_floor: float = 0.01      # below this RMS -> ambient, drop
    gate_speech_entropy_max: float = 0.50     # below this entropy -> harmonic/voiced -> drop
    gate_mastication_entropy_min: float = 0.75
    gate_mastication_centroid_min: float = 1200.0
    gate_min_confidence: float = 0.55         # used only by the trained model path

    # Chew detection
    chew_min_interval_s: float = 0.20
    chew_peak_k: float = 2.0

    # Bite segmentation
    inter_bite_gap_s: float = 1.5

    # Pacing
    pacing_window_s: float = 45.0
    pacing_alert_sigma: float = 2.0
    haptic_arm_seconds: float = 6.0
    haptic_rearm_seconds: float = 8.0

    # IMU fallback
    imu_activity_floor: float = 0.05

    def nyquist(self) -> float:
        return self.sample_rate / 2.0

    def resolved_fmax(self) -> float:
        return self.fmax if self.fmax is not None else self.nyquist()


# ----------------------------------------------------------------------------
# DSP utilities (REAL)
# ----------------------------------------------------------------------------
def to_float_mono(audio: np.ndarray) -> np.ndarray:
    """Accept int16 / float / multi-channel and return mono float in ~[-1, 1]."""
    x = np.asarray(audio)
    if x.ndim > 1:
        x = x.mean(axis=tuple(range(1, x.ndim)))
    if np.issubdtype(x.dtype, np.integer):
        max_mag = float(np.iinfo(x.dtype).max) or 1.0
        x = x.astype(np.float64) / max_mag
    else:
        x = x.astype(np.float64)
        peak = np.max(np.abs(x)) if x.size else 0.0
        if peak > 1.0:
            x = x / peak
    return x


def power_spectrum(x: np.ndarray, sr: int):
    if x.size < 8:
        return np.array([0.0]), np.array([1e-12])
    nperseg = int(min(512, x.size))
    freqs, psd = welch(x, fs=sr, nperseg=nperseg)
    return freqs, psd + 1e-12


def spectral_entropy(x: np.ndarray, sr: int) -> float:
    """Shannon entropy of the normalized power spectrum, scaled to [0, 1].

    Harmonic/voiced sounds (speech) are peaky -> LOW entropy.
    Broadband transients (crunching) are flat -> HIGH entropy.
    """
    _, psd = power_spectrum(x, sr)
    p = psd / np.sum(psd)
    ent = -np.sum(p * np.log2(p + 1e-12))
    return float(ent / np.log2(len(p))) if len(p) > 1 else 0.0


def spectral_centroid(x: np.ndarray, sr: int) -> float:
    freqs, psd = power_spectrum(x, sr)
    return float(np.sum(freqs * psd) / np.sum(psd))


def band_energy_ratio(x: np.ndarray, sr: int, split_hz: float = 2000.0) -> float:
    freqs, psd = power_spectrum(x, sr)
    total = np.sum(psd)
    high = np.sum(psd[freqs >= split_hz])
    return float(high / total) if total > 0 else 0.0


def zero_crossing_rate(x: np.ndarray) -> float:
    if x.size < 2:
        return 0.0
    return float(np.mean(np.abs(np.diff(np.sign(x))) > 0))


def crest_factor(x: np.ndarray) -> float:
    rms = np.sqrt(np.mean(x ** 2)) if x.size else 0.0
    peak = np.max(np.abs(x)) if x.size else 0.0
    return float(peak / rms) if rms > 1e-9 else 0.0


def _hz_to_mel(f):
    return 2595.0 * np.log10(1.0 + f / 700.0)


def _mel_to_hz(m):
    return 700.0 * (10.0 ** (m / 2595.0) - 1.0)


def mel_filterbank(sr: int, n_fft: int, n_mels: int, fmin: float, fmax: float):
    mels = np.linspace(_hz_to_mel(fmin), _hz_to_mel(fmax), n_mels + 2)
    hz = _mel_to_hz(mels)
    bins = np.floor((n_fft + 1) * hz / sr).astype(int)
    bins = np.clip(bins, 0, n_fft // 2)
    fb = np.zeros((n_mels, n_fft // 2 + 1))
    for i in range(1, n_mels + 1):
        l, c, r = bins[i - 1], bins[i], bins[i + 1]
        if c == l:
            c = l + 1
        if r == c:
            r = c + 1
        for k in range(l, c):
            if c != l:
                fb[i - 1, k] = (k - l) / (c - l)
        for k in range(c, r):
            if r != c:
                fb[i - 1, k] = (r - k) / (r - c)
    return fb


def mfcc(x: np.ndarray, cfg: EngineConfig) -> np.ndarray:
    if x.size < 16:
        return np.zeros(cfg.n_mfcc)
    n_fft = 1
    while n_fft < x.size:
        n_fft <<= 1
    n_fft = min(n_fft, 1024)
    if x.size >= n_fft:
        windowed = x[:n_fft] * np.hanning(n_fft)
    else:
        windowed = np.pad(x, (0, n_fft - x.size)) * np.hanning(n_fft)
    spec = np.abs(np.fft.rfft(windowed, n=n_fft)) ** 2
    fb = mel_filterbank(cfg.sample_rate, n_fft, cfg.n_mels, cfg.fmin, cfg.resolved_fmax())
    mel_energy = np.maximum(fb @ spec, 1e-10)
    log_mel = np.log(mel_energy)
    return dct(log_mel, type=2, norm="ortho")[: cfg.n_mfcc]


def extract_features(x: np.ndarray, cfg: EngineConfig) -> Dict[str, Any]:
    """Shared feature vector consumed by the gate and texture stubs."""
    x = to_float_mono(x)
    return {
        "spectral_entropy": spectral_entropy(x, cfg.sample_rate),
        "spectral_centroid": spectral_centroid(x, cfg.sample_rate),
        "high_band_ratio": band_energy_ratio(x, cfg.sample_rate),
        "zcr": zero_crossing_rate(x),
        "crest_factor": crest_factor(x),
        "rms": float(np.sqrt(np.mean(x ** 2))) if x.size else 0.0,
        "mfcc": mfcc(x, cfg),
    }


# ----------------------------------------------------------------------------
# SpeechGate (fail-safe; v2.1 thresholds as placeholder, train() hook ready)
# ----------------------------------------------------------------------------
class SpeechGate:
    """Decides whether a chunk is mastication vs speech / ambient / other.

    Fail-safe: returns "MASTICATION" ONLY on positive evidence (broadband +
    bright). Harmonic/voiced audio (low entropy) is dropped as speech; quiet
    audio is dropped as ambient; the ambiguous middle is dropped too. So
    bystander conversation is never retained.
    """

    LABELS = ("MASTICATION", "SPEECH", "AMBIENT")

    def __init__(self, cfg: EngineConfig):
        self.cfg = cfg
        self.model = None  # set by .train(); when None, the threshold rule is used

    def train(self, X: np.ndarray, y: np.ndarray):
        """Drop-in hook. X = feature matrix (use _feature_row), y in LABELS.
        Fit e.g. standardized logistic regression or a small MFCC CNN with a
        predict_proba(features)->{label: prob}; store it in self.model."""
        raise NotImplementedError(
            "Provide labeled (mastication / speech / ambient) Phase-1 data and a "
            "model exposing predict_proba(features)->probs over LABELS."
        )

    def _feature_row(self, f: Dict[str, Any]) -> np.ndarray:
        return np.concatenate([
            [f["spectral_entropy"], f["spectral_centroid"] / self.cfg.nyquist(),
             f["high_band_ratio"], f["zcr"], f["crest_factor"], f["rms"]],
            f["mfcc"],
        ])

    def predict(self, features: Dict[str, Any]) -> Tuple[str, Dict[str, Any]]:
        """Returns (status, info). status == 'MASTICATION' means keep; any other
        value is a drop reason: AMBIENT_SILENCE_DROP / NON_EATING_SPEECH_DROP /
        NON_EATING_DROP."""
        # Trained-model path
        if self.model is not None:
            probs = self.model.predict_proba(self._feature_row(features))
            label = max(probs, key=probs.get)
            if label != "MASTICATION" or probs["MASTICATION"] < self.cfg.gate_min_confidence:
                return "NON_EATING_DROP", {"probs": probs}
            return "MASTICATION", {"probs": probs}

        # Placeholder threshold rule (fail-safe, default-to-drop)
        ent = features["spectral_entropy"]
        cen = features["spectral_centroid"]
        rms = features["rms"]
        info = {"entropy": round(ent, 3), "centroid": round(cen, 1), "rms": round(rms, 4)}
        if rms < self.cfg.gate_ambient_rms_floor:
            return "AMBIENT_SILENCE_DROP", info
        if ent < self.cfg.gate_speech_entropy_max:
            return "NON_EATING_SPEECH_DROP", info
        if ent > self.cfg.gate_mastication_entropy_min and cen > self.cfg.gate_mastication_centroid_min:
            return "MASTICATION", info
        return "NON_EATING_DROP", info


# ----------------------------------------------------------------------------
# TextureClassifier (frequency-aware placeholder; train() hook ready)
# ----------------------------------------------------------------------------
class TextureClassifier:
    """Maps a validated mastication chunk to a descriptive mechanical state,
    using frequency-aware features (centroid, high-band ratio, crest factor),
    NOT amplitude alone."""

    LABELS = ("Hard / Crisp", "Dense / Chewy", "Soft / Low-resistance",
              "Fluid / Non-masticated")

    def __init__(self, cfg: EngineConfig):
        self.cfg = cfg
        self.model = None

    def train(self, X, y):
        raise NotImplementedError(
            "Provide labeled texture clips (the four LABELS) and a model with "
            "predict(features)->label. A small CNN on log-mel works well."
        )

    def _placeholder_label(self, f: Dict[str, Any], chew_count_in_chunk: int) -> str:
        if chew_count_in_chunk == 0 and f["rms"] > 0.005:
            return "Fluid / Non-masticated"
        if f["rms"] < 0.01:
            return "Soft / Low-resistance"
        if f["high_band_ratio"] > 0.45 and f["crest_factor"] > 3.5:
            return "Hard / Crisp"
        if f["spectral_centroid"] < 1500 and f["high_band_ratio"] < 0.30:
            return "Dense / Chewy"
        if f["rms"] < 0.04:
            return "Soft / Low-resistance"
        return "Dense / Chewy"

    def predict(self, features: Dict[str, Any], chew_count_in_chunk: int) -> str:
        if self.model is not None:
            return self.model.predict(features)
        return self._placeholder_label(features, chew_count_in_chunk)


# ----------------------------------------------------------------------------
# Chew detection + bite segmentation (REAL)
# ----------------------------------------------------------------------------
def detect_chew_times(audio: np.ndarray, cfg: EngineConfig,
                      chunk_start_s: float = 0.0) -> List[float]:
    """Envelope peak-picking -> list of absolute chew timestamps (seconds)."""
    x = to_float_mono(audio)
    if x.size < 4:
        return []
    env = np.abs(x)
    win = max(1, int(0.02 * cfg.sample_rate))
    env = np.convolve(env, np.ones(win) / win, mode="same")
    thresh = env.mean() + cfg.chew_peak_k * env.std()
    refractory = int(cfg.chew_min_interval_s * cfg.sample_rate)
    times, last = [], -refractory
    for i in range(1, len(env) - 1):
        if (env[i] > thresh and env[i] >= env[i - 1] and env[i] > env[i + 1]
                and i - last >= refractory):
            times.append(chunk_start_s + i / cfg.sample_rate)
            last = i
    return times


def segment_bites(chew_times: List[float], cfg: EngineConfig) -> List[Dict[str, Any]]:
    """Cluster chew timestamps into bites (bursts separated by silent gaps).
    Returns [{start, end, chews}]. Basis of inter-bite interval & chews-per-bite."""
    if not chew_times:
        return []
    chew_times = sorted(chew_times)
    bites, cur = [], [chew_times[0]]
    for t in chew_times[1:]:
        if t - cur[-1] > cfg.inter_bite_gap_s:
            bites.append(cur)
            cur = [t]
        else:
            cur.append(t)
    bites.append(cur)
    return [{"start": b[0], "end": b[-1], "chews": len(b)} for b in bites]


# ----------------------------------------------------------------------------
# IMU utilities (REAL)
# ----------------------------------------------------------------------------
def imu_activity(imu_data: np.ndarray) -> float:
    """Per-axis-aware motion energy: std of per-sample magnitude.
    Accepts (n_samples, n_axes) or (n_axes, n_samples) or 1-D."""
    a = np.asarray(imu_data, dtype=float)
    if a.ndim == 1:
        a = a[:, None]
    # magnitude across the smaller dimension (axes), robust to orientation
    axis = 1 if a.shape[1] <= a.shape[0] else 0
    mag = np.sqrt(np.sum(a ** 2, axis=axis))
    return float(np.std(mag)) if mag.size > 1 else 0.0


# ----------------------------------------------------------------------------
# Calibration (REAL — with guards)
# ----------------------------------------------------------------------------
@dataclass
class UserBaseline:
    bite_rate_mean: float
    bite_rate_std: float
    chews_per_bite_mean: float
    n_sessions: int


def calibrate_user_baseline(sessions: List[Dict[str, Any]], cfg: EngineConfig) -> UserBaseline:
    """sessions: [{'chew_times': [...], 'duration_seconds': float}].
    Guards against empty input and zero-length sessions (previously -> NaN)."""
    bite_rates, cpb = [], []
    for s in sessions:
        dur = s.get("duration_seconds", 0.0)
        if dur <= 0:
            continue
        bites = segment_bites(s.get("chew_times", []), cfg)
        if not bites:
            continue
        bite_rates.append(len(bites) / (dur / 60.0))
        cpb.append(float(np.mean([b["chews"] for b in bites])))
    if not bite_rates:
        raise ValueError("Calibration needs at least one session with detected "
                         "bites and a positive duration.")
    mean_rate = float(np.mean(bite_rates))
    std_rate = max(float(np.std(bite_rates)) if len(bite_rates) > 1 else 0.0,
                   0.15 * mean_rate, 0.5)   # floor so the threshold is never knife-edge
    return UserBaseline(
        bite_rate_mean=round(mean_rate, 2),
        bite_rate_std=round(std_rate, 2),
        chews_per_bite_mean=round(float(np.mean(cpb)), 2),
        n_sessions=len(bite_rates),
    )


# ----------------------------------------------------------------------------
# Pacing engine (REAL — rolling window, bite-based, debounced, neutral framing)
# ----------------------------------------------------------------------------
class PacingEngine:
    """Streaming, rolling-window pacing. Ingest chew timestamps as they arrive;
    metrics reflect the recent window so the live UI can react during the meal.
    Alert is based on BITE CADENCE vs the user's own baseline (not raw CPM).
    Status strings are descriptive, never judgmental."""

    def __init__(self, cfg: EngineConfig, baseline: UserBaseline):
        self.cfg = cfg
        self.baseline = baseline
        self._chews: List[float] = []
        self._above_since: Optional[float] = None
        self._armed = True
        self._last_fire: Optional[float] = None

    def ingest(self, chew_times: List[float]):
        self._chews.extend(chew_times)

    def _window(self, now: float):
        lo = now - self.cfg.pacing_window_s
        return [t for t in self._chews if t >= lo]

    def update(self, now: float) -> Dict[str, Any]:
        win = self._window(now)
        bites = segment_bites(win, self.cfg)
        span_min = self.cfg.pacing_window_s / 60.0
        bite_rate = len(bites) / span_min if bites else 0.0
        cpb = float(np.mean([b["chews"] for b in bites])) if bites else 0.0
        inter_bite = (float(np.mean(np.diff([b["start"] for b in bites])))
                      if len(bites) > 1 else None)

        threshold = (self.baseline.bite_rate_mean
                     + self.cfg.pacing_alert_sigma * self.baseline.bite_rate_std)
        over = bite_rate > threshold

        fire = False
        if over:
            self._above_since = self._above_since or now
            if self._armed and now - self._above_since >= self.cfg.haptic_arm_seconds:
                fire, self._armed, self._last_fire = True, False, now
        else:
            self._above_since = None
            if (not self._armed and self._last_fire is not None
                    and now - self._last_fire >= self.cfg.haptic_rearm_seconds):
                self._armed = True

        return {
            "window_bite_rate_per_min": round(bite_rate, 2),
            "baseline_bite_rate_per_min": self.baseline.bite_rate_mean,
            "chews_per_bite": round(cpb, 2),
            "inter_bite_interval_s": round(inter_bite, 2) if inter_bite else None,
            "pacing_status": ("faster than your usual pace" if over
                              else "consistent with your usual pace"),
            "trigger_soft_haptic": fire,
        }


# ----------------------------------------------------------------------------
# Orchestrator
# ----------------------------------------------------------------------------
class AcoustiCalCoreEngine:
    def __init__(self, user_id: str, cfg: Optional[EngineConfig] = None):
        self.user_id = user_id
        self.cfg = cfg or EngineConfig()
        self.gate = SpeechGate(self.cfg)
        self.texture = TextureClassifier(self.cfg)
        self.baseline: Optional[UserBaseline] = None
        self.pacing: Optional[PacingEngine] = None
        self.imu_fallback = False

    def assess_imu(self, imu_window: np.ndarray) -> Dict[str, Any]:
        """Phase-0: decide audio-centric fallback from an AGGREGATE window."""
        act = imu_activity(imu_window)
        self.imu_fallback = act < self.cfg.imu_activity_floor
        return {"imu_activity": round(act, 4), "audio_centric_fallback": self.imu_fallback}

    def calibrate(self, sessions: List[Dict[str, Any]]) -> UserBaseline:
        self.baseline = calibrate_user_baseline(sessions, self.cfg)
        self.pacing = PacingEngine(self.cfg, self.baseline)
        return self.baseline

    def process_chunk(self, audio: np.ndarray, chunk_start_s: float,
                      imu: Optional[np.ndarray] = None) -> Dict[str, Any]:
        """Gate -> (if eating) chew detect + texture -> feed pacing."""
        feats = extract_features(audio, self.cfg)
        gate_status, gate_info = self.gate.predict(feats)
        if gate_status != "MASTICATION":
            return {"status": gate_status, "gate": gate_info}

        chew_times = detect_chew_times(audio, self.cfg, chunk_start_s)
        result = {
            "status": "EATING",
            "texture": self.texture.predict(feats, len(chew_times)),
            "chews_in_chunk": len(chew_times),
            "gate": gate_info,
        }
        if imu is not None and not self.imu_fallback:
            result["imu_activity"] = round(imu_activity(imu), 4)
        if self.pacing is not None:
            self.pacing.ingest(chew_times)
            result["pacing"] = self.pacing.update(chunk_start_s + self.cfg.frame_seconds)
        return result


# ============================================================================
# Self-test: synthesize signals and exercise the pipeline (no audio file).
# Proves internal consistency only — NOT real-world accuracy.
# ============================================================================
def _synth_crunch(sr, dur=0.5, n_chews=3, level=0.6):
    t = np.arange(int(sr * dur))
    x = np.zeros_like(t, dtype=float)
    for c in np.linspace(0.05, dur - 0.05, n_chews):
        i = int(c * sr)
        burst = np.random.randn(int(0.03 * sr))
        x[i:i + len(burst)] += burst[: len(x) - i]
    return level * x / (np.max(np.abs(x)) + 1e-9)


def _synth_voiced(sr, dur=0.5, f0=140):
    t = np.arange(int(sr * dur)) / sr
    x = sum((1.0 / k) * np.sin(2 * np.pi * f0 * k * t) for k in range(1, 12))
    return 0.6 * x / (np.max(np.abs(x)) + 1e-9)


def _self_test():
    np.random.seed(0)
    cfg = EngineConfig()
    eng = AcoustiCalCoreEngine("demo_user", cfg)
    sr = cfg.sample_rate

    print("=== Phase 0: IMU feasibility ===")
    print(" strong:", eng.assess_imu(np.random.randn(400, 6) * 0.3))
    print(" weak  :", eng.assess_imu(np.random.randn(400, 6) * 0.01))
    eng.imu_fallback = False

    print("\n=== Gate behavior (fail-safe; voice must drop) ===")
    cases = {
        "voiced_vowel": _synth_voiced(sr),
        "two_tone_speech": np.sin(2*np.pi*150*np.linspace(0,0.5,sr//2))
                           + np.sin(2*np.pi*300*np.linspace(0,0.5,sr//2)),
        "quiet_room_noise": np.random.randn(sr//2) * 0.002,
        "crunch": _synth_crunch(sr),
    }
    decisions = {}
    for name, sig in cases.items():
        st, info = eng.gate.predict(extract_features(sig, cfg))
        decisions[name] = st
        print(f" {name:18s} -> {st:24s} {info}")
    assert decisions["voiced_vowel"] != "MASTICATION", "voice leaked"
    assert decisions["two_tone_speech"] != "MASTICATION", "speech leaked"
    assert decisions["quiet_room_noise"] != "MASTICATION", "ambient leaked"
    assert decisions["crunch"] == "MASTICATION", "crunch wrongly dropped"
    print(" OK: voice/speech/ambient dropped, crunch passed.")

    print("\n=== Calibration ===")
    sessions = []
    for _ in range(3):
        ct, t = [], 2.0
        for _b in range(6):
            for _c in range(4):
                ct.append(t); t += 0.4
            t += 3.0
        sessions.append({"chew_times": ct, "duration_seconds": 120.0})
    print(" baseline:", eng.calibrate(sessions))

    print("\n=== Streaming chunk ===")
    r = eng.process_chunk(_synth_crunch(sr), 200.0, imu=np.random.randn(400, 6) * 0.3)
    print(" crunch ->", {k: r[k] for k in ("status", "texture", "chews_in_chunk")})
    print("   pacing:", r.get("pacing"))
    drop = eng.process_chunk(_synth_voiced(sr), 205.0)
    print(" voiced chunk ->", drop["status"])
    assert drop["status"] != "EATING"

    print("\n=== Edge-case guards ===")
    for bad in ([], [{"chew_times": [], "duration_seconds": 0}]):
        try:
            calibrate_user_baseline(bad, cfg)
            print(" guard MISSED:", bad)
        except ValueError as e:
            print(" guard ok:", str(e)[:48], "...")

    print("\nSelf-test complete — internal consistency OK (not real-world validation).")


if __name__ == "__main__":
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        _self_test()
