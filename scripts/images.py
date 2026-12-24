"""Cut every size the pages use from the full captures, and write what was made to src/content/images.json.

Run with /usr/bin/python3 (it has Pillow):  /usr/bin/python3 scripts/images.py
The full captures in public/ are the originals; everything this makes sits beside them and can be made again.
"""
import json
from pathlib import Path
from statistics import median

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

WIDE = [
    *(f"/showcase/care-dashboard/{n}.webp" for n in ("appointments-week", "overview", "vitals-graph", "claims")),
    *(f"/showcase/bayyinah/web-0{n}.webp" for n in range(1, 7)),
    *(f"/showcase/design-system/boards/board-0{n}.webp" for n in range(2, 8)),
    *(f"/showcase/offday/offday-{n}.webp" for n in (
        "landing-hero", "landing-hero-demo", "desktop-calendar", "desktop-approvals", "desktop-request", "desktop-best-dates",
        "desktop-shifts", "desktop-assistant", "desktop-calendar-dark", "landing-rest", "landing-features", "landing-security")),
    *(f"/showcase/leakscan/leakscan-desktop-{n}.webp" for n in (
        "hero-scan", "report", "report-finding", "report-access", "free-check", "app-scanned", "checks", "inside", "fix", "how")),
    *(f"/personal/shots/futurisma-{n}.webp" for n in ("frostline-1", "frostline-2", "frostline-3", "garage")),
    "/showcase/incentiv/web-03.webp",
]
# The app's own area inside each store frame, in the frame's pixels: no store banner, no device.
APP = {
    "/mobile/reading-1.webp": (100, 540, 580, 1060),
    "/mobile/reading-2.webp": (100, 600, 580, 1060),
    "/mobile/reading-3.webp": (100, 440, 580, 1060),
    "/mobile/reading-4.webp": (100, 629, 580, 1060),
    "/mobile/grocery-1.webp": (100, 380, 580, 1060),
    "/mobile/grocery-2.webp": (100, 380, 580, 1060),
    "/mobile/grocery-3.webp": (100, 380, 580, 1060),
    "/mobile/bookstore-1.webp": (108, 714, 564, 975),
    "/mobile/bookstore-2.webp": (108, 714, 564, 975),
    "/mobile/bookstore-3.webp": (108, 714, 564, 975),
}
WHOLE = ["/showcase/bayyinah/store-01.webp", "/showcase/bayyinah/store-02.webp"]
# A 4:3 part of a wide screen that stays readable on a phone, in the capture's pixels.
NARROW = {
    "/showcase/care-dashboard/appointments-week.webp": (942, 1078, 640, 480),
    "/showcase/bayyinah/web-01.webp": (40, 410, 1000, 750),
    "/showcase/design-system/boards/board-03.webp": (1290, 270, 1000, 750),
    "/showcase/offday/offday-desktop-calendar.webp": (776, 768, 728, 546),
    "/showcase/leakscan/leakscan-desktop-report.webp": (650, 960, 800, 600),
    "/personal/shots/futurisma-frostline-2.webp": (480, 0, 2400, 1800),
    "/showcase/incentiv/web-03.webp": (340, 400, 1052, 789),
}


def face(im: Image.Image) -> str:
    """The colour at the picture's edge: what stands behind it while the frame changes shape."""
    im = im.convert("RGB").resize((60, 60))
    edge = [im.getpixel((x, y)) for x in range(60) for y in (0, 59)] + [im.getpixel((x, y)) for y in range(60) for x in (0, 59)]
    return "#" + "".join(f"{round(median(p[c] for p in edge)):02x}" for c in range(3))


def beside(src: str, tag: str) -> str:
    return src.replace(".webp", f"-{tag}.webp")


def save(im: Image.Image, src: str) -> None:
    out = PUBLIC / src[1:]
    if not out.exists():
        im.convert("RGB").save(out, quality=80, method=6)


made = {}
for src in WIDE:
    im = Image.open(PUBLIC / src[1:])
    for width in (1080, 1600):
        save(im.resize((width, round(im.height * width / im.width)), Image.LANCZOS), beside(src, str(width)))
    made[src] = {"w": im.width, "h": im.height, "widths": [1080, 1600], "face": face(im)}
    if src in NARROW:
        x, y, w, h = NARROW[src]
        cut = im.crop((x, y, x + w, y + h))
        if w > 840:
            cut = cut.resize((840, 630), Image.LANCZOS)
        save(cut, beside(src, "narrow"))
        made[src]["narrow"] = [cut.width, cut.height]
for src, (x, y, w, h) in APP.items():
    im = Image.open(PUBLIC / src[1:])
    cut = im.crop((x, y, x + w, y + h))
    save(cut, beside(src, "app"))
    made[src] = {"w": w, "h": h, "full": [im.width, im.height], "face": face(cut)}
for src in WHOLE:
    im = Image.open(PUBLIC / src[1:])
    made[src] = {"w": im.width, "h": im.height, "face": face(im)}
(ROOT / "src/content/images.json").write_text(json.dumps(made, indent=1) + "\n")
print(len(made), "screens")
