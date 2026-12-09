#!/usr/bin/env python3
"""
Build a subset font for OG image generation.
Extracts characters from quiz-data.json and generates a minimal font.
"""
import json
import subprocess
import sys
from pathlib import Path

def main():
    # Read quiz data
    quiz_data_path = Path("data/quiz-data.json")
    with open(quiz_data_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    # Collect all characters
    chars = set()
    
    # Add hero names and roles
    for hero in data["heroes"]:
        chars.update(hero["name_ja"])
        chars.update(hero["role_ja"])
    
    # Add fixed strings
    fixed_strings = [
        "VALORANTプレイヤー向け OWヒーロー診断",
        "位",
        "1234567890",  # Numbers
        "：",
    ]
    for s in fixed_strings:
        chars.update(s)
    
    # Add ASCII (0x20-0x7E)
    for i in range(0x20, 0x7F):
        chars.add(chr(i))
    
    # Create unicodes string
    unicodes = "".join(sorted(chars))
    print(f"Total characters: {len(chars)}")
    
    # Use static font generated from variable font
    input_font = Path("public/fonts/NotoSansJP-Bold-static.ttf")
    output_font = Path("public/fonts/NotoSansJP-Bold.ttf")
    
    if not input_font.exists():
        print(f"Error: {input_font} not found")
        sys.exit(1)
    
    # Build pyftsubset command
    cmd = [
        "/home/ubuntu/.local/bin/pyftsubset",
        str(input_font),
        f"--text={unicodes}",
        f"--output-file={output_font}",
        "--layout-features=*",
        "--no-hinting",
        "--desubroutinize",
        "--name-IDs=*",
        "--name-legacy",
        "--name-languages=*",
    ]
    
    print(f"Running pyftsubset...")
    try:
        subprocess.run(cmd, check=True)
        print(f"✓ Font subset created: {output_font}")
        
        # Check size
        size_mb = output_font.stat().st_size / (1024 * 1024)
        print(f"  Size: {size_mb:.2f} MB")
        
        if size_mb > 0.3:
            print(f"  Warning: Font is larger than 300KB")
        
    except subprocess.CalledProcessError as e:
        print(f"Error running pyftsubset: {e}")
        print("Make sure fonttools is installed: pip install fonttools")
        sys.exit(1)

if __name__ == "__main__":
    main()
