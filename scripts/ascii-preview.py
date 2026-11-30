#!/usr/bin/env python3
"""Render a screenshot as several ASCII views for terminal-based visual QA."""
import argparse
import sys
from PIL import Image, ImageFilter, ImageOps

RAMPS = {
    "ramp": " .:-=+*#%@",
    "inverse": "@%#*+=-:. ",
    "edges": " .,:;+*#@",
}


def ascii_view(image, mode, width):
    height = max(1, int(image.height / image.width * width * 0.48))
    small = image.resize((width, height))
    if mode in ("ramp", "inverse"):
        gray = ImageOps.grayscale(small)
        ramp = RAMPS[mode]
        lines = []
        for y in range(gray.height):
            lines.append("".join(ramp[min(len(ramp) - 1, gray.getpixel((x, y)) * len(ramp) // 256)] for x in range(gray.width)))
        return lines
    if mode == "edges":
        gray = ImageOps.grayscale(small).filter(ImageFilter.FIND_EDGES)
        ramp = RAMPS["edges"]
        lines = []
        for y in range(gray.height):
            lines.append("".join(ramp[min(len(ramp) - 1, gray.getpixel((x, y)) * len(ramp) // 256)] for x in range(gray.width)))
        return lines
    if mode == "tokens":
        lines = []
        tokens = [
            ("P", (239, 188, 213)), ("M", (188, 239, 213)), ("S", (188, 213, 239)),
            ("B", (239, 223, 188)), ("L", (190, 151, 198)), ("V", (194, 40, 135)),
        ]
        for y in range(small.height):
            row = []
            for x in range(small.width):
                r, g, b = small.getpixel((x, y))[:3]
                if max(r, g, b) < 45:
                    row.append(".")
                    continue
                best, distance = " ", 999999
                for char, color in tokens:
                    score = sum((a - c) ** 2 for a, c in zip((r, g, b), color))
                    if score < distance:
                        best, distance = char, score
                row.append(best if distance < 14000 else ":")
            lines.append("".join(row))
        return lines
    raise ValueError("unknown mode: " + mode)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("image")
    parser.add_argument("--width", type=int, default=110)
    parser.add_argument("--modes", default="ramp,inverse,edges,tokens")
    args = parser.parse_args()
    image = Image.open(args.image).convert("RGB")
    for mode in args.modes.split(","):
        print("=== " + mode.upper() + " ===")
        print("\n".join(ascii_view(image, mode, args.width)))
        print()


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("ascii-preview failed: " + str(exc), file=sys.stderr)
        sys.exit(1)
