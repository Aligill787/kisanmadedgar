/**
 * Legacy plant disease server stub.
 * Plant disease detection has been removed and AI model support is disabled.
 */
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb' }));

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Legacy plant disease backend is disabled. Plant disease detection is not available.',
  });
});

/**
 * Analyze plant disease from image
 */
app.post('/api/analyze', (req, res) => {
  const imageBase64 = req.body.image;
  if (!imageBase64) {
    return res.status(400).json({ success: false, error: 'No image provided' });
  }

  const pythonCmd = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const pythonProcess = spawn(pythonCmd, [path.join(__dirname, 'predict_disease.py')]);

  let outputData = '';
  let errorData = '';

  pythonProcess.stdout.on('data', (data) => {
    outputData += data.toString();
  });

  pythonProcess.stderr.on('data', (data) => {
    errorData += data.toString();
  });

  pythonProcess.on('close', (code) => {
    if (code !== 0) {
      console.error('Python script exited with code:', code, errorData);
      return res.status(500).json({ success: false, error: 'Inference failed' });
    }
    
    try {
      const lines = outputData.trim().split('\n');
      const jsonLine = lines[lines.length - 1];
      const result = JSON.parse(jsonLine);
      res.json(result);
    } catch (e) {
      console.error('Error parsing python output:', e, outputData);
      res.status(500).json({ success: false, error: 'Failed to parse inference result' });
    }
  });

  const inputData = JSON.stringify({ image: imageBase64 });
  pythonProcess.stdin.write(inputData);
  pythonProcess.stdin.end();
});

/**
 * Test endpoint
 */
app.post('/api/test', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is working',
    receivedData: req.body,
  });
});

app.listen(PORT, () => {
  console.log(`\n🌿 Legacy plant disease server stub running on http://localhost:${PORT}`);
  console.log(`   Health check: GET http://localhost:${PORT}/health`);
  console.log(`   Analyze image: POST http://localhost:${PORT}/api/analyze`);
  console.log('');
});
