# Urdu Translation Insertion Scripts - Documentation

## Overview

These Python scripts help you add Urdu translations to Cotton and Rice disease definitions in `src/data/diseaseDatabase.ts`. The Wheat diseases already have complete Urdu translations; this toolkit focuses on adding them to Cotton and Rice.

## Problem Statement

**Current State:**
- ✓ Wheat diseases: Full Urdu translations for all parameters
- ✗ Cotton & Rice: Missing Urdu translations for:
  - `symptomsUrdu` (after symptoms array)
  - `causalOrganismUrdu` (after causalOrganism)
  - `yieldLossUrdu` (after yieldLoss)
  - `organicRemedyUrdu` (after organicRemedy)
  - `preventionTipsUrdu` (after preventionTips array)

## Available Scripts

### 1. `add_urdu_translations_v2.py` (Recommended - Most Complete)

**Purpose:** Comprehensive analysis and processing framework

**Use this when:**
- You want to understand the full structure of what needs to be done
- You need detailed analysis of missing parameters
- You want flexible processing control

**What it does:**
- Analyzes D() function calls for Cotton and Rice
- Identifies exactly which Urdu parameters are missing
- Finds insertion points in the code
- Extracts English parameters for reference
- Provides framework for generating updated lines
- Generates detailed report

**How to use:**

```bash
python add_urdu_translations_v2.py
```

Output: Detailed analysis report showing:
- Total disease definitions per crop
- Which definitions need Urdu translations
- Where each Urdu parameter should be inserted

**Next steps after analysis:**
1. Prepare your Urdu translations
2. Use the script's methods to process each disease
3. Integrate translations into the processing flow

---

### 2. `add_urdu_translations_practical.py` (Recommended - With Example Data)

**Purpose:** Practical implementation with example Urdu translations

**Use this when:**
- You have actual Urdu translations ready
- You want to work with real data
- You need to integrate translations into the processing

**What it includes:**
- `URDU_TRANSLATIONS` dictionary with sample translations
- `UrduTranslationProcessor` class for handling the conversion
- Methods for extracting English parameters
- Translation lookup functions
- Report generation showing what needs work

**How to use:**

```bash
python add_urdu_translations_practical.py
```

**To process actual data:**

```python
from add_urdu_translations_practical import UrduTranslationProcessor, URDU_TRANSLATIONS

processor = UrduTranslationProcessor("src/data/diseaseDatabase.ts", URDU_TRANSLATIONS)

# Get all Cotton and Rice blocks
blocks = processor.find_cotton_rice_blocks()

# Process each block
for block in blocks:
    if processor.has_missing_urdu(block['start'], block['end']):
        values = processor.extract_english_values(block['start'], block['end'])
        print(f"\n{block['slug']}:")
        print(f"  Symptoms: {values['symptoms']}")
        print(f"  Organism: {values['causal_organism']}")
        print(f"  Yield Loss: {values['yield_loss']}")
        print(f"  Remedy: {values['organic_remedy']}")
        print(f"  Prevention: {values['prevention_tips']}")
```

---

### 3. `add_urdu_translations.py` (Detailed Reference)

**Purpose:** Detailed, well-documented reference implementation

**Use this when:**
- You need to understand advanced parsing techniques
- You're implementing custom logic
- You want comprehensive documentation

**Key classes:**
- `DiseaseDefinitionParser`: Main parsing logic
- `UrduTranslationProvider`: Translation management
- Complex regex patterns for structure analysis

---

## Step-by-Step Workflow

### Phase 1: Analysis & Planning

```bash
# Step 1: Analyze current state
python add_urdu_translations_v2.py

# This outputs:
# - Number of Cotton diseases (should be ~X)
# - Number of Rice diseases (should be ~Y)
# - Which ones need Urdu translations
# - Where insertions should happen
```

### Phase 2: Prepare Translations

1. **Extract English parameters** (use the scripts to identify):
   - Symptoms (arrays of strings)
   - Causal organisms (single strings)
   - Yield loss descriptions (single strings)
   - Organic remedies (single strings)
   - Prevention tips (arrays of strings)

2. **Get Urdu translations** for each:
   - Manual translation by professional
   - Translation API (Google Translate, Bing, etc.)
   - Existing translation database

3. **Format translations** - must match:
   - English array length for array params
   - String format for string params
   - Proper Urdu script (must be Unicode)

### Phase 3: Integration

The scripts provide the foundation. To actually modify the file:

