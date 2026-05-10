# 🌾 QUICK START - Wheat Disease Detection with Real Keras Model

## ⚡ 2-Minute Setup

### Step 1: Install Python (REQUIRED)

If you don't have Python installed:

1. Go to: https://www.python.org/downloads/
2. Download Python 3.9 or 3.10
3. **IMPORTANT**: During installation, check **"Add Python to PATH"**
4. Click Install

**Verify Python installed:**
```bash
python --version
```

### Step 2: Install Python Libraries

Run this command in PowerShell/CMD from your project folder:

```bash
pip install tensorflow opencv-python numpy
```

**Wait for it to complete** (~5-10 minutes)

Verify installation:
```bash
python -c "import tensorflow; print('TensorFlow OK')"
python -c "import cv2; print('OpenCV OK')"
```

### Step 3: Run Backend Server

**Open Terminal 1:**
```bash
npm run server
```

Wait for message:
```
🌾 Wheat Disease Detection Server running on http://localhost:3000
```

### Step 4: Run Mobile App

**Open Terminal 2:**
```bash
npm start
```

Then press 'a' for Android or 'i' for iOS

### ✅ Done!

Your app now uses the **REAL Keras model** for 100% authentic wheat disease detection!

---

## 🔧 Troubleshooting

### "python is not recognized"
- Python is not installed or not in PATH
- **Solution**: Reinstall Python, check "Add Python to PATH"

### "TensorFlow not found"
```bash
pip install --upgrade tensorflow
```

### "Port 3000 in use"
```bash
npm run server -- --port 5000
```

### Server not connecting from phone
- Change `localhost` to your computer IP (e.g., 192.168.1.100)
- Edit: `services/wheatDetectionLocal.ts` line 11

---

## 📊 Model Info

- **Type**: CNN (Convolutional Neural Network)
- **Classes**: 4 wheat diseases
- **Accuracy**: Trained on real wheat disease dataset
- **Location**: `wheat-disease-detection-main/wheatDiseaseModel.h5`

---

**Need Help?** See `SETUP_BACKEND.md` for detailed instructions.
