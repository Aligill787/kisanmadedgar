import sys
import json
import base64
import io
import os

import numpy as np
from PIL import Image

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
import tensorflow as tf

BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, "assets", "models", "cotton_disease_model.tflite")
LABELS_PATH = os.path.join(BASE_DIR, "assets", "models", "cotton_model_labels.json")

_INTERPRETER = None
_INPUT_DETAILS = None
_OUTPUT_DETAILS = None
_CLASS_NAMES = None
_CLASS_TO_ID = None
_IMAGE_SIZE = 180


def load_labels():
    global _CLASS_NAMES, _CLASS_TO_ID, _IMAGE_SIZE
    with open(LABELS_PATH, "r", encoding="utf-8") as f:
        config = json.load(f)

    _IMAGE_SIZE = int(config.get("imageSize", 180))
    classes = config["classes"]
    _CLASS_NAMES = [item["name"] for item in classes]
    _CLASS_TO_ID = {item["name"]: item["diseaseId"] for item in classes}


def get_interpreter():
    global _INTERPRETER, _INPUT_DETAILS, _OUTPUT_DETAILS
    if _INTERPRETER is None:
        load_labels()
        _INTERPRETER = tf.lite.Interpreter(model_path=MODEL_PATH)
        _INTERPRETER.allocate_tensors()
        _INPUT_DETAILS = _INTERPRETER.get_input_details()
        _OUTPUT_DETAILS = _INTERPRETER.get_output_details()
    return _INTERPRETER, _INPUT_DETAILS, _OUTPUT_DETAILS


def softmax(x):
    x = np.array(x, dtype=np.float32)
    e_x = np.exp(x - np.max(x))
    return e_x / e_x.sum(axis=0)


def to_probabilities(output_data):
    output_data = np.array(output_data, dtype=np.float32).flatten()
    if (
        output_data.size > 0
        and np.all(output_data >= 0)
        and np.all(output_data <= 1.01)
        and abs(float(output_data.sum()) - 1.0) < 0.05
    ):
        return output_data
    return softmax(output_data)


def preprocess_image(img: Image.Image, input_details, scale_mode: str):
    shape = input_details[0]["shape"]
    height = int(shape[1]) if len(shape) >= 2 else _IMAGE_SIZE
    width = int(shape[2]) if len(shape) >= 3 else _IMAGE_SIZE
    dtype = input_details[0]["dtype"]

    resized = img.resize((width, height))
    arr = np.array(resized, dtype=np.float32)

    if scale_mode == "0_1":
        arr = arr / 255.0
    elif scale_mode != "0_255":
        raise ValueError(f"Unknown scale mode: {scale_mode}")

    arr = np.expand_dims(arr, axis=0)

    if dtype == np.uint8:
        arr = np.clip(arr * 255.0, 0, 255).astype(np.uint8)

    return arr.astype(dtype)


def run_inference(img_array):
    interpreter, input_details, output_details = get_interpreter()
    interpreter.set_tensor(input_details[0]["index"], img_array)
    interpreter.invoke()
    output_data = interpreter.get_tensor(output_details[0]["index"])[0]
    return to_probabilities(output_data)


def choose_best_prediction(img: Image.Image):
    interpreter, input_details, _ = get_interpreter()

    candidates = []
    for scale_mode in ("0_1", "0_255"):
        try:
            arr = preprocess_image(img, input_details, scale_mode)
            probs = run_inference(arr)
            top_idx = int(np.argmax(probs))
            top_conf = float(probs[top_idx])
            second_conf = float(np.partition(probs, -2)[-2]) if probs.size > 1 else 0.0
            margin = top_conf - second_conf
            candidates.append(
                {
                    "scale_mode": scale_mode,
                    "probs": probs,
                    "top_idx": top_idx,
                    "top_conf": top_conf,
                    "margin": margin,
                }
            )
        except Exception:
            continue

    if not candidates:
        raise RuntimeError("Model inference failed for all preprocessing modes")

    # Prefer the prediction with the strongest separation between top-1 and top-2.
    best = max(candidates, key=lambda item: (item["margin"], item["top_conf"]))
    return best


def build_top_predictions(probs, limit=3):
    order = np.argsort(probs)[::-1][:limit]
    predictions = []
    for idx in order:
        idx = int(idx)
        name = _CLASS_NAMES[idx]
        predictions.append(
            {
                "disease_id": _CLASS_TO_ID[name],
                "disease_name": name,
                "confidence": float(probs[idx]),
            }
        )
    return predictions


def main():
    try:
        input_data = sys.stdin.read()
        if not input_data:
            print(json.dumps({"error": "No input provided", "success": False}))
            return

        data = json.loads(input_data)
        base64_img = data.get("image", "")
        if not base64_img:
            print(json.dumps({"error": "No image provided", "success": False}))
            return

        img_data = base64.b64decode(base64_img)
        img = Image.open(io.BytesIO(img_data)).convert("RGB")

        best = choose_best_prediction(img)
        probs = best["probs"]
        predicted_class_index = best["top_idx"]
        predicted_class_name = _CLASS_NAMES[predicted_class_index]
        confidence = best["top_conf"]

        result = {
            "success": True,
            "disease_id": _CLASS_TO_ID[predicted_class_name],
            "disease_name": predicted_class_name,
            "confidence": confidence,
            "preprocess_mode": best["scale_mode"],
            "top_predictions": build_top_predictions(probs),
        }
        print(json.dumps(result))

    except Exception as e:
        print(json.dumps({"error": str(e), "success": False}))


if __name__ == "__main__":
    main()