```python
from add_urdu_translations_v2 import DiseaseDatabaseUpdater

updater = DiseaseDatabaseUpdater("src/data/diseaseDatabase.ts")

# Find all Cotton/Rice blocks
cotton_blocks = updater.find_d_calls("Cotton")
rice_blocks = updater.find_d_calls("Rice")

# For each block needing updates
for block in cotton_blocks + rice_blocks:
    missing = updater.analyze_missing_params(block['start_line'], block['end_line'])
    
    if missing:
        # Extract English for translation reference
        english = updater.extract_english_params(
            block['start_line'], 
            block['end_line']
        )
        
        # Find where to insert
        insertions = updater.find_insertion_points(
            block['start_line'],
            block['end_line']
        )
        
        # Process the block
        updated_lines = updater.process_disease(
            block['start_line'],
            block['end_line'],
            block['crop'],
            block['slug']
        )
        
        # Replace in lines array
        # updater.lines[block['start_line']:block['end_line']+1] = updated_lines
```

### Phase 4: Validation

```bash
# 1. Check TypeScript compilation
npx tsc --noEmit src/data/diseaseDatabase.ts

# 2. Visually inspect the file
# Check indentation, structure, Urdu encoding

# 3. Test in app
npm run build  # or appropriate build command

# 4. Test in device/emulator
# Verify Urdu text displays correctly
```

---

## D() Function Signature Reference

```typescript
function D(
  crop: CropName,                           // 1. "Cotton" | "Rice" | "Wheat"
  slug: string,                             // 2. kebab-case identifier
  nameEnglish: string,                      // 3. English disease name
  nameUrdu: string,                         // 4. اردو میں نام
  symptoms: string[],                       // 5. English symptoms array
  symptomsUrdu: string[],                   // 6. اردو میں علامات (MISSING FOR C/R)
  causalOrganism: string,                   // 7. English organism
  causalOrganismUrdu: string,               // 8. اردو میں جاندار (MISSING FOR C/R)
  yieldLoss: string,                        // 9. English impact
  yieldLossUrdu: string,                    // 10. اردو میں نقصان (MISSING FOR C/R)
  chemicalSolutions: ChemicalSolution[],    // 11. Product array (unchanged)
  organicRemedy: string,                    // 12. English remedy
  organicRemedyUrdu: string,                // 13. اردو میں حل (MISSING FOR C/R)
  preventionTips: string[],                 // 14. English tips array
  preventionTipsUrdu: string[],             // 15. اردو نکات (MISSING FOR C/R)
  market?: Partial<Disease["marketAvailability"]>  // 16. Optional market info
)
```

---

## Example: Processing a Single Disease

### Input (Current - Missing Urdu)
```typescript
D(
  "Cotton",
  "clcv",
  "Cotton Leaf Curl Virus (CLCV)",
  "کپاس پتی گولائی وائرس",
  [
    "Thick dark green veins; upward leaf curl and stunting.",
    "Short internodes; flower and boll drop.",
    "Spread by whitefly; summer heat can mask early signs.",
  ],
  // ❌ symptomsUrdu MISSING
  "Begomovirus complex vectored by Bemisia tabaci.",
  // ❌ causalOrganismUrdu MISSING
  "30–80% yield loss in susceptible varieties if unmanaged.",
  // ❌ yieldLossUrdu MISSING
  [
    { productName: "...", ... },
    { productName: "...", ... },
  ],
  "Neem 5% + soft soap weekly in organic blocks...",
  // ❌ organicRemedyUrdu MISSING
  [
    "Use CLCV-resistant / tolerant Bt hybrids where available.",
    "Destroy ratoon/volunteer cotton and weed hosts...",
    // ... more tips
  ]
  // ❌ preventionTipsUrdu MISSING
)
```

### Output (After Processing - With Urdu)
```typescript
D(
  "Cotton",
  "clcv",
  "Cotton Leaf Curl Virus (CLCV)",
  "کپاس پتی گولائی وائرس",
  [
    "Thick dark green veins; upward leaf curl and stunting.",
    "Short internodes; flower and boll drop.",
    "Spread by whitefly; summer heat can mask early signs.",
  ],
  [
    // ✓ symptomsUrdu ADDED
    "موٹی سبز رنگ کی نسیں؛ اوپر کی طرف پتی کی گولائی اور بونا پن۔",
    "چھوٹے انٹرنوڈز؛ پھول اور بولی کا گرنا۔",
    "سفید مکھی سے پھیلاؤ؛ گرمی کی وجہ سے ابتدائی علامات مخفی ہو سکتی ہیں۔",
  ],
  "Begomovirus complex vectored by Bemisia tabaci.",
  "بیگوموائرس کمپلیکس جسے بیمیشیا ٹاباسی منتقل کرتا ہے۔",  // ✓ ADDED
  "30–80% yield loss in susceptible varieties if unmanaged.",
  "30–80% پیداوار کا نقصان حساس اقسام میں اگر انتظام نہ کیا جائے۔",  // ✓ ADDED
  [
    { productName: "...", ... },
    { productName: "...", ... },
  ],
  "Neem 5% + soft soap weekly in organic blocks...",
  "نیم 5% + نرم صابن ہفتہ وار عضو پارہ خانوں میں...",  // ✓ ADDED
  [
    "Use CLCV-resistant / tolerant Bt hybrids where available.",
    // ... more English tips
  ],
  [
    // ✓ preventionTipsUrdu ADDED
    "CLCV-مزاحم / برداشت کرنے والے Bt ہائبرڈ استعمال کریں جہاں دستیاب ہوں۔",
    // ... Urdu translations of tips
  ]
)
```

