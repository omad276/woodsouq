#!/usr/bin/env python3
"""
AcoustiCal — Phase 1 Data & Training Harness
============================================

Turns labeled audio into trained gate / texture classifiers that drop straight
into the engine's existing hooks (SpeechGate.model, TextureClassifier.model).

This is the bridge between "the engine exists" and "the engine works on real
data." It does NOT require the iOS app: record samples on ANY device as WAV
files, sort them into labeled folders, and train. The iOS bridge (Phase 0) can
proceed in parallel.

Expected data layout (16 kHz mono WAV recommended; other rates are resampled):

    data/gate/mastication/*.wav
    data/gate/speech/*.wav
    data/gate/ambient/*.wav

    data/texture/hard_crisp/*.wav
    data/texture/dense_chewy/*.wav
    data/texture/soft/*.wav
    data/texture/fluid/*.wav

Usage:
    python3 acousticat_training.py                 # self-contained demo on
                                                   # SYNTHETIC audio (no data needed)
    python3 acousticat_training.py --data ./data   # train on your real recordings

Trained models are saved with joblib and can be reloaded and attached:
    gate_model = load_model("gate_model.joblib")
    engine.gate.model = gate_model       # engine now uses the trained gate

IMPORTANT: the synthetic demo proves the PLUMBING (featurize -> split -> fit ->
attach -> the engine uses it). Real accuracy numbers only mean something on real
recorded audio. Synthetic accuracy is not a product claim.
"""

from __future__ import annotations

import argparse
import glob
import os
import tempfile
from typing import Dict, List, Optional, Tuple

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import joblib

from acousticat_core import (
    EngineConfig, SpeechGate, TextureClassifier, AcoustiCalCoreEngine,
    extract_features, to_float_mono,
)


GATE_LABELS = ["MASTICATION", "SPEECH", "AMBIENT"]
TEXTURE_LABELS = ["Hard / Crisp", "Dense / Chewy", "Soft / Low-resistance",
                  "Fluid / Non-masticated"]

# Folder name -> canonical label
GATE_DIRS = {"mastication": "MASTICATION", "speech": "SPEECH", "ambient": "AMBIENT"}
TEXTURE_DIRS = {"hard_crisp": "Hard / Crisp", "dense_chewy": "Dense / Chewy",
                "soft": "Soft / Low-resistance", "fluid": "Fluid / Non-masticated"}


# ----------------------------------------------------------------------------
# Featurization — MUST match what the engine uses at inference time.
# ----------------------------------------------------------------------------
def feature_row(features: Dict, cfg: EngineConfig) -> np.ndarray:
    """Reuse the exact gate feature vector so training == inference."""
    return SpeechGate(cfg)._feature_row(features)


def load_wav(path: str, cfg: EngineConfig) -> np.ndarray:
    sr, data = wavfile.read(path)
    x = to_float_mono(data)
    if sr != cfg.sample_rate and x.size > 1:
        n = int(round(x.size * cfg.sample_rate / sr))
        x = resample(x, n)
    return x


def frames_from_signal(x: np.ndarray, cfg: EngineConfig) -> List[np.ndarray]:
    """Split a recording into non-overlapping frame_seconds windows."""
    n = int(cfg.frame_seconds * cfg.sample_rate)
    if x.size < n:
        return [x] if x.size > 16 else []
    return [x[i:i + n] for i in range(0, x.size - n + 1, n)]


def build_dataset(root: str, dir_map: Dict[str, str], cfg: EngineConfig
                  ) -> Tuple[np.ndarray, np.ndarray]:
    """Walk labeled folders -> (X rows, y labels). One row per frame."""
    X, y = [], []
    for folder, label in dir_map.items():
        for path in glob.glob(os.path.join(root, folder, "*.wav")):
            x = load_wav(path, cfg)
            for fr in frames_from_signal(x, cfg):
                X.append(feature_row(extract_features(fr, cfg), cfg))
                y.append(label)
    if not X:
        raise ValueError(f"No .wav files found under {root} for {list(dir_map)}")
    return np.array(X), np.array(y)


