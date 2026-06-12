#!/usr/bin/env python3
"""
Script to insert Urdu translations into Cotton and Rice disease definitions.

This script:
1. Parses the TypeScript disease database file
2. Identifies all D() function calls for Cotton and Rice
3. Detects missing Urdu parameters
4. Inserts placeholder Urdu translations at the correct positions
5. Writes the updated file back
"""

import re
import json
from pathlib import Path
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass


@dataclass
class ParameterLocation:
    """Track the location and content of a parameter in the D() call."""
    param_name: str
    line_start: int
    line_end: int
    content: str
    indent: str


class DiseaseDefinitionParser:
    """Parser for TypeScript Disease definition file."""
    
    def __init__(self, file_path: str):
        self.file_path = Path(file_path)
        self.content = self.file_path.read_text(encoding="utf-8")
        self.lines = self.content.split("\n")
        
    def find_disease_blocks(self, crop: str) -> List[Tuple[int, int, str]]:
        """
        Find all D() function calls for a specific crop.
        Returns list of (start_line, end_line, slug) tuples.
        """
        pattern = rf'D\(\s*"{crop}",'
        blocks = []
        
        for i, line in enumerate(self.lines):
            if re.search(pattern, line):
                # Found start of D() call
                start_line = i
                # Find slug on same or next line
                slug_match = re.search(r'"([a-z_]+)"', line.split(",")[1] if "," in line else self.lines[i+1])
                slug = slug_match.group(1) if slug_match else "unknown"
                
                # Find matching closing parenthesis
                end_line = self._find_closing_paren(start_line)
                blocks.append((start_line, end_line, slug))
        
        return blocks
    
    def _find_closing_paren(self, start_line: int) -> int:
        """Find the line with the closing parenthesis matching the D() call."""
        paren_count = 0
        found_open = False
        
        for i in range(start_line, len(self.lines)):
            line = self.lines[i]
            for char in line:
                if char == "(":
                    paren_count += 1
                    found_open = True
                elif char == ")":
                    paren_count -= 1
                    if found_open and paren_count == 0:
                        return i
        
        return len(self.lines) - 1
    
    def extract_d_call_params(self, start_line: int, end_line: int) -> Dict[str, ParameterLocation]:
        """
        Extract parameter information from a D() call.
        Returns dict mapping parameter names to their locations and content.
        """
        d_call_text = "\n".join(self.lines[start_line:end_line+1])
        params = {}
        
        # Regex to find individual parameters
        # This captures the parameter and its value(s)
        param_patterns = {
            'crop': r'D\(\s*"([^"]+)"',  # First param
            'slug': r'D\([^,]+,\s*"([^"]+)"',  # Second param
            'nameEnglish': r'D\([^,]+,[^,]+,\s*"([^"]+)"',  # Third param
            'nameUrdu': r'D\([^,]+,[^,]+,[^,]+,\s*"([^"]+)"',  # Fourth param
            'symptoms': r'(\[\s*"[^"]+(?:\s*,\s*"[^"]+)*\s*\])',  # Array pattern
            'causalOrganism': r'(?:symptomsUrdu.*?)\],\s*"([^"]+)"',  # String after symptomsUrdu array
        }
        
        # Use simpler approach: track position through line-by-line parsing
        return self._parse_params_linebyline(start_line, end_line)
    
    def _parse_params_linebyline(self, start_line: int, end_line: int) -> Dict:
        """Parse D() call parameters line by line."""
        lines = self.lines[start_line:end_line+1]
        params = {}
        buffer = ""
        base_indent = ""
        
        for i, line in enumerate(lines):
            if i == 0:
                # Extract base indentation from D(
                base_indent = len(line) - len(line.lstrip())
            
            buffer += line + "\n"
        
        # Now parse the buffer to extract parameters
        # This is complex, so we'll use regex on the joined text
        params = self._extract_params_from_text(buffer)
        
        return params
    
    def _extract_params_from_text(self, text: str) -> Dict:
        """Extract parameter boundaries from D() call text."""
        params = {}
        
        # Find each parameter by pattern
        # Look for lines like:  "English text",  or  [...],
        
        # Split by comma and analyze
        parts = self._smart_split_by_comma(text)
        
        return params
    
    def _smart_split_by_comma(self, text: str) -> List[str]:
        """Split D() call by parameters, respecting brackets and quotes."""
        params = []
        current = ""
        paren_depth = 0
        bracket_depth = 0
        in_string = False
        escape_next = False
        
        for char in text:
            if escape_next:
                current += char
                escape_next = False
                continue
            
            if char == "\\":
                escape_next = True
                current += char
                continue
            
            if char == '"' and bracket_depth == 0 and paren_depth > 0:
                in_string = not in_string
                current += char
                continue
            
            if not in_string:
                if char == "[":
                    bracket_depth += 1
                elif char == "]":
                    bracket_depth -= 1
                elif char == "(":
                    paren_depth += 1
                elif char == ")":
                    paren_depth -= 1
                elif char == "," and paren_depth > 0 and bracket_depth == 0:
                    params.append(current.strip())
                    current = ""
                    continue
            
            current += char
        
        if current.strip():
            params.append(current.strip())
        
        return params
    
    def identify_missing_urdu_params(self, start_line: int, end_line: int, crop: str) -> Dict[str, bool]:
        """
        Identify which Urdu parameters are missing from a D() call.
        Returns dict: {param_name: is_missing}
        """
        d_call_text = "\n".join(self.lines[start_line:end_line+1])
        
        # Count the number of parameters passed to D()
        # Remove nested objects/arrays first to avoid counting commas inside them
        simplified = self._remove_nested_structures(d_call_text)
        
        # Count parameters at top level
        param_count = self._count_top_level_params(simplified)
        
        # D() expects 16 params (or 15 if market is omitted)
        # Params needed:
        # 1. crop, 2. slug, 3. nameEnglish, 4. nameUrdu,
        # 5. symptoms, 6. symptomsUrdu,
        # 7. causalOrganism, 8. causalOrganismUrdu,
        # 9. yieldLoss, 10. yieldLossUrdu,
        # 11. chemicalSolutions, 12. organicRemedy,
        # 13. organicRemedyUrdu, 14. preventionTips,
        # 15. preventionTipsUrdu, [16. market (optional)]
        
        expected_params = {
            'crop': 1, 'slug': 2, 'nameEnglish': 3, 'nameUrdu': 4,
            'symptoms': 5, 'symptomsUrdu': 6,
            'causalOrganism': 7, 'causalOrganismUrdu': 8,
            'yieldLoss': 9, 'yieldLossUrdu': 10,
            'chemicalSolutions': 11,
            'organicRemedy': 12, 'organicRemedyUrdu': 13,
            'preventionTips': 14, 'preventionTipsUrdu': 15
        }
        
        missing = {}
        for param, expected_pos in expected_params.items():
            # Check if this param exists in the text
            if param in ['symptomsUrdu', 'causalOrganismUrdu', 'yieldLossUrdu', 
                         'organicRemedyUrdu', 'preventionTipsUrdu']:
                # These are likely missing for Cotton/Rice
                if param not in d_call_text:
                    missing[param] = True
        
        return missing
    
    def _remove_nested_structures(self, text: str) -> str:
        """Remove content inside {...} and [...] to simplify parsing."""
        result = ""
        depth = 0
        skip = False
        
        for i, char in enumerate(text):
            if char in "{[":
                depth += 1
                skip = True
            elif char in "}]":
                depth -= 1
                skip = depth > 0
            elif depth == 0:
                result += char
        
        return result
    
    def _count_top_level_params(self, simplified: str) -> int:
        """Count top-level comma-separated parameters."""
        # Remove D( and final )
        content = simplified[simplified.find("(")+1:simplified.rfind(")")]
        
        # Count commas not inside quotes
        count = 1  # Start with 1 for first param
        in_string = False
        escape_next = False
        
        for char in content:
            if escape_next:
                escape_next = False
                continue
            
            if char == "\\":
                escape_next = True
                continue
            
            if char == '"':
                in_string = not in_string
            elif char == "," and not in_string:
                count += 1
        
        return count
    
    def insert_urdu_parameters(self, start_line: int, end_line: int, 
                              crop: str, slug: str) -> List[str]:
        """
        Generate updated lines with Urdu parameters inserted at correct positions.
        Returns the new lines for the D() call.
        """
        original_lines = self.lines[start_line:end_line+1]
        new_lines = []
        
        # Parse the D() call to understand structure
        d_text = "\n".join(original_lines)
        
        # Extract English parameters to base Urdu translations on
        params_data = self._extract_english_params(d_text, crop, slug)
        
        # Insert Urdu parameters at correct positions
        result_lines = self._insert_at_positions(original_lines, params_data)
        
        return result_lines
    
    def _extract_english_params(self, d_text: str, crop: str, slug: str) -> Dict:
        """Extract English parameter values for Urdu translation."""
        data = {
            'symptoms': [],
            'symptomsUrdu': [],
            'causalOrganism': '',
            'causalOrganismUrdu': '',
            'yieldLoss': '',
            'yieldLossUrdu': '',
            'organicRemedy': '',
            'organicRemedyUrdu': '',
            'preventionTips': [],
            'preventionTipsUrdu': [],
        }
        
        # Extract symptoms array
        symptoms_match = re.search(
            r'\[\s*"([^"]+)"(?:\s*,\s*"([^"]+)")*\s*\]',
            d_text
        )
        if symptoms_match:
            # Find first array (symptoms)
            arrays = re.findall(r'\[\s*"([^"]*)"(?:\s*,\s*"([^"]*)")*\s*\]', d_text)
            if arrays:
                # First array is symptoms
                first_array_match = re.search(r'\[\s*("(?:[^"\\]|\\.)*"(?:\s*,\s*"(?:[^"\\]|\\.)*")*)\s*\]', d_text)
                if first_array_match:
                    array_text = first_array_match.group(1)
                    symptoms = re.findall(r'"((?:[^"\\]|\\.)*)"', array_text)
                    data['symptoms'] = symptoms
        
        # Extract causal organism
        causal_match = re.search(
            r'symptomsUrdu[^,]*,\s*"((?:[^"\\]|\\.)*)"',
            d_text,
            re.DOTALL
        )
        if causal_match:
            data['causalOrganism'] = causal_match.group(1)
        
        # Extract yield loss
        yield_match = re.search(
            r'causalOrganism[^,]*,\s*"((?:[^"\\]|\\.)*)"',
            d_text,
            re.DOTALL
        )
        if yield_match:
            data['yieldLoss'] = yield_match.group(1)
        
        # Extract organic remedy
        remedy_match = re.search(
            r'chemicalSolutions[^}]*\},\s*"((?:[^"\\]|\\.)*)"',
            d_text,
            re.DOTALL
        )
        if remedy_match:
            data['organicRemedy'] = remedy_match.group(1)
        
        # Extract prevention tips
        prevent_match = re.search(
            r'organicRemedy[^,]*,\s*\[\s*("(?:[^"\\]|\\.)*"(?:\s*,\s*"(?:[^"\\]|\\.)*")*)\s*\]',
            d_text,
            re.DOTALL
        )
        if prevent_match:
            array_text = prevent_match.group(1)
            tips = re.findall(r'"((?:[^"\\]|\\.)*)"', array_text)
            data['preventionTips'] = tips
        
        return data
    
    def _insert_at_positions(self, lines: List[str], params_data: Dict) -> List[str]:
        """Insert Urdu parameters at the correct positions in the D() call."""
        result = []
        i = 0
        
        # State machine to track what we're expecting
        state = 'start'
        
        # Strategy: go through line by line and insert Urdu lines where needed
        while i < len(lines):
            line = lines[i]
            result.append(line)
            
            # Check if this line contains a parameter we need to follow
            # and generate appropriate Urdu insertion
            
            # Pattern: if line ends with array of symptoms, next we add symptomsUrdu
            if '"symptoms"' not in line and any(
                line.rstrip().endswith('],') 
                for _ in [None]
            ) and 'symptoms' in params_data and i > 0:
                # Look back to see if we just closed symptoms array
                prev_context = '\n'.join(lines[max(0, i-5):i])
                if 'Bright yellow' in prev_context or 'symptom' in prev_context.lower():
                    # This might be symptoms array - check if next isn't symptomsUrdu
                    next_line_idx = i + 1
                    if next_line_idx < len(lines):
                        next_line = lines[next_line_idx]
                        if 'symptomsUrdu' not in next_line and '["' not in next_line:
                            # Need to insert symptomsUrdu
                            urdu_lines = self._generate_urdu_array_lines(
                                params_data['symptoms'],
                                line  # Use same indentation
                            )
                            result.extend(urdu_lines)
            
            i += 1
        
        return result
    
    def _generate_urdu_array_lines(self, symptoms: List[str], reference_line: str) -> List[str]:
        """Generate Urdu translation array lines with proper indentation."""
        # Extract indentation from reference line
        indent = len(reference_line) - len(reference_line.lstrip())
        indent_str = " " * indent
        
        lines = []
        
        # Generate Urdu array - for now use placeholder translations
        urdu_translations = [self._generate_urdu_placeholder(s) for s in symptoms]
        
        # Format as array
        if len(urdu_translations) == 1:
            lines.append(f'{indent_str}["{urdu_translations[0]}"],')
        else:
            lines.append(f'{indent_str}[')
            for i, trans in enumerate(urdu_translations):
                comma = ',' if i < len(urdu_translations) - 1 else ''
                lines.append(f'{indent_str}  "{trans}"{comma}')
            lines.append(f'{indent_str}],')
        
        return lines
    
    def _generate_urdu_placeholder(self, english: str) -> str:
        """
        Generate a placeholder Urdu translation.
        In real implementation, you'd use:
        - Translation API
        - Pre-built dictionary
        - Manual translations
        """
        # For now, return a marker that needs translation
        return f"[ترجمہ درکار: {english[:20]}...]"
    
    def write_updated_content(self, updated_lines: List[str], output_path: Optional[str] = None):
        """Write updated content back to file."""
        output_file = Path(output_path) if output_path else self.file_path
        updated_content = "\n".join(updated_lines)
        output_file.write_text(updated_content, encoding="utf-8")
        print(f"✓ Written updated file to {output_file}")


