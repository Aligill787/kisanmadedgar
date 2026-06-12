# OCR Recognition System - Test Guide

## Overview
The soil report text recognition system now includes **automatic retries with exponential backoff** and **dual OCR provider fallback**. This ensures the service works even during temporary outages.

---

## How the Improved System Works

### Retry Architecture
```
User clicks "Text Scan"
    ↓
Primary OCR (api.ocr.space/parse/image)
    ├─ Attempt 1 (immediate)
    ├─ Attempt 2 (after 500ms delay)
    │
    └─ If both fail ↓
    
Backup OCR (ocr.space/api/OCRSpace/OCR)
    ├─ Attempt 1 (immediate)
    ├─ Attempt 2 (after 500ms delay)
    │
    └─ If all fail ↓
    
Manual Entry Fallback
    └─ User can enter values manually
```

### Key Improvements
✅ **Automatic Retries**: Up to 4 OCR attempts (2 primary + 2 backup)
✅ **Exponential Backoff**: Delays prevent server overload
✅ **Dual Providers**: Different endpoint formats increase success rate
✅ **User Feedback**: "Scanning with retry..." shows what's happening
✅ **Graceful Fallback**: Manual entry always available

---

## Test Scenarios

### Test 1: Normal Operation ✅
**Preconditions**: Good internet, well-lit report image
**Steps**:
1. Go to Soil Screen → Click "Scan soil report"
2. Select "Text Scan" mode
3. Take clear photo of soil report
4. Click "Text Scan" button
5. Wait for processing

**Expected Result**:
- Loading shows "Scanning with retry..." (briefly)
- Soil values auto-populate on soil.tsx screen
- No errors shown

**Console Output**:
```
OCR attempt 1/3... (or 1/2 for backup)
OCR succeeded on attempt 1
```

---

### Test 2: Poor Image Quality ⚠️
**Preconditions**: Blurry, low-light, or partial report image
**Steps**:
1. Take poor-quality photo
2. Click "Text Scan"
3. Observe retries happening

**Expected Result**:
- System attempts 2 retries automatically
- Eventually shows: "Text recognition failed after multiple attempts"
- User can click "Enter manually instead" button
- OR click "Retake" to try better photo

**Console Output**:
```
OCR attempt 1/2... 
OCR request failed: [error details]
OCR attempt 2/2...
OCR request failed: [error details]
Primary OCR exhausted, trying backup OCR...
OCR attempt 1/2...
[continues...]
All OCR attempts failed
```

---

### Test 3: Simulated Network Failure 🔌
**Preconditions**: Disable internet or use airplane mode
**Steps**:
1. Take photo (should work, uses device storage)
2. Click "Text Scan"
3. Observe retry behavior with no internet

**Expected Result**:
- First attempt fails immediately (no internet)
- Retries continue (500ms, 1000ms delays)
- After ~3-4 seconds: Error message appears
- Manual entry option remains available

---

### Test 4: Service Down Scenario (HTTP 502) 🚨
**Preconditions**: OCR service temporarily down/overloaded
**Steps**:
1. Take photo during high server load
2. Click "Text Scan"
3. System encounters HTTP 502 error

**Expected Result**:
- Primary OCR receives 502 error on attempt 1
- System waits 500ms
- Attempt 2 with primary
- If still 502, tries backup endpoint (different format)
- Backup endpoint may succeed (different server/format)

**Console Output**:
```
OCR attempt 1/2...
OCR API returned HTTP 502
OCR attempt 2/2...
OCR API returned HTTP 502
Primary OCR exhausted, trying backup OCR...
OCR attempt 1/2...
OCR succeeded on attempt 1 (from backup)
```

---

### Test 5: Manual Fallback 📝
**Preconditions**: Any OCR failure scenario
**Steps**:
1. After OCR fails, click "Enter manually instead"
2. Fill in soil values:
   - Nitrogen: 45
   - Phosphorus: 20
   - Potassium: 80
   - Other fields: optional
3. Click "Submit manual values"

**Expected Result**:
- Form validates (at least 1 value required)
- Navigates to soil.tsx with submitted values
- Manual values work same as scanned values

---

