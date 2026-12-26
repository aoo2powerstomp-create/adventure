"""
Stage 1 背景画像の白透過（外周フラッドフィル）＋上下トリミング処理
- assets/background/bg_stage1_mid.jpg    -> assets/background/bg_stage1_mid.png
- assets/background/bg_stage1_ground.jpg -> assets/background/bg_stage1_ground.png
"""
from collections import deque
from pathlib import Path
from PIL import Image

BASE = Path(__file__).resolve().parent.parent / "assets" / "background"

def is_white(rgb, threshold=236):
    r, g, b = rgb[:3]
    # JPEG圧縮ノイズを考慮して、高輝度かつ無彩色に近い白のみ対象
    return r >= threshold and g >= threshold and b >= threshold and (max(r, g, b) - min(r, g, b)) <= 18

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

def process_mid():
    src = BASE / "bg_stage1_mid.jpg"
    dst = BASE / "bg_stage1_mid.png"
    im = Image.open(src).convert("RGB")
    # 高速化＆軽量化のため 960x540 (内部480x270のちょうど2倍) にリサイズ
    im = im.resize((960, 540), Image.Resampling.LANCZOS)
    w, h = im.size
    # 上端・左右端からフラッドフィル（建物内部の白い壁や窓は保護）
    seeds = [(x, 0) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    out = flood_fill_white_alpha(im, seeds, threshold=236)

    # 電線ループ内など、上部空領域（y < 290）に閉じた純白ピクセル（R,G,B>=250）も少しだけ追加透過
    px = out.load()
    for y in range(0, int(h * 0.56)):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and r >= 249 and g >= 249 and b >= 249:
                # 周囲に既に透明があるかチェックするため一旦BFS開始
                pass
    # 上端付近の電線ループ用シード（y < 260 かつ 純白の塊のみ）
    extra_seeds = []
    for y in range(0, int(h * 0.50), 4):
        for x in range(0, w, 4):
            r, g, b, a = px[x, y]
            if a > 0 and r >= 250 and g >= 250 and b >= 250:
                extra_seeds.append((x, y))
    if extra_seeds:
        out = flood_fill_white_alpha(out, extra_seeds, threshold=242)

    out.save(dst, "PNG", optimize=True)
    print(f"Saved {dst.name}: {out.size} {out.mode}")

def process_ground():
    src = BASE / "bg_stage1_ground.jpg"
    dst = BASE / "bg_stage1_ground.png"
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

    # 上下の透明余白をトリミング（アスファルト上端〜土下端）
    bbox = out.getbbox()
    if bbox:
        out = out.crop((0, bbox[1], w, bbox[3]))
    out.save(dst, "PNG", optimize=True)
    print(f"Saved {dst.name}: {out.size} {out.mode} (cropped y={bbox[1]}..{bbox[3]})")

if __name__ == "__main__":
    process_mid()
    process_ground()
