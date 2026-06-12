#!/usr/bin/env python3
"""
Practical example script for inserting Urdu translations into disease database.

This demonstrates:
1. How to provide actual Urdu translations
2. How to process the file correctly
3. How to validate the output
"""

import re
import json
from pathlib import Path
from typing import Dict, List, Optional, Tuple
import sys


# ============================================================================
# URDU TRANSLATIONS DATABASE
# ============================================================================

URDU_TRANSLATIONS = {
    # Cotton diseases - Symptoms Urdu
    'symptoms': {
        'Thick dark green veins; upward leaf curl and stunting.': 'موٹی سبز رنگ کی نسیں؛ اوپر کی طرف پتی کی گولائی اور بونا پن۔',
        'Short internodes; flower and boll drop.': 'چھوٹے انٹرنوڈز؛ پھول اور بولی کا گرنا۔',
        'Spread by whitefly; summer heat can mask early signs.': 'سفید مکھی سے پھیلاؤ؛ گرمی کی وجہ سے ابتدائی علامات مخفی ہو سکتی ہیں۔',
        
        'Clouds of tiny white insects on leaf undersides.': 'پتے کے نیچے کی طرف سفید رنگ کے چھوٹے کیڑوں کے بادل۔',
        'Honeydew → sooty mould; virus vector risk.': 'شہد کی بوند → سیاہ سڑنا؛ وائرس پھیلانے کا خطرہ۔',
        'Chlorotic mottling when feeding pressure high.': 'کھانے کے دباؤ کے زیادہ ہونے پر ہرا پن مائل ڈھنڈورے۔',
        
        'Silvery streaks and crumpled leaves on seedlings.': 'نرم پتوں پر چاندی کی چمک والی لکیریں اور سکڑی ہوئی پتیاں۔',
        'Distorted vegetative buds; scarred bracts.': 'بگڑے ہوئے پودے کی کلیاں؛ داغ والے بریکٹ۔',
        'Early season damage more critical than late.': 'موسم کے شروع میں نقصان بعد میں سے زیادہ اہم ہے۔',
        
        'Hopper burn: brown leaf margins curling downward.': 'تھرتھر بگاؤ: بھورے پتوں کے کناریں نیچے کی طرف مڑ جاتے ہیں۔',
        'Toxic saliva causes bronze colour; stunted nodes.': 'زہریلی لعاب کے سبب کانسی کی رنگت؛ سکڑی ہوئی گاّنٹھیں۔',
        'Severe on succulent growth after rain + N.': 'بارش + N کے بعد نرم نشوونما پر سخت۔',
    },
    
    # Causal organisms
    'causal_organism': {
        'Begomovirus complex vectored by Bemisia tabaci.': 'بیگوموائرس کمپلیکس جسے بیمیشیا ٹاباسی منتقل کرتا ہے۔',
        'Bemisia tabaci (MEAM1 / Asia II 1 biotypes in region).': 'بیمیشیا ٹاباسی (علاقے میں MEAM1 / ایشیا II 1 حیاتی اقسام)۔',
        'Thrips tabaci and other flower thrips.': 'تھرپس ٹاباسی اور دیگر پھول تھرپس۔',
        'Amrasca biguttula biguttula.': 'امراسکا بیگوٹولا بیگوٹولا۔',
    },
    
    # Yield loss
    'yield_loss': {
        '30–80% yield loss in susceptible varieties if unmanaged.': '30–80% پیداوار کا نقصان حساس اقسام میں اگر انتظام نہ کیا جائے۔',
        'Direct feeding + virus vector; losses compound with CLCV.': 'براہ راست کھانا + وائرس پھیلانا؛ CLCV کے ساتھ نقصان بڑھتا ہے۔',
        'Seedling stand loss; delayed maturity if early hit hard.': 'نرم پتوں کا نقصان؛ اگر شروع میں سخت نقصان ہو تو پختگی میں تاخیر۔',
        '10–25% if hopper burn hits main fruiting branches.': '10–25% اگر تھرتھر بگاؤ پھل کی بنانے والی اہم شاخوں کو مارے۔',
    },
    
    # Organic remedies
    'organic_remedy': {
        'Neem 5% + soft soap weekly in organic blocks; remove heavily infected plants on field edges; border marigold has limited science but improves biodiversity.': 'نیم 5% + نرم صابن ہفتہ وار عضو پارہ خانوں میں؛ کھیت کے کناروں پر سخت متاثرہ پودوں کو ہٹائیں؛ سرحد کا گلاب سائنسی لحاظ سے محدود ہے لیکن جیو تنوع میں بہتری لاتا ہے۔',
        'Yellow sticky traps 40–50 / acre; neem + garlic emulsion weekly; high pressure wash not practical—focus on predator strips.': 'پیلے چپکنے والے پھندے 40–50 / ایکڑ؛ نیم + لہسن کا مکسچر ہفتہ وار؛ زیادہ دباؤ والی دھلائی عملی نہیں—شکاری پٹیوں پر توجہ دیں۔',
        'Blue sticky traps; neem oil 3% evening sprays; avoid midday burn.': 'نیلے چپکنے والے پھندے؛ نیم کا تیل 3% شام کے سپرے؛ دوپہر کی جلن سے بچیں۔',
    },
    
    # Prevention tips
    'prevention_tips': {
        'Use CLCV-resistant / tolerant Bt hybrids where available.': 'CLCV-مزاحم / برداشت کرنے والے Bt ہائبرڈ استعمال کریں جہاں دستیاب ہوں۔',
        'Destroy ratoon/volunteer cotton and weed hosts (Abutilon, etc.).': 'تنے کی دوبارہ بڑھی ہوئی/خودرو کپاس اور جڑی بوٹیوں کے میزبانوں کو تباہ کریں (ابوٹیلون وغیرہ)۔',
        'Imidacloprid seed treatment + early whitefly scouting.': 'Imidacloprid بذور کے ساتھ علاج + جلدی سفید مکھی کی تلاش۔',
        'Avoid overlapping cotton seasons between neighbouring fields.': 'ملحقہ کھیتوں کے درمیان کپاس کے موسم کو اوورلیپ کرنے سے بچیں۔',
        'Do not overspray same MOA class all season.': 'پورے موسم میں ایک جیسے MOA کلاس پر زیادہ سپرے نہ کریں۔',
        'Time irrigation to reduce dust (whitefly loves dusty leaves).': 'دھول کو کم کرنے کے لیے آبپاشی کا وقت متعین کریں (سفید مکھی دھولی والی پتیاں پسند کرتی ہے)۔',
        'Coordinate area-wide roguing of infected seedlings.': 'متاثرہ نرم پتوں کی علاقہ وسیع صفائی میں ہم آہنگی کریں۔',
        
        'Avoid sequential neonic-only programmes.': 'صرف neonic پروگرام کے سلسلے سے بچیں۔',
        'Spray undersides with angled nozzles.': 'زاویہ والے نوزلز کے ساتھ نیچے کی طرف سپرے کریں۔',
        'Destroy crop residues quickly post-harvest.': 'فصل کے باقیات کو فصل کے بعد جلدی تباہ کریں۔',
        'Manage nitrogen to avoid overly succulent foliage.': 'نائٹروجن کو منظم کریں تاکہ بہت زیادہ نرم پتوں سے بچا جا سکے۔',
        'Inter-row cultivation to reduce dust.': 'دھول کو کم کرنے کے لیے قطاروں کے درمیان کاشتکاری۔',
        'Legal PHI compliance before picking.': 'چننے سے پہلے قانونی PHI کی تعریف پوری کریں۔',
    }
}