---

## Key Implementation Details

### Indentation
- TypeScript uses 2-space indentation
- Maintain this throughout: parameters at parent level + 2 spaces

### Arrays vs Strings
- Symptom arrays: `[string, string, string]`
- Causal organism: `"string"`
- Yield loss: `"string"`
- Remedy: `"string"`
- Prevention tips: `[string, string, string]`

### Finding Insertion Points
1. **symptomsUrdu**: After closing `]` of symptoms array
2. **causalOrganismUrdu**: After `"causalOrganism",` string
3. **yieldLossUrdu**: After `"yieldLoss",` string
4. **organicRemedyUrdu**: After `"organicRemedy",` string
5. **preventionTipsUrdu**: After closing `]` of preventionTips array

### Regex Patterns (Reference)

```python
# Find D() calls
r'D\(\s*"(Cotton|Rice)"'

# Find arrays
r'\[\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*\]'

# Find organism strings
r'(?:\]\s*,\s*)"([^"]*(?:species|fungus|virus)[^"]*)"'

# Find yield percentages
r'"([^"]*(?:%|loss|damage|grain)[^"]*)"'
```

---

## Troubleshooting

### Issue: TypeScript compilation error after update
**Solution:** 
- Check closing brackets and commas
- Verify indentation (should be 2 spaces per level)
- Use `npx tsc --noEmit` to get detailed errors

### Issue: Urdu text not displaying
**Solution:**
- Verify file is saved as UTF-8 (not ASCII)
- Check Urdu text is properly encoded
- Test in browser developer tools: `console.log(diseaseData)`

### Issue: Can't find insertion points
**Solution:**
- Manually check the D() call structure
- Use `extract_english_params()` to see what was extracted
- Add debugging: `print()` statements to trace execution

### Issue: Script can't locate Cotton/Rice blocks
**Solution:**
- Verify file path is correct
- Check file wasn't moved/renamed
- Try absolute path: `/full/path/to/diseaseDatabase.ts`

---

## Translation Quality Checklist

Before committing Urdu translations:

- [ ] Each symptom has corresponding Urdu translation (same array length)
- [ ] Urdu text is contextually accurate (not just literal translation)
- [ ] Special characters/punctuation handled correctly
- [ ] Disease/organism names remain in Latin (not translated)
- [ ] Percentage values (%) unchanged
- [ ] Chemical names (Tilt, Confidor, etc.) unchanged
- [ ] Field margins and spacing correct
- [ ] Urdu text reads naturally (not awkward literal translation)

---

## Integration into Development Workflow

1. **Run analysis script** to identify scope
2. **Prepare translations** (manual or API)
3. **Test scripts** on backup copy first
4. **Process file** and generate updated version
5. **Validate** TypeScript compilation
6. **Review** with Urdu speaker if possible
7. **Commit** with descriptive message
8. **Test** in app with Urdu language selected

---

## API Integration (Optional Enhancement)

To use Google Translate API for automatic translation:

```python
from google.cloud import translate_v2

def translate_text(text, source_language='en', target_language='ur'):
    client = translate_v2.Client()
    result = client.translate_text(text, source_language, target_language)
    return result['translatedText']
```

Then modify `generate_urdu_insertion()` to use this function.

---

## File Locations

- **Database file:** `src/data/diseaseDatabase.ts`
- **Scripts location:** Repository root (same level as package.json)
- **Output:** `src/data/diseaseDatabase.ts` (in-place update)
- **Backup:** Create before running (recommended)

---

## Questions or Issues?

1. Run the analysis script first to understand structure
2. Review example output and D() function signature
3. Check TypeScript file structure matches examples
4. Validate Urdu encoding in your system
5. Test with individual disease first before bulk processing

---

## Related Files

- Wheat disease examples: See lines 127-800 in diseaseDatabase.ts
- Type definitions: See lines 1-60 (Disease interface)
- Market availability: See lines 45-60 (DEFAULT_MARKET)
