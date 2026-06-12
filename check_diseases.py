import re

with open('src/data/diseaseDatabase.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Find sections
cotton_start = content.find('const cotton: Disease[] = [')
rice_start = content.find('const rice: Disease[] = [')

if cotton_start > 0:
    cotton_section = content[cotton_start:rice_start if rice_start > 0 else len(content)]
    has_urdu = 'symptomsUrdu' in cotton_section
    print(f"Cotton has symptomsUrdu: {has_urdu}")
else:
    print("Cotton section not found")

# Count D( calls
matches = re.findall(r'D\(\s*"(Wheat|Cotton|Rice)"\s*,\s*"([a-z_]+)"', content)
by_crop = {}
for crop, slug in matches:
    by_crop[crop] = by_crop.get(crop, 0) + 1

print(f"Diseases by crop: {by_crop}")