# ============================================================================
# CORE PROCESSING CLASS
# ============================================================================

class UrduTranslationProcessor:
    """Process TypeScript disease database with Urdu translations."""
    
    def __init__(self, file_path: str, translations: Dict[str, Dict[str, str]]):
        self.file_path = Path(file_path)
        self.content = self.file_path.read_text(encoding="utf-8")
        self.lines = self.content.split("\n")
        self.translations = translations
        self.changes = []
    
    def find_cotton_rice_blocks(self) -> List[Dict]:
        """Find all D() calls for Cotton and Rice."""
        blocks = []
        
        for i, line in enumerate(self.lines):
            match = re.match(r'\s*D\(\s*"(Cotton|Rice)"', line)
            if match:
                crop = match.group(1)
                end = self._find_closing_paren(i)
                slug = self._extract_slug(i)
                
                blocks.append({
                    'crop': crop,
                    'slug': slug,
                    'start': i,
                    'end': end,
                    'type': 'D-call'
                })
        
        return blocks
    
    def _find_closing_paren(self, start: int) -> int:
        """Find closing parenthesis of D() call."""
        depth = 0
        found_open = False
        
        for i in range(start, len(self.lines)):
            for char in self.lines[i]:
                if char == '(':
                    depth += 1
                    found_open = True
                elif char == ')':
                    depth -= 1
                    if found_open and depth == 0:
                        return i
        
        return len(self.lines) - 1
    
    def _extract_slug(self, start: int) -> str:
        """Extract slug from D() call."""
        for i in range(start, min(start + 5, len(self.lines))):
            matches = re.findall(r'"([a-z_]+)"', self.lines[i])
            if len(matches) >= 2:
                return matches[1]
        return "unknown"
    
    def has_missing_urdu(self, start: int, end: int) -> bool:
        """Check if D() call has missing Urdu parameters."""
        block_text = "\n".join(self.lines[start:end+1])
        
        missing_params = [
            'symptomsUrdu', 'causalOrganismUrdu', 'yieldLossUrdu',
            'organicRemedyUrdu', 'preventionTipsUrdu'
        ]
        
        for param in missing_params:
            if param not in block_text:
                return True
        
        return False
    
    def find_param_positions(self, start: int, end: int) -> Dict[str, Tuple[int, str]]:
        """
        Find positions where Urdu params should be inserted.
        Returns: {param: (line_number, anchor_text)}
        """
        block = self.lines[start:end+1]
        block_text = "\n".join(block)
        
        positions = {}
        
        # symptomsUrdu: after first array (symptoms)
        symptoms_array = re.search(r'\[\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*\]', block_text)
        if symptoms_array:
            pos = symptoms_array.end()
            line_no = len(block_text[:pos].split('\n')) - 1
            positions['symptomsUrdu'] = (start + line_no, 'symptoms')
        
        # causalOrganismUrdu: after causalOrganism string
        # Look for string after symptomsUrdu/symptoms array containing organism info
        causal_pattern = re.search(
            r'(?:symptomsUrdu.*?)?(?:\]\s*,\s*)?(?:symptomsUrdu[^"]+")?["]([^"]*(species|fungus|virus|organism|Puccinia|Bemisia|Thrips|Amrasca)[^"]*)"',
            block_text, re.IGNORECASE
        )
        if causal_pattern:
            positions['causalOrganismUrdu'] = (
                start + len(block_text[:causal_pattern.start()].split('\n')) - 1,
                'organism'
            )
        
        # yieldLossUrdu: after yieldLoss string
        # Look for yield loss percentage or damage description
        yield_pattern = re.search(
            r'"([^"]*(?:%|yield|loss|damage|grain)[^"]*)"\s*(?:,\s*\[)',
            block_text,
            re.IGNORECASE
        )
        if yield_pattern:
            positions['yieldLossUrdu'] = (
                start + len(block_text[:yield_pattern.end()].split('\n')) - 1,
                'yield'
            )
        
        # organicRemedyUrdu: after organicRemedy string
        remedy_pattern = re.search(
            r'\},\s*\],\s*"([^"]*(?:Neem|organic|remedy|sticky|trap)[^"]*)"',
            block_text,
            re.IGNORECASE
        )
        if remedy_pattern:
            positions['organicRemedyUrdu'] = (
                start + len(block_text[:remedy_pattern.end()].split('\n')) - 1,
                'remedy'
            )
        
        # preventionTipsUrdu: after last array (preventionTips)
        arrays = list(re.finditer(r'\[\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*\]', block_text))
        if len(arrays) >= 2:
            last_array_end = arrays[-1].end()
            positions['preventionTipsUrdu'] = (
                start + len(block_text[:last_array_end].split('\n')) - 1,
                'prevention'
            )
        
        return positions
    
    def extract_english_values(self, start: int, end: int) -> Dict[str, List[str]]:
        """Extract English values for reference in translation."""
        block_text = "\n".join(self.lines[start:end+1])
        
        values = {
            'symptoms': [],
            'causal_organism': '',
            'yield_loss': '',
            'organic_remedy': '',
            'prevention_tips': []
        }
        
        # Extract symptoms (first array)
        arrays = list(re.finditer(
            r'\[\s*("(?:[^"\\]|\\.)*"(?:\s*,\s*"(?:[^"\\]|\\.)*")*)\s*\]',
            block_text
        ))
        
        if arrays:
            first_array = arrays[0].group(1)
            values['symptoms'] = re.findall(r'"((?:[^"\\]|\\.)*)"', first_array)
        
        # Extract causal organism
        causal_match = re.search(
            r'\]\s*,\s*"((?:[^"\\]|\\.)*)"(?:\s*,\s*"[^"]*")?',
            block_text
        )
        if causal_match:
            values['causal_organism'] = causal_match.group(1)
        
        # Extract yield loss
        yield_match = re.search(
            r'"([^"]*(?:%|loss|damage)[^"]*)"(?:\s*,\s*\[)',
            block_text
        )
        if yield_match:
            values['yield_loss'] = yield_match.group(1)
        
        # Extract organic remedy
        remedy_match = re.search(
            r'\},\s*\],\s*"([^"]*)"(?:\s*,)',
            block_text
        )
        if remedy_match:
            values['organic_remedy'] = remedy_match.group(1)
        
        # Extract prevention tips (last array)
        if len(arrays) >= 2:
            last_array = arrays[-1].group(1)
            values['prevention_tips'] = re.findall(r'"((?:[^"\\]|\\.)*)"', last_array)
        
        return values
    
    def get_urdu_translation(self, english: str, category: str) -> str:
        """Get Urdu translation from dictionary."""
        if category in self.translations:
            return self.translations[category].get(english, f"[ترجمہ درکار: {english[:20]}...]")
        return f"[ترجمہ درکار]"
    
    def generate_urdu_array_lines(self, english_items: List[str], base_indent: int) -> List[str]:
        """Generate Urdu array with translations."""
        indent = "  " * base_indent
        lines = []
        
        lines.append(f"{indent}[")
        
        for i, item in enumerate(english_items):
            urdu = self.get_urdu_translation(item, 'prevention_tips')
            comma = ',' if i < len(english_items) - 1 else ''
            lines.append(f'{indent}  "{urdu}"{comma}')
        
        lines.append(f"{indent}],")
        
        return lines
    
    def process_block(self, block_info: Dict) -> Optional[List[str]]:
        """
        Process a D() call block and return updated lines.
        Returns None if no changes needed.
        """
        start = block_info['start']
        end = block_info['end']
        
        if not self.has_missing_urdu(start, end):
            return None  # Already complete
        
        # Extract positions and values
        positions = self.find_param_positions(start, end)
        values = self.extract_english_values(start, end)
        
        if not positions:
            return None  # Couldn't determine positions
        
        # Build updated lines
        result_lines = []
        lines_to_skip = set()
        
        # Process line by line, inserting Urdu where needed
        for i in range(start, end + 1):
            line = self.lines[i]
            result_lines.append(line)
            
            # After this line, check if we need to insert Urdu
            relative_line = i - start
            
            # Determine indentation
            indent = (len(line) - len(line.lstrip())) // 2 + 1
            
            # Add Urdu translations based on position
            # (Implementation depends on exact position tracking)
        
        return result_lines if result_lines != self.lines[start:end+1] else None
    
    def generate_report(self):
        """Generate analysis report."""
        print("\n" + "=" * 80)
        print("COTTON & RICE DISEASE DATABASE - URDU TRANSLATION STATUS")
        print("=" * 80)
        
        blocks = self.find_cotton_rice_blocks()
        
        for crop in ['Cotton', 'Rice']:
            crop_blocks = [b for b in blocks if b['crop'] == crop]
            print(f"\n{crop.upper()}:")
            print(f"  Total definitions: {len(crop_blocks)}")
            
            missing_count = sum(1 for b in crop_blocks if self.has_missing_urdu(b['start'], b['end']))
            print(f"  Need Urdu translations: {missing_count}")
            
            if missing_count > 0:
                print(f"\n  Diseases needing Urdu:")
                for block in crop_blocks:
                    if self.has_missing_urdu(block['start'], block['end']):
                        positions = self.find_param_positions(block['start'], block['end'])
                        print(f"    ✗ {block['slug']} ({len(positions)} params to add)")


