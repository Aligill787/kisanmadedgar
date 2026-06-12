import json

nb = json.load(open(r'C:\Users\hp\Downloads\cotton-plant-disease-img-classification-finetuned.ipynb', 'r', encoding='utf-8'))
cells = [c for c in nb['cells'] if c['cell_type'] == 'code']
print(f'Total code cells: {len(cells)}')
for i, c in enumerate(cells):
    src = ''.join(c['source'])
    # Show first 300 chars of each cell
    preview = src[:300]
    print(f'\n=== Cell {i} ===')
    print(preview)
    if len(src) > 300:
        print('...[truncated]')