# ----------------------------------------------------------------------------
# Trained model wrapper — matches the interfaces the engine expects:
#   gate:    model.predict_proba(row)      -> {label: prob}
#   texture: model.predict(features_dict)  -> label
# ----------------------------------------------------------------------------
class TrainedModel:
    def __init__(self, labels: List[str], cfg: EngineConfig):
        self.labels = labels
        self.cfg = cfg
        self.clf = make_pipeline(
            StandardScaler(),
            LogisticRegression(max_iter=2000, class_weight="balanced"),
        )

    def fit(self, X: np.ndarray, y: np.ndarray) -> "TrainedModel":
        self.clf.fit(X, y)
        return self

    # --- gate interface ---
    def predict_proba(self, row: np.ndarray) -> Dict[str, float]:
        probs = self.clf.predict_proba(row.reshape(1, -1))[0]
        classes = list(self.clf.classes_)
        out = {lbl: 0.0 for lbl in self.labels}
        for c, p in zip(classes, probs):
            out[c] = float(p)
        return out

    # --- texture interface ---
    def predict(self, features: Dict) -> str:
        row = feature_row(features, self.cfg).reshape(1, -1)
        return str(self.clf.predict(row)[0])


def save_model(model: TrainedModel, path: str):
    joblib.dump(model, path)


def load_model(path: str) -> TrainedModel:
    return joblib.load(path)


# ----------------------------------------------------------------------------
# Training entry points
# ----------------------------------------------------------------------------
def _train(X, y, labels, cfg, name) -> TrainedModel:
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, random_state=0,
                                           stratify=y)
    model = TrainedModel(labels, cfg).fit(Xtr, ytr)
    pred = [model.clf.predict(r.reshape(1, -1))[0] for r in Xte]
    acc = accuracy_score(yte, pred)
    present = [l for l in labels if l in set(y)]
    cm = confusion_matrix(yte, pred, labels=present)
    print(f"\n[{name}] frames={len(y)}  holdout_acc={acc:.3f}")
    print("  labels:", present)
    print("  confusion (rows=true, cols=pred):")
    for lbl, row in zip(present, cm):
        print(f"   {lbl[:22]:22s} {row}")
    return model


def train_gate(data_dir: Optional[str], cfg: EngineConfig) -> TrainedModel:
    root = data_dir if data_dir else _synth_gate_dir(cfg)
    X, y = build_dataset(os.path.join(root, "gate"), GATE_DIRS, cfg)
    return _train(X, y, GATE_LABELS, cfg, "GATE")


def train_texture(data_dir: Optional[str], cfg: EngineConfig) -> TrainedModel:
    root = data_dir if data_dir else _synth_texture_dir(cfg)
    X, y = build_dataset(os.path.join(root, "texture"), TEXTURE_DIRS, cfg)
    return _train(X, y, TEXTURE_LABELS, cfg, "TEXTURE")


# ----------------------------------------------------------------------------
# Synthetic data generators (demo only) -> writes WAVs so the full file path is
# exercised exactly as it would be with real recordings.
# ----------------------------------------------------------------------------
def _wav(path, x, sr):
    wavfile.write(path, sr, (np.clip(x, -1, 1) * 32767).astype(np.int16))


def _crunch(sr, dur, n, rng):
    t = np.zeros(int(sr * dur))
    for c in np.linspace(0.05, dur - 0.05, n):
        i = int(c * sr); b = rng.standard_normal(int(0.03 * sr))
        t[i:i + len(b)] += b[: len(t) - i]
    return 0.5 * t / (np.max(np.abs(t)) + 1e-9)


def _voiced(sr, dur, f0, rng):
    tt = np.arange(int(sr * dur)) / sr
    x = sum((1.0 / k) * np.sin(2 * np.pi * f0 * k * tt + rng.uniform(0, 1))
            for k in range(1, 14))
    return 0.6 * x / (np.max(np.abs(x)) + 1e-9)


