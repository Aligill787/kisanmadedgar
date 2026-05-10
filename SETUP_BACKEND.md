# 🌾 Wheat Disease Detection - Backend Setup

## 100% Authentic Results Using Real Keras Model

This setup uses the **real trained Keras CNN model** (`wheatDiseaseModel.h5`) for disease detection, not random simulations.

### System Requirements

- **Node.js** (v14+)
- **Python** (v3.7+) with pip
- **TensorFlow** (2.x)
- **OpenCV** for image processing

### Installation Steps

#### 1️⃣ Install Python Dependencies

```bash
pip install tensorflow opencv-python numpy

# Or if you need specific versions
pip install tensorflow==2.13.0 opencv-python numpy
```

**Verify installation:**
```bash
python -c "import tensorflow; print(f'TensorFlow {tensorflow.__version__}')"
python -c "import cv2; print(f'OpenCV {cv2.__version__}')"
```

#### 2️⃣ Install Node Dependencies

The dependencies are already installed. Verify:
```bash
npm list express cors multer axios body-parser
```

#### 3️⃣ Start the Backend Server

**Terminal 1 - Start the backend:**
```bash
npm run server
```

You should see:
```
🌾 Wheat Disease Detection Server running on http://localhost:3000
   Health check: GET http://localhost:3000/health
   Analyze image: POST http://localhost:3000/api/analyze
```

#### 4️⃣ Start the Mobile App

**Terminal 2 - Start Expo:**
```bash
npm start
```

### API Endpoints

#### Health Check
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "message": "Wheat Disease Detection Server is running",
  "model": "Keras CNN - 4 classes",
  "classes": ["Wheat_healthy", "Wheat_Leaf_Rust", "Wheat_Loose_Smut", "Wheat_crown_root_rot"]
}
```

#### Analyze Image
```bash
POST http://localhost:3000/api/analyze
Content-Type: application/json

{
  "image": "base64_encoded_image_data_here",
  "language": "en"  # or "ur" for Urdu
}
```

### Model Details

- **Type**: Convolutional Neural Network (CNN)
- **Framework**: Keras/TensorFlow
- **Input Size**: 64×64 pixels
- **Classes**: 4 wheat disease types
  - ✅ Wheat_healthy
  - 🔴 Wheat_Leaf_Rust
  - 🔴 Wheat_Loose_Smut
  - 🔴 Wheat_crown_root_rot
- **Model File**: `c:\Users\hp\Downloads\wheat-disease-detection-main\wheat-disease-detection-main\wheatDiseaseModel.h5`

### Troubleshooting

#### "Python process failed" Error
- Make sure Python is in your PATH
- Test: `python --version`
- If not found, add Python to PATH or use full path in `backend_server.js`

#### "Module not found" Error
```bash
pip install tensorflow --upgrade
```

#### "Port 3000 already in use"
Change port in `backend_server.js`:
```javascript
const PORT = process.env.PORT || 5000; // Use 5000 instead
```

And update URL in `services/wheatDetectionLocal.ts`:
```typescript
const BACKEND_URL = "http://localhost:5000";
```

#### Testing on Real Device
If testing on a physical device, change `localhost` to your computer's IP:
```typescript
const BACKEND_URL = "http://192.168.1.X:3000"; // Replace X with your IP
```

### Performance

- **Inference Time**: ~500ms - 2s per image (depends on hardware)
- **Accuracy**: Trained on wheat disease dataset
- **Memory**: ~100-200MB for model loading

### Next Steps

1. ✅ Install Python dependencies
2. ✅ Start backend server (`npm run server`)
3. ✅ Start Expo app (`npm start`)
4. ✅ Take a wheat leaf photo in the app
5. ✅ Get authentic predictions from the real model!

---

**Model Source**: `c:\Users\hp\Downloads\wheat-disease-detection-main\`

**For more info**, check the Jupyter notebook: `wheatDisDet.ipynb`
