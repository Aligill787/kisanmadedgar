import re
from pathlib import Path
p = Path('assets/models/plant_disease_model.tflite')
data = p.read_bytes()
text = re.findall(rb'[A-Za-z0-9_\- ]{6,50}', data)
for s in text[:200]:
    print(s.decode('utf-8', 'ignore'))