def _synth_gate_dir(cfg) -> str:
    rng = np.random.default_rng(1)
    root = tempfile.mkdtemp(prefix="ac_gate_")
    sr = cfg.sample_rate
    for k in range(40):
        os.makedirs(os.path.join(root, "gate", "mastication"), exist_ok=True)
        _wav(os.path.join(root, "gate", "mastication", f"m{k}.wav"),
             _crunch(sr, 1.0, rng.integers(3, 7), rng), sr)
        os.makedirs(os.path.join(root, "gate", "speech"), exist_ok=True)
        _wav(os.path.join(root, "gate", "speech", f"s{k}.wav"),
             _voiced(sr, 1.0, rng.uniform(110, 220), rng), sr)
        os.makedirs(os.path.join(root, "gate", "ambient"), exist_ok=True)
        _wav(os.path.join(root, "gate", "ambient", f"a{k}.wav"),
             rng.standard_normal(sr) * 0.003, sr)
    return root


def _synth_texture_dir(cfg) -> str:
    rng = np.random.default_rng(2)
    root = tempfile.mkdtemp(prefix="ac_tex_")
    sr = cfg.sample_rate
    tt = np.arange(sr) / sr
    for k in range(40):
        os.makedirs(os.path.join(root, "texture", "hard_crisp"), exist_ok=True)
        _wav(os.path.join(root, "texture", "hard_crisp", f"h{k}.wav"),
             _crunch(sr, 1.0, rng.integers(4, 8), rng), sr)  # bright broadband
        os.makedirs(os.path.join(root, "texture", "dense_chewy"), exist_ok=True)
        chewy = (np.sin(2 * np.pi * rng.uniform(250, 600) * tt)
                 * (0.3 + 0.2 * np.sin(2 * np.pi * 3 * tt)))
        _wav(os.path.join(root, "texture", "dense_chewy", f"c{k}.wav"), chewy, sr)
        os.makedirs(os.path.join(root, "texture", "soft"), exist_ok=True)
        _wav(os.path.join(root, "texture", "soft", f"s{k}.wav"),
             rng.standard_normal(sr) * 0.02, sr)
        os.makedirs(os.path.join(root, "texture", "fluid"), exist_ok=True)
        env = np.exp(-((tt - 0.5) ** 2) / 0.01)
        _wav(os.path.join(root, "texture", "fluid", f"f{k}.wav"),
             rng.standard_normal(sr) * 0.15 * env, sr)
    return root


# ----------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=None,
                    help="root dir with gate/ and texture/ subfolders of WAVs")
    args = ap.parse_args()
    cfg = EngineConfig()

    print("=" * 64)
    print("AcoustiCal Phase-1 training harness",
          "(SYNTHETIC demo)" if not args.data else f"(data: {args.data})")
    print("=" * 64)

    gate_model = train_gate(args.data, cfg)
    texture_model = train_texture(args.data, cfg)

    save_model(gate_model, "gate_model.joblib")
    save_model(texture_model, "texture_model.joblib")
    print("\nSaved gate_model.joblib, texture_model.joblib")

    # Prove the trained models replace the placeholders inside the engine.
    print("\n=== Plugging trained models into the engine ===")
    eng = AcoustiCalCoreEngine("trained_user", cfg)
    eng.gate.model = gate_model
    eng.texture.model = texture_model

    rng = np.random.default_rng(7)
    sr = cfg.sample_rate
    samples = {
        "voiced_speech": _voiced(sr, 0.5, 150, rng),
        "crunch":        _crunch(sr, 0.5, 3, rng),
        "ambient":       rng.standard_normal(sr // 2) * 0.003,
    }
    for name, sig in samples.items():
        st, info = eng.gate.predict(extract_features(sig, cfg))
        tag = "(trained model in use)" if eng.gate.model is not None else ""
        print(f" {name:14s} -> gate: {st:24s} {tag}")

    print("\nReload check:")
    reloaded = load_model("gate_model.joblib")
    g = SpeechGate(cfg); g.model = reloaded
    print("  reloaded gate on a crunch ->",
          g.predict(extract_features(samples["crunch"], cfg))[0])

    print("\nDone. Replace synthetic data with real recordings under --data to "
          "train the production models.")


if __name__ == "__main__":
    main()