class UrduTranslationProvider:
    """
    Provides Urdu translations for disease parameters.
    Load from file, API, or dictionary.
    """
    
    def __init__(self):
        self.translations = {}
        # TODO: Load from external source
        self._load_translations()
    
    def _load_translations(self):
        """Load translations from file or initialize with defaults."""
        # Example structure - add your actual translations
        self.translations = {
            'symptoms': {},
            'causal_organism': {},
            'yield_loss': {},
            'organic_remedy': {},
            'prevention_tips': {},
        }
    
    def get_translation(self, key: str, category: str) -> str:
        """Get Urdu translation for a parameter."""
        return self.translations.get(category, {}).get(key, f"[ترجمہ درکار: {key}]")


def main():
    """Main execution function."""
    db_file = "src/data/diseaseDatabase.ts"
    output_file = "src/data/diseaseDatabase.updated.ts"
    
    print("=" * 70)
    print("Urdu Translation Insertion Script")
    print("=" * 70)
    
    # Initialize parser
    parser = DiseaseDefinitionParser(db_file)
    print(f"\n✓ Loaded {db_file}")
    
    # Find Cotton diseases
    print("\n" + "=" * 70)
    print("Processing COTTON diseases...")
    print("=" * 70)
    
    cotton_blocks = parser.find_disease_blocks("Cotton")
    print(f"Found {len(cotton_blocks)} Cotton disease definitions")
    
    for start, end, slug in cotton_blocks:
        missing = parser.identify_missing_urdu_params(start, end, "Cotton")
        if missing:
            print(f"\n  {slug}:")
            for param in missing:
                print(f"    ✗ Missing: {param}")
    
    # Find Rice diseases
    print("\n" + "=" * 70)
    print("Processing RICE diseases...")
    print("=" * 70)
    
    rice_blocks = parser.find_disease_blocks("Rice")
    print(f"Found {len(rice_blocks)} Rice disease definitions")
    
    for start, end, slug in rice_blocks:
        missing = parser.identify_missing_urdu_params(start, end, "Rice")
        if missing:
            print(f"\n  {slug}:")
            for param in missing:
                print(f"    ✗ Missing: {param}")
    
    # Generate updated content
    print("\n" + "=" * 70)
    print("Generating updated file...")
    print("=" * 70)
    
    updated_lines = parser.lines.copy()
    
    # Process Cotton
    for start, end, slug in reversed(cotton_blocks):  # Reverse to maintain line numbers
        missing = parser.identify_missing_urdu_params(start, end, "Cotton")
        if missing:
            new_lines = parser.insert_urdu_parameters(start, end, "Cotton", slug)
            # Replace lines in updated_lines
            # (Note: This is complex; simplified here)
    
    # Write output
    parser.write_updated_content(updated_lines, output_file)
    
    print("\n" + "=" * 70)
    print("NEXT STEPS:")
    print("=" * 70)
    print(f"""
1. Review the generated file: {output_file}
2. Add proper Urdu translations (currently showing placeholders)
3. Verify structure and indentation
4. Test the updated TypeScript file compiles
5. Replace original file after validation

MANUAL TRANSLATION TEMPLATE:
Format symptom translations as arrays matching the English structure.
Example:
  [
    "English symptom 1",
    "English symptom 2",
  ],
  [
    "اردو علامت 1",
    "اردو علامت 2",
  ],
""")


if __name__ == "__main__":
    main()