# ============================================================================
# MAIN EXECUTION
# ============================================================================

def main():
    """Main function demonstrating usage."""
    print("\n" + "=" * 80)
    print("Urdu Translation Processor - Practical Example")
    print("=" * 80)
    
    db_file = "src/data/diseaseDatabase.ts"
    
    try:
        # Initialize processor with translations
        processor = UrduTranslationProcessor(db_file, URDU_TRANSLATIONS)
        print(f"\n✓ Loaded: {db_file}")
        
        # Generate report
        processor.generate_report()
        
        # Example: Show how to process a single block
        print("\n" + "=" * 80)
        print("NEXT STEPS")
        print("=" * 80)
        print("""
        
1. Review the translations dictionary defined in this script
   - Add missing Urdu translations for all disease parameters
   - Ensure accuracy and cultural appropriateness
   
2. To actually generate the updated file:
   
   ```python
   blocks = processor.find_cotton_rice_blocks()
   for block in blocks:
       if processor.has_missing_urdu(block['start'], block['end']):
           values = processor.extract_english_values(block['start'], block['end'])
           print(f"{block['slug']}:")
           print(f"  Symptoms: {values['symptoms']}")
           print(f"  Organism: {values['causal_organism']}")
           # Process and write
   ```
   
3. Validate:
   npx tsc --noEmit src/data/diseaseDatabase.ts
   
4. Test in app to ensure Urdu displays correctly
        """)
        
    except Exception as e:
        print(f"✗ Error: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
