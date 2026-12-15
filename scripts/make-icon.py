import os
from PIL import Image
src = r"D:\AI\ComfyUI\_face\skin\skin16.png"
dst = r"D:\dsh\plugins\dsh-thinking-dial\assets\plugin-icon.png"
im = Image.open(src).convert("RGBA")
w, h = im.size
box_h = int(h * 0.34)
head = im.crop((0, 0, w, box_h))
bbox = head.split()[3].getbbox()
if bbox:
    head = head.crop(bbox)
side = max(head.size)
canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
canvas.paste(head, ((side - head.size[0]) // 2, (side - head.size[1]) // 2))
canvas = canvas.resize((256, 256), Image.LANCZOS)
canvas.save(dst, "PNG")
print("icon", canvas.size, os.path.getsize(dst))