### Test 6: Retry Success After Delay 🔄
**Preconditions**: Transient network issue (service recovering)
**Steps**:
1. Take photo
2. Click "Text Scan" during temporary outage
3. Wait through retries (should take ~5-10 seconds total)

**Expected Result**:
- First 1-2 attempts fail
- Backup endpoint succeeds on retry
- Success: "Scanning with retry..." completes
- Soil values populate correctly
- No manual entry needed

---

## Console Debugging Guide

### Look for these log patterns:

**Success Pattern**:
```
OCR attempt 1/2...
OCR succeeded on attempt 1
```

**Failure Pattern**:
```
OCR attempt 1/2...
OCR request failed: [TypeError: Network request failed]
OCR attempt 2/2...
OCR API returned HTTP 502
Primary OCR exhausted, trying backup OCR...
OCR attempt 1/2...
OCR succeeded on attempt 1 (from backup)
```

**Complete Failure Pattern**:
```
OCR attempt 1/2...
[error]
OCR attempt 2/2...
[error]
Primary OCR exhausted, trying backup OCR...
OCR attempt 1/2...
[error]
OCR attempt 2/2...
[error]
All OCR attempts failed
```

---

## Deployment Checklist

- [ ] Test with clear soil report image
- [ ] Test with blurry/low-light image
- [ ] Test manual fallback works
- [ ] Test navigation back to soil.tsx works
- [ ] Test fertilizer calculations with scanned values
- [ ] Test fertilizer calculations with manual values
- [ ] Test on slow network (throttle to 3G)
- [ ] Test on offline then reconnect
- [ ] Monitor console logs for any errors
- [ ] Verify Urdu translations display correctly
- [ ] Verify English translations display correctly

---

## Expected Performance

| Scenario | Time | Outcome |
|----------|------|---------|
| Fast OCR (1st attempt) | ~1-2s | Values auto-populate ✅ |
| Transient failure | ~5-10s | 2nd or backup succeeds ✅ |
| Complete failure | ~10-15s | Manual entry shown ❌ |
| Manual entry | ~2-3s | User controls flow ✅ |

---

## Troubleshooting

### Issue: "Scanning with retry..." spins forever
- **Solution**: Check internet connection, check console logs for specific error
- **If persists**: Fall back to manual entry, report error from console logs

### Issue: Soil values show 0 or undefined
- **Solution**: Manual fallback let's you enter values directly
- **Check**: OCR may be reading but extraction regex failed

### Issue: Manual fallback button missing
- **Solution**: Upgrade to latest code with errorContainer styles
- **Check**: CSS styles are loaded (browser dev tools)

### Issue: Console shows all attempts failed
- **Solution**: Either:
  1. Internet is offline - use manual entry
  2. OCR service is down - use manual entry
  3. Image is unreadable - retake with better lighting

---

## For Developers

### Adding More Retry Attempts
Edit `soil-scanner.tsx`:
```typescript
// Increase from 2 to 3 attempts:
let result = await retryWithBackoff(() => scanWithPrimaryOCR(base64Image), 3, 500);
```

### Adjusting Backoff Delays
```typescript
// Faster retries (200ms, 400ms):
await retryWithBackoff(fn, 3, 200)

// Slower retries (1s, 2s, 4s):
await retryWithBackoff(fn, 3, 1000)
```

### Adding Third OCR Provider
Create similar function:
```typescript
const scanWithThirdOCR = async (base64Image: string): Promise<string | null> => {
  // Implementation...
};

// Then chain:
result = await retryWithBackoff(() => scanWithThirdOCR(base64Image), 2, 500);
```

---

## Quick Test Commands

Run in development:
```bash
# Enable verbose logging
console.log = true  // Browser console

# Test OCR on dummy image
Fetch('https://api.ocr.space/parse/image', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    apikey: 'helloworld',
    language: 'eng',
    base64Image: 'data:image/jpeg;base64,[your-base64-image]'
  })
})
```

---

## Support

**For OCR Service Issues**:
- Primary: https://api.ocr.space (JSON endpoint)
- Backup: https://ocr.space/api/OCRSpace/OCR (FormData endpoint)
- API Key: helloworld (free tier)
- Docs: https://ocr.space/ocrapi

**For App Issues**:
- Check console logs for retry pattern
- Verify image quality and lighting
- Test manual fallback works
- Check translation keys in constants/translation.ts

