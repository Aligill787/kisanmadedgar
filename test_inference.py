import base64
import json
import urllib.request

path = r'C:\Users\hp\Downloads\wheat-disease-detection-main\wheat-disease-detection-main\testCDD\h_1.jpg'
with open(path, 'rb') as f:
    b64 = base64.b64encode(f.read()).decode('utf-8')

req = urllib.request.Request(
    'http://localhost:3000/api/analyze',
    data=json.dumps({'image': b64, 'language': 'en'}).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)
with urllib.request.urlopen(req) as resp:
    print(resp.read().decode('utf-8'))
