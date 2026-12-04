"""Contact sheet: python3 scripts/sheet.py out.png img1 img2 ... (labels = file names)."""
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
W, H, cols = 270, 480, 6
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + 8), rows * (H + 30)), '#222')
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((W, H))
    x, y = (i % cols) * (W + 8), (i // cols) * (H + 30)
    sheet.paste(im, (x, y + 26))
    d.text((x + 4, y + 6), f.split('/')[-1], fill='#fff')
sheet.save(out)
