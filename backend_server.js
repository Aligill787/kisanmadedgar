/**
 * Wheat Disease Detection Backend Server
 * Uses the real Keras model for 100% authentic results
 */
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb' }));

// Python script path
const pythonScriptPath = path.join(__dirname, 'wheat_inference.py');

/**
 * Run Python inference
 */
function runPythonInference(base64Image, language) {
  return new Promise((resolve, reject) => {
    const pythonCommand = process.env.PYTHON_CMD || 'py';
    const python = spawn(pythonCommand, [pythonScriptPath]);
    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
      console.error('Python error:', data.toString());
    });

    python.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`Python process failed: ${errorOutput}`));
      }
      try {
        const result = JSON.parse(output);
        resolve(result);
      } catch (e) {
        reject(new Error(`Failed to parse Python output: ${e.message}`));
      }
    });

    // Send image data to Python process
    python.stdin.write(JSON.stringify({ image: base64Image, language }));
    python.stdin.end();
  });
}

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Wheat Disease Detection Server is running',
    model: 'Keras CNN - 4 classes',
    classes: ['Wheat_healthy', 'Wheat_Leaf_Rust', 'Wheat_Loose_Smut', 'Wheat_crown_root_rot']
  });
});

/**
 * Analyze wheat disease from image
 */
app.post('/api/analyze', async (req, res) => {
  try {
    const { image, language = 'en' } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    console.log(`Analyzing image... (language: ${language})`);

    // Run Python inference
    const result = await runPythonInference(image, language);

    res.json({
      success: true,
      result
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Test endpoint
 */
app.post('/api/test', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is working',
    receivedData: req.body
  });
});

app.listen(PORT, () => {
  console.log(`\n🌾 Wheat Disease Detection Server running on http://localhost:${PORT}`);
  console.log(`   Health check: GET http://localhost:${PORT}/health`);
  console.log(`   Analyze image: POST http://localhost:${PORT}/api/analyze`);
  console.log('');
});
