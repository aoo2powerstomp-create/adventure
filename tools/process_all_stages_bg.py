"""
全ステージ（2〜10）の背景・地面画像を透過＆トリミングして軽量PNG化するスクリプト
- mid    : 外周フラッドフィルで白背景を透過（960x540 RGBA）
- ground : 外周フラッドフィルで白背景を透過＋上下の透明余白をトリミング（960xH RGBA）
※ 元ファイルは上書きしません。
"""
from collections import deque
from pathlib import Path
from PIL import Image

BASE = Path(__file__).resolve().parent.parent / "assets" / "background"

def is_white(rgb, threshold=236):
    r, g, b = rgb[:3]
    return r >= threshold and g >= threshold and b >= threshold and (max(r, g, b) - min(r, g, b)) <= 20

def flood_fill_white_alpha(img: Image.Image, seed_points, threshold=236) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    q = deque()

    for sx, sy in seed_points:
        if 0 <= sx < w and 0 <= sy < h:
            idx = sy * w + sx
            if not visited[idx] and is_white(px[sx, sy], threshold):
                visited[idx] = 1
                q.append((sx, sy))

    while q:
        x, y = q.popleft()
        px[x, y] = (px[x, y][0], px[x, y][1], px[x, y][2], 0)
        if x > 0:
            ni = y * w + (x - 1)
            if not visited[ni] and is_white(px[x - 1, y], threshold):
                visited[ni] = 1
                q.append((x - 1, y))
        if x + 1 < w:
            ni = y * w + (x + 1)
            if not visited[ni] and is_white(px[x + 1, y], threshold):
                visited[ni] = 1
                q.append((x + 1, y))
        if y > 0:
            ni = (y - 1) * w + x
            if not visited[ni] and is_white(px[x, y - 1], threshold):
                visited[ni] = 1
                q.append((x, y - 1))
        if y + 1 < h:
            ni = (y + 1) * w + x
            if not visited[ni] and is_white(px[x, y + 1], threshold):
                visited[ni] = 1
                q.append((x, y + 1))

    return rgba

def find_src(stage_id: int, kind: str):
    for ext in (".jpeg", ".jpg", ".png"):
        p = BASE / f"bg_stage{stage_id}_{kind}{ext}"
        if p.exists():
            return p
    return None

def process_mid(stage_id: int):
    src = find_src(stage_id, "mid")
    if not src:
        print(f"[SKIP] stage{stage_id} mid not found")
        return
    dst = BASE / f"bg_stage{stage_id}_mid.png"
    im = Image.open(src).convert("RGB")
    im = im.resize((960, 540), Image.Resampling.LANCZOS)
    w, h = im.size
    # 四隅が白っぽい場合だけ透過を実行（室内など全面描画のものはそのままPNG保存）
    c_white = sum(1 for pt in [(0, 0), (w - 1, 0)] if is_white(im.getpixel(pt), 236))
    if c_white > 0:
        seeds = [(x, 0) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
        out = flood_fill_white_alpha(im, seeds, threshold=236)
        # 電線ループ内など上部空領域に閉じた純白も透過
        px = out.load()
        extra_seeds = []
        for y in range(0, int(h * 0.48), 4):
            for x in range(0, w, 4):
                r, g, b, a = px[x, y]
                if a > 0 and r >= 249 and g >= 249 and b >= 249:
                    extra_seeds.append((x, y))
        if extra_seeds:
            out = flood_fill_white_alpha(out, extra_seeds, threshold=242)
        tag = "alpha"
    else:
        out = im.convert("RGBA")
        tag = "opaque"
    out.save(dst, "PNG", optimize=True)
    print(f"[OK] {dst.name}: {out.size} ({tag})")

def process_ground(stage_id: int):
    src = find_src(stage_id, "ground")
    if not src:
        print(f"[SKIP] stage{stage_id} ground not found")
        return
    dst = BASE / f"bg_stage{stage_id}_ground.png"
    im = Image.open(src).convert("RGB")
    im = im.resize((960, 540), Image.Resampling.LANCZOS)
    w, h = im.size
    seeds = (
        [(x, 0) for x in range(w)]
        + [(x, h - 1) for x in range(w)]
        + [(0, y) for y in range(h)]
        + [(w - 1, y) for y in range(h)]
    )
    out = flood_fill_white_alpha(im, seeds, threshold=236)
    bbox = out.getbbox()
    if bbox:
        out = out.crop((0, bbox[1], w, bbox[3]))
    out.save(dst, "PNG", optimize=True)
    print(f"[OK] {dst.name}: {out.size} (cropped y={bbox[1] if bbox else 0}..{bbox[3] if bbox else h})")

if __name__ == "__main__":
    for st in range(2, 11):
        process_mid(st)
        process_ground(st)
