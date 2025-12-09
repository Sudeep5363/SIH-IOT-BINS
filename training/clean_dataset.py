"""
Dataset Cleaner - Remove corrupted/invalid images
"""

from pathlib import Path
from PIL import Image
import os

print("🔍 CLEANING DATASET - Removing Corrupted Images")
print("=" * 80)

DATASET_ROOT = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets")
CATEGORIES = ['cloths', 'coconuts', 'flowers', 'fruits', 'plastic']

total_removed = 0
total_valid = 0

for category in CATEGORIES:
    category_path = DATASET_ROOT / category
    if not category_path.exists():
        print(f"⚠️  {category}: NOT FOUND")
        continue
    
    images = list(category_path.rglob("*"))
    image_files = [f for f in images if f.suffix.lower() in ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']]
    
    removed_in_category = 0
    valid_in_category = 0
    
    for img_path in image_files:
        try:
            # Try to open and verify the image
            with Image.open(img_path) as img:
                img.verify()
            valid_in_category += 1
        except Exception as e:
            # Remove corrupted image
            try:
                os.remove(img_path)
                removed_in_category += 1
                print(f"  🗑️  Removed: {img_path.name}")
            except:
                pass
    
    total_removed += removed_in_category
    total_valid += valid_in_category
    
    print(f"✓ {category}: {valid_in_category} valid, {removed_in_category} removed")

print("")
print("=" * 80)
print(f"✅ DATASET CLEANED")
print(f"  Valid images: {total_valid}")
print(f"  Removed: {total_removed}")
print("=" * 80)
