## Wheat disease CNN (integrated with Kisaan Pro)

Training code and notebook from your **`wheat-disease-detection`** project are copied to:

`ml/wheat-disease-detection-reference/`

The notebook trains a 4‑class wheat CNN (**64×64** RGB tensors from OpenCV, divided by **255**) and saves **`wheatDiseaseModel.h5`**.

### 1. Train / obtain `wheatDiseaseModel.h5`

1. Prepare the dataset folders as expected by `wheatDisDet.ipynb`.
2. Open `wheatDisDet.ipynb`, run all cells until `model.save('wheatDiseaseModel.h5')`.
3. Copy **`wheatDiseaseModel.h5`** next to this repo (any path).

### 2. Convert to TensorFlow Lite

With Python 3 + TensorFlow installed:

```bash
pip install tensorflow
python ml/convert_keras_to_tflite.py path/to/wheatDiseaseModel.h5 ml/wheat_disease_model.tflite
```

### 3. Serve the `.tflite` over HTTPS

The Expo app loads the model at runtime from **`EXPO_PUBLIC_WHEAT_TFLITE_URL`** (recommended).

Examples:

- Upload `wheat_disease_model.tflite` to **Firebase Storage**, **Cloudflare R2**, **S3**, or any static HTTPS URL with **direct download** (no login page).

### 4. Configure the mobile app

In the **project root**, create `.env`:

```bash
EXPO_PUBLIC_WHEAT_TFLITE_URL=https://your.cdn.example/path/wheat_disease_model.tflite
```

Restart the dev server (`npx expo start -c`) so Metro picks up the variable.

### Class labels (must match dataset folder names used in training)

The app assumes **sklearn** `LabelBinarizer`’s lexical order:

| Index | Folder / id               |
|------:|---------------------------|
| 0 | `Wheat_Leaf_Rust`         |
| 1 | `Wheat_Loose_Smut`       |
| 2 | `Wheat_crown_root_rot`  |
| 3 | `Wheat_healthy`          |

If your folders are named differently, either rename them before training **or** change `WHEAT_CLASS_IDS` / translations in **`services/wheatDiseaseInference.ts`** and **`constants/translation.ts`**.

### Devices

Inference uses **`react-native-fast-tflite`** (configured in **`app.json`**). Use a **development build** (`npx expo run:android` / `run:ios`) if Expo Go lacks native libs.

### Files in this repo

- `convert_keras_to_tflite.py` — H5 → TFLite
- `wheat-disease-detection-reference/` — your original README + notebook
