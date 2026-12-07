#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 PWA 图标（PNG），输出 assets/icon-*.png。

为什么需要：manifest.json 原先只有一个 SVG data URI，且 purpose 写成
"any maskable"（同时声明两种用途是反模式，Chrome 会按 maskable 处理并把
图标裁成圆形，导致非圆形场景下留白/被裁）。Android Chrome 安装 PWA 时
要求 192 与 512 两个尺寸的 PNG，缺了会直接判定 manifest 不合格。

纯标准库实现（zlib + struct 手写 PNG），不依赖 Pillow —— 因为图标只是
「圆角蓝底 + 白色字母 I」这种纯几何图形，没必要为它引入图像库依赖
（gen-og-images.py 需要 Pillow 是因为要排中文字体，两者诉求不同）。

用法：
  python3 tools/gen-pwa-icons.py
"""
from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"

# 与 manifest.json 的 theme_color、apple-touch-icon 保持一致
BLUE = (0x25, 0x63, 0xEB)
WHITE = (255, 255, 255)

# 圆角半径比例：与原 SVG（viewBox 512、rx 112）一致
RADIUS_RATIO = 112 / 512

# 字母 I 的几何参数（按 512 基准，原 SVG 为 font-size 300、y=372）
GLYPH_W = 60 / 512       # 竖笔宽度
GLYPH_TOP = 165 / 512    # 竖笔顶部
GLYPH_BOTTOM = 375 / 512  # 竖笔底部
SERIF_W = 150 / 512      # 上下横笔宽度
SERIF_H = 44 / 512       # 上下横笔高度

# maskable 图标的安全区：W3C 建议内容收在中心 80% 圆内（外圈 10% 会被裁掉）。
# 我们的图形本来就是居中对称的，只需整体缩小并把底色铺满整个方形。
SAFE_SCALE = 0.72


def _png_chunk(tag: bytes, data: bytes) -> bytes:
    """按 PNG 规范拼一个 chunk：长度 + 类型 + 数据 + CRC32。"""
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def _rounded_alpha(x: float, y: float, size: int, radius: float) -> float:
    """圆角矩形的覆盖率（0~1），用 1px 抗锯齿带避免锯齿边。"""
    # 到最近圆角圆心的距离判定
    cx = min(max(x, radius), size - radius)
    cy = min(max(y, radius), size - radius)
    dist = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
    # 以中心距边缘 0.5px 为界做线性过渡
    return max(0.0, min(1.0, radius - dist + 0.5))


def render(size: int, maskable: bool) -> bytes:
    """渲染一张 size×size 的 RGBA PNG。"""
    radius = 0.0 if maskable else size * RADIUS_RATIO
    scale = SAFE_SCALE if maskable else 1.0
    half = size / 2.0

    def in_glyph(px: float, py: float) -> bool:
        """判断像素是否落在字母 I 内（以中心为原点按 scale 缩放）。"""
        # 反缩放到 512 基准坐标，再判几何形状
        u = (px - half) / (size * scale) + 0.5
        v = (py - half) / (size * scale) + 0.5
        if not (0.0 <= u <= 1.0 and 0.0 <= v <= 1.0):
            return False
        # 竖笔
        if abs(u - 0.5) <= GLYPH_W / 2 and GLYPH_TOP <= v <= GLYPH_BOTTOM:
            return True
        # 上横笔
        if abs(u - 0.5) <= SERIF_W / 2 and GLYPH_TOP <= v <= GLYPH_TOP + SERIF_H:
            return True
        # 下横笔
        if abs(u - 0.5) <= SERIF_W / 2 and GLYPH_BOTTOM - SERIF_H <= v <= GLYPH_BOTTOM:
            return True
        return False

    rows = []
    for y in range(size):
        row = bytearray([0])  # 每行的 filter type：0 = None
        for x in range(size):
            # 采样中心点
            px, py = x + 0.5, y + 0.5
            alpha = 1.0 if maskable else _rounded_alpha(px, py, size, radius)
            if alpha <= 0.0:
                row += bytes((0, 0, 0, 0))
                continue
            r, g, b = WHITE if in_glyph(px, py) else BLUE
            row += bytes((r, g, b, int(round(alpha * 255))))
        rows.append(bytes(row))

    raw = b"".join(rows)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)  # 8bit RGBA
    return (
        b"\x89PNG\r\n\x1a\n"
        + _png_chunk(b"IHDR", ihdr)
        + _png_chunk(b"IDAT", zlib.compress(raw, 9))
        + _png_chunk(b"IEND", b"")
    )


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    # (文件名, 尺寸, 是否 maskable)
    targets = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-192.png", 192, True),
        ("icon-maskable-512.png", 512, True),
    ]
    for name, size, maskable in targets:
        path = OUT / name
        path.write_bytes(render(size, maskable))
        print(f"  {name:28s} {size}x{size}  {path.stat().st_size:>6d} B"
              f"  {'maskable' if maskable else 'any'}")


if __name__ == "__main__":
    main()
