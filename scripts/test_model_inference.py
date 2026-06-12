"""Diagnose cotton disease model predictions (matches predict_disease.py logic)."""
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
import predict_disease as pd

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "models")
IMG_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "images", "diseases", "cotton")


def main():
    pd.get_interpreter()
    print("Model:", pd.MODEL_PATH)
    print("Labels:", pd._CLASS_NAMES)
    print()

    synthetic = {
        "solid_green": Image.new("RGB", (180, 180), (34, 139, 34)),
        "solid_white": Image.new("RGB", (180, 180), (255, 255, 255)),
        "noise": Image.fromarray(np.random.randint(0, 256, (180, 180, 3), dtype=np.uint8)),
    }

    print("=== Synthetic images ===")
    for name, img in synthetic.items():
        best = pd.choose_best_prediction(img)
        idx = best["top_idx"]
        print(
            f"{name:12} -> {pd._CLASS_NAMES[idx]:18} "
            f"({best['top_conf']*100:.1f}%) mode={best['scale_mode']} "
            f"margin={best['margin']:.3f}"
        )
        print(f"             all={np.round(best['probs'], 3)}")

    if os.path.isdir(IMG_DIR):
        print()
        print("=== Sample disease images ===")
        for fname in sorted(os.listdir(IMG_DIR)):
            path = os.path.join(IMG_DIR, fname)
            img = Image.open(path).convert("RGB")
            best = pd.choose_best_prediction(img)
            idx = best["top_idx"]
            print(
                f"{fname:35} -> {pd._CLASS_NAMES[idx]:18} "
                f"({best['top_conf']*100:.1f}%) mode={best['scale_mode']}"
            )


if __name__ == "__main__":
    main()
