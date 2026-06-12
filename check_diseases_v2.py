import re

with open('src/data/diseaseDatabase.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Find Cotton section
cotton_start = content.find('const cotton: Disease[] = [')
rice_start = content.find('const rice: Disease[] = [')

if cotton_start > 0:
    cotton_section = content[cotton_start:rice_start if rice_start > 0 else len(content)]
    has_symptoms_urdu = 'symptomsUrdu:' in cotton_section
    has_causal_urdu = 'causalOrganismUrdu:' in cotton_section
    has_yield_urdu = 'yieldLossUrdu:' in cotton_section
    has_organic_urdu = 'organicRemedyUrdu:' in cotton_section
    has_prevention_urdu = 'preventionTipsUrdu:' in cotton_section

    print(f"Cotton has symptomsUrdu: {has_symptoms_urdu}")
    print(f"Cotton has causalOrganismUrdu: {has_causal_urdu}")
    print(f"Cotton has yieldLossUrdu: {has_yield_urdu}")
    print(f"Cotton has organicRemedyUrdu: {has_organic_urdu}")
    print(f"Cotton has preventionTipsUrdu: {has_prevention_urdu}")

    # Count D( calls in Cotton
    cotton_d_calls = cotton_section.count('D(')
    print(f"Cotton D( calls: {cotton_d_calls}")

else:
    print("Cotton section not found")

# Count D( calls
matches = re.findall(r'D\(\s*"(Wheat|Cotton|Rice)"\s*,\s*"([a-z_]+)"', content)
by_crop = {}
for crop, slug in matches:
    by_crop[crop] = by_crop.get(crop, 0) + 1

print(f"Diseases by crop: {by_crop}")
