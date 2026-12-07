# Regenerates icons/icon{16,32,48,128}.png. Run: python make_icons.py  (needs Pillow)
from pathlib import Path
from PIL import Image, ImageDraw

S = 1024  # draw big, downscale for smooth edges
BLUE, DARK, WHITE = (29, 78, 216, 255), (23, 37, 84, 255), (255, 255, 255, 255)


def bezier(p0, p1, p2, n=40):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1])
            for t in (i / n for i in range(n + 1))]


def shield(inset=0):
    l, r, top, bot = 120 + inset, S - 120 - inset, 50 + inset, S - 40 - inset
    return ([(S / 2, top), (r, top + 130), (r, 520)]
            + bezier((r, 520), (r, 820), (S / 2, bot))
            + bezier((S / 2, bot), (l, 820), (l, 520))
            + [(l, top + 130)])


img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.polygon(shield(), fill=DARK)          # dark rim so it reads on light and dark toolbars
d.polygon(shield(36), fill=BLUE)
d.arc((362, 250, 662, 560), 180, 360, fill=WHITE, width=78)   # shackle
d.line((362 + 39, 405, 362 + 39, 470), fill=WHITE, width=78)
d.line((662 - 39, 405, 662 - 39, 470), fill=WHITE, width=78)
d.rounded_rectangle((322, 450, 702, 760), radius=48, fill=WHITE)  # body
d.ellipse((472, 530, 552, 610), fill=BLUE)                          # keyhole
d.polygon([(495, 590), (529, 590), (545, 690), (479, 690)], fill=BLUE)

out = Path(__file__).parent / 'icons'
out.mkdir(exist_ok=True)
for size in (16, 32, 48, 128):
    img.resize((size, size), Image.LANCZOS).save(out / f'icon{size}.png')
print('wrote', out)
