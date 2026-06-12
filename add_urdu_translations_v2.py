#!/usr/bin/env python3
"""
Improved script to insert Urdu translations into Cotton and Rice disease definitions.

This version uses a simpler, more reliable approach:
1. Find D() call blocks for Cotton/Rice
2. Analyze structure to identify missing parameters
3. Generate insertion points
4. Insert Urdu placeholders with proper indentation
"""

import re
from pathlib import Path
from typing import List, Tuple, Dict, Optional


class DiseaseDatabaseUpdater:
    """Update TypeScript disease database with Urdu translations."""
    
    # Parameter order in D() function
    PARAM_ORDER = [
        'crop', 'slug', 'nameEnglish', 'nameUrdu',
        'symptoms', 'symptomsUrdu',
        'causalOrganism', 'causalOrganismUrdu',
        'yieldLoss', 'yieldLossUrdu',
        'chemicalSolutions',
        'organicRemedy', 'organicRemedyUrdu',
        'preventionTips', 'preventionTipsUrdu'
    ]
    
    REQUIRED_URDU_PARAMS = {
        'symptomsUrdu': 6,
        'causalOrganismUrdu': 8,
        'yieldLossUrdu': 10,
        'organicRemedyUrdu': 13,
        'preventionTipsUrdu': 15,
    }
    
    def __init__(self, file_path: str):
        self.file_path = Path(file_path)
        self.content = self.file_path.read_text(encoding="utf-8")
        self.lines = self.content.split("\n")
        
    def find_d_calls(self, crop: str) -> List[Dict]:
        """
        Find all D() calls for a specific crop.
        Returns list of dicts with: start_line, end_line, slug, crop_name
        """
        results = []
        
        for i, line in enumerate(self.lines):
            # Match D( calls starting with specific crop
            match = re.match(rf'\s*D\(\s*"({crop})"', line)
            if match:
                crop_name = match.group(1)
                
                # Find the slug (second parameter)
                # Extract everything up to the closing D() call
                start = i
                end = self._find_d_end(i)
                
                slug = self._extract_slug(start)
                
                results.append({
                    'crop': crop_name,
                    'slug': slug,
                    'start_line': start,
                    'end_line': end,
                })
        
        return results
    
    def _find_d_end(self, start_line: int) -> int:
        """Find the line where D() call ends (has closing paren at depth 0)."""
        paren_count = 0
        found_open = False
        
        for i in range(start_line, len(self.lines)):
            line = self.lines[i]
            
            for char in line:
                if char == '(':
                    paren_count += 1
                    found_open = True
                elif char == ')':
                    paren_count -= 1
                    if found_open and paren_count == 0:
                        return i
        
        return len(self.lines) - 1
    
    def _extract_slug(self, start_line: int) -> str:
        """Extract slug from D() call."""
        # Slug is typically second parameter in quotes
        for i in range(start_line, min(start_line + 10, len(self.lines))):
            # Look for pattern: "slug"
            matches = re.findall(r'"([a-z_]+)"', self.lines[i])
            if len(matches) >= 2:  # First is crop, second is slug
                return matches[1]
        return "unknown"
    
    def analyze_missing_params(self, start_line: int, end_line: int) -> Dict[str, bool]:
        """
        Analyze a D() call to find missing Urdu parameters.
        Returns dict: {param_name: is_missing}
        """
        d_block = "\n".join(self.lines[start_line:end_line+1])
        
        missing = {}
        for param in self.REQUIRED_URDU_PARAMS:
            if param not in d_block:
                missing[param] = True
        
        return missing
    
    def find_insertion_points(self, start_line: int, end_line: int) -> Dict[str, int]:
        """
        Find line numbers where Urdu parameters should be inserted.
        Returns dict: {param_name: insert_after_line}
        """
        insertion_points = {}
        d_block = self.lines[start_line:end_line+1]
        d_text = "\n".join(d_block)
        
        # symptomsUrdu should go after symptoms array
        symptoms_match = re.search(r'\[\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*\]', d_text)
        if symptoms_match:
            # Find the line containing this closing bracket
            closing_bracket_pos = symptoms_match.end()
            chars_so_far = 0
            for i, line in enumerate(d_block):
                chars_so_far += len(line) + 1  # +1 for newline
                if chars_so_far >= closing_bracket_pos:
                    insertion_points['symptomsUrdu'] = start_line + i
                    break
        
        # causalOrganismUrdu should go after causalOrganism string
        # Find first string after symptomsUrdu/symptoms array
        causal_match = None
        search_start = 0
        if 'symptomsUrdu' in d_text or 'symptoms' in d_text:
            # Find the pattern: after symptoms/symptomsUrdu, next string is causalOrganism
            if 'symptomsUrdu' in d_text:
                search_start = d_text.find('symptomsUrdu')
            else:
                search_start = d_text.find('symptoms')
            
            # Find next string after symptoms
            causal_match = re.search(
                r'\],\s*"([^"]*)"(?:\s*,|$)',
                d_text[search_start:]
            )
        
        if causal_match:
            # Find this line
            offset_pos = search_start + causal_match.end()
            chars_so_far = 0
            for i, line in enumerate(d_block):
                chars_so_far += len(line) + 1
                if chars_so_far >= offset_pos:
                    insertion_points['causalOrganismUrdu'] = start_line + i
                    break
        
        # yieldLossUrdu should go after yieldLoss string
        # yieldLossUrdu should go after yieldLoss
        yield_pattern = re.compile(
            r'"(?:30–80%|15–40%|10–25%|10–35%|[^"]*(?:yield|loss|damage|grain)[^"]*)"\s*,\s*\['
        )
        
        # Find all string literals followed by [ (which would be chemicalSolutions)
        for i in range(start_line, end_line + 1):
            line = self.lines[i]
            if ',' in line and '[' in line and '{' in self.lines[i+1] if i+1 <= end_line else False:
                # This might be yieldLoss followed by chemicalSolutions
                insertion_points['yieldLossUrdu'] = i
                break
        
        # organicRemedyUrdu should go after organicRemedy string
        # Pattern: after chemicalSolutions], find the organic remedy string
        if 'organicRemedy' in d_text or 'chemicalSolutions' in d_text:
            organic_match = re.search(
                r'\},\s*\],\s*"([^"]*(?:Neem|organic|remedy)[^"]*)"\s*,',
                d_text,
                re.IGNORECASE
            )
            if organic_match:
                offset = d_text.find(organic_match.group(0))
                chars_so_far = 0
                for i, line in enumerate(d_block):
                    chars_so_far += len(line) + 1
                    if chars_so_far >= offset + 20:
                        insertion_points['organicRemedyUrdu'] = start_line + i
                        break
        
        # preventionTipsUrdu should go after preventionTips array
        last_array = None
        for match in re.finditer(r'\[\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*\]', d_text):
            last_array = match
        
        if last_array:
            offset = last_array.end()
            chars_so_far = 0
            for i, line in enumerate(d_block):
                chars_so_far += len(line) + 1
                if chars_so_far >= offset:
                    insertion_points['preventionTipsUrdu'] = start_line + i
                    break
        
        return insertion_points
    
    def extract_english_params(self, start_line: int, end_line: int) -> Dict:
        """Extract English parameters to help with Urdu translation."""
        d_block = "\n".join(self.lines[start_line:end_line+1])
        
        params = {
            'symptoms': [],
            'causalOrganism': '',
            'yieldLoss': '',
            'organicRemedy': '',
            'preventionTips': [],
        }
        
        # Extract symptoms (first array)
        symptoms_match = re.search(r'\[\s*"([^"]*)(?:"\s*,\s*"([^"]*))?(?:"\s*,\s*"([^"]*))?', d_block)
        if symptoms_match:
            params['symptoms'] = [g for g in symptoms_match.groups() if g]
        
        # Extract causalOrganism
        causal_match = re.search(r'\],\s*"([^"]*(?:Puccinia|Bemisia|Thrips|fungus|virus|organism)[^"]*)"', d_block)
        if causal_match:
            params['causalOrganism'] = causal_match.group(1)
        
        # Extract yieldLoss
        yield_match = re.search(r'"([^"]*(?:%|loss|damage|yield)[^"]*)"(?:\s*,\s*\[)?', d_block)
        if yield_match:
            params['yieldLoss'] = yield_match.group(1)
        
        # Extract organicRemedy
        remedy_match = re.search(r'\},\s*\],\s*"([^"]*)"', d_block)
        if remedy_match:
            params['organicRemedy'] = remedy_match.group(1)
        
        # Extract preventionTips (last array)
        arrays = list(re.finditer(r'\[\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*\]', d_block))
        if len(arrays) >= 2:
            last_array_text = d_block[arrays[-1].start():arrays[-1].end()]
            tips = re.findall(r'"([^"]*)"', last_array_text)
            params['preventionTips'] = tips
        
        return params
    
    def generate_urdu_insertion(self, english_text: str, param_type: str) -> str:
        """
        Generate Urdu translation.
        For now, use placeholder. In production, integrate with:
        - Google Translate API
        - Custom translation dictionary
        - Manual mapping
        """
        # Create a meaningful placeholder
        if param_type == 'string':
            return f"[ترجمہ درکار: {english_text[:30]}...]"
        else:  # array
            return f"[ترجمہ درکار]"
    
    def generate_urdu_array(self, english_items: List[str], indent_level: int) -> List[str]:
        """Generate Urdu array with proper formatting."""
        indent = "  " * indent_level
        
        lines = []
        lines.append(f"{indent}[")
        
        for i, item in enumerate(english_items):
            urdu_placeholder = self.generate_urdu_insertion(item, 'string')
            comma = ',' if i < len(english_items) - 1 else ''
            lines.append(f'{indent}  "{urdu_placeholder}"{comma}')
        
        lines.append(f"{indent}],")
        
        return lines
    
    def generate_urdu_string(self, english_text: str) -> str:
        """Generate Urdu string translation."""
        return self.generate_urdu_insertion(english_text, 'string')
    
    def get_indent_level(self, line: str) -> int:
        """Get indentation level (number of spaces)."""
        return len(line) - len(line.lstrip())
    
    def generate_report(self, crops: List[str] = ['Cotton', 'Rice']):
        """Generate analysis report."""
        print("\n" + "=" * 80)
        print("DISEASE DATABASE - URDU TRANSLATION ANALYSIS")
        print("=" * 80)
        
        for crop in crops:
            print(f"\n{crop.upper()} DISEASES:")
            print("-" * 80)
            
            d_calls = self.find_d_calls(crop)
            print(f"Total disease definitions: {len(d_calls)}")
            
            total_missing = 0
            
            for call_info in d_calls:
                missing = self.analyze_missing_params(
                    call_info['start_line'],
                    call_info['end_line']
                )
                
                if missing:
                    total_missing += 1
                    print(f"\n  ✗ {call_info['slug']}:")
                    for param, _ in missing.items():
                        print(f"      - {param}")
                    
                    # Show insertion points
                    insertion_points = self.find_insertion_points(
                        call_info['start_line'],
                        call_info['end_line']
                    )
                    if insertion_points:
                        print(f"    Insertion points identified: {len(insertion_points)}")
            
            if total_missing == 0:
                print(f"✓ All {len(d_calls)} definitions have Urdu translations")
            else:
                print(f"\n  Summary: {total_missing} out of {len(d_calls)} need Urdu translations")
    
    def process_disease(self, start_line: int, end_line: int, crop: str, slug: str) -> List[str]:
        """
        Process a single disease definition and return updated lines.
        Returns: Updated lines for the D() call block.
        """
        original_lines = self.lines[start_line:end_line+1]
        
        # Identify what's missing
        missing = self.analyze_missing_params(start_line, end_line)
        
        if not missing:
            return original_lines  # Already complete
        
        # Extract English parameters
        english_params = self.extract_english_params(start_line, end_line)
        
        # Find where to insert Urdu parameters
        insertion_points = self.find_insertion_points(start_line, end_line)
        
        # Build new lines with insertions
        new_lines = []
        lines_to_insert_after = {}
        
        # Map missing params to insertion logic
        for missing_param in missing:
            if missing_param == 'symptomsUrdu':
                if 'symptoms' in english_params and english_params['symptoms']:
                    lines_to_insert_after[insertion_points.get(missing_param, -1)] = {
                        'type': 'array',
                        'param': 'symptomsUrdu',
                        'values': english_params['symptoms']
                    }
            
            elif missing_param == 'causalOrganismUrdu':
                if 'causalOrganism' in english_params:
                    lines_to_insert_after[insertion_points.get(missing_param, -1)] = {
                        'type': 'string',
                        'param': 'causalOrganismUrdu',
                        'value': english_params['causalOrganism']
                    }
            
            elif missing_param == 'yieldLossUrdu':
                if 'yieldLoss' in english_params:
                    lines_to_insert_after[insertion_points.get(missing_param, -1)] = {
                        'type': 'string',
                        'param': 'yieldLossUrdu',
                        'value': english_params['yieldLoss']
                    }
            
            elif missing_param == 'organicRemedyUrdu':
                if 'organicRemedy' in english_params:
                    lines_to_insert_after[insertion_points.get(missing_param, -1)] = {
                        'type': 'string',
                        'param': 'organicRemedyUrdu',
                        'value': english_params['organicRemedy']
                    }
            
            elif missing_param == 'preventionTipsUrdu':
                if 'preventionTips' in english_params and english_params['preventionTips']:
                    lines_to_insert_after[insertion_points.get(missing_param, -1)] = {
                        'type': 'array',
                        'param': 'preventionTipsUrdu',
                        'values': english_params['preventionTips']
                    }
        
        # Build result with insertions
        for i, line in enumerate(original_lines):
            new_lines.append(line)
            
            # Check if we need to insert after this line
            if i in lines_to_insert_after:
                insert_info = lines_to_insert_after[i]
                indent_level = (self.get_indent_level(line) // 2) + 1
                
                if insert_info['type'] == 'array':
                    urdu_lines = self.generate_urdu_array(
                        insert_info['values'],
                        indent_level
                    )
                    new_lines.extend(urdu_lines)
                else:  # string
                    urdu_text = self.generate_urdu_string(insert_info['value'])
                    indent = "  " * indent_level
                    new_lines.append(f'{indent}"{urdu_text}",')
        
        return new_lines
    
    def save_updated_file(self, output_path: Optional[str] = None):
        """
        Generate updated file with Urdu translations.
        This is a template that needs manual integration.
        """
        output_file = output_path or str(self.file_path).replace('.ts', '.urdu-updated.ts')
        
        print(f"\n✓ Template ready. To generate actual file:")
        print(f"  1. Implement Urdu translation provider")
        print(f"  2. Map each D() call and process via process_disease()")
        print(f"  3. Write to: {output_file}")
        
        return output_file


def main():
    """Main execution."""
    print("\n" + "=" * 80)
    print("Urdu Translation Insertion Script - Improved Version")
    print("=" * 80)
    
    db_file = "src/data/diseaseDatabase.ts"
    
    try:
        # Initialize updater
        updater = DiseaseDatabaseUpdater(db_file)
        print(f"\n✓ Loaded file: {db_file}")
        print(f"  Total lines: {len(updater.lines)}")
        
        # Generate analysis report
        updater.generate_report(crops=['Cotton', 'Rice'])
        
        # Output usage guide
        print("\n" + "=" * 80)
        print("USAGE GUIDE")
        print("=" * 80)
        print("""
1. ANALYZE: Run this script first to see missing parameters
   
2. IMPLEMENT TRANSLATIONS: Add Urdu translations via:
   - Manual mapping (edit json file with translations)
   - API integration (e.g., Google Translate)
   - Professional translator review
   
3. UPDATE: Process each disease:
   
   cotton_calls = updater.find_d_calls('Cotton')
   for call_info in cotton_calls:
       new_lines = updater.process_disease(
           call_info['start_line'],
           call_info['end_line'],
           'Cotton',
           call_info['slug']
       )
       # Replace original lines with new_lines
   
4. VALIDATE: Check TypeScript compilation:
   npx tsc --noEmit src/data/diseaseDatabase.ts

TEMPLATE STRUCTURE:

The script provides methods for:
  - find_d_calls(crop)           - Find all D() definitions
  - analyze_missing_params()     - Identify missing Urdu
  - extract_english_params()     - Get English text for reference  
  - find_insertion_points()      - Locate where to insert
  - process_disease()            - Generate updated lines
  
Next: Integrate actual Urdu translation source (dict, API, etc.)
        """)
        
    except FileNotFoundError:
        print(f"✗ File not found: {db_file}")
    except Exception as e:
        print(f"✗ Error: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
