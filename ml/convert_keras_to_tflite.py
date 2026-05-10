"""
Convert wheatDiseaseModel.h5 (from wheatDisDet.ipynb) to wheat_disease_model.tflite.

Requires: pip install tensorflow

Usage (from repo root):

  python ml/convert_keras_to_tflite.py path/to/wheatDiseaseModel.h5 ml/wheat_disease_model.tflite

The mobile app expects:
  • Input  float32  [1, 64, 64, 3]  values in [0, 1], channel order OpenCV-like BGR stacking
    (notebook trained on cv2 images / 255; we match BGR packing in-app.)
  • Output softmax over 4 classes in LabelBinarizer order (sorted unique folder names):
      Wheat_Leaf_Rust, Wheat_Loose_Smut, Wheat_crown_root_rot, Wheat_healthy
"""

from __future__ import annotations

import argparse
import sys


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("keras_h5", help="Saved Keras model .h5 file")
    ap.add_argument("out_tflite", help="Output .tflite path")
    args = ap.parse_args()

    try:
        import tensorflow as tf
    except ImportError:
        print("Install TensorFlow first: pip install tensorflow", file=sys.stderr)
        return 1

    model = tf.keras.models.load_model(args.keras_h5)
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_bytes = converter.convert()

    with open(args.out_tflite, "wb") as f:
        f.write(tflite_bytes)

    print(f"Wrote {args.out_tflite} ({len(tflite_bytes)} bytes)")
    print("TIP: Upload to HTTPS static hosting or S3/Firebase Storage, then set EXPO_PUBLIC_WHEAT_TFLITE_URL.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
