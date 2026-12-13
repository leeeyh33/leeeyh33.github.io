#!/usr/bin/env python3
"""Build the site's subset WOFF2 fonts and the @font-face CSS.

Source fonts are NOT part of the repo. Point --src at the folder that holds them
(Lora, GenRyuMin2TC-otf, GenRyuMin2PJP-otf, MaruBuriOTF, Chiron GoRound TC static TTFs).

    pip install fonttools brotli
    python3 scripts/build-fonts.py --src "/path/to/字體"

Outputs
    assets/fonts/*.woff2     subset fonts, split into unicode-range chunks
    css/fonts.css            Lora + Chiron GoRound TC (every locale)
    css/fonts-zh.css         GenRyuMin2 TC   (loaded only for the Chinese locale)
    css/fonts-ja.css         GenRyuMin2 PJP  (loaded only for the Japanese locale)
    css/fonts-ko.css         MaruBuri        (loaded only for the Korean locale)

Chunks: "core" holds punctuation, kana and every character the site currently uses, so
normal pages need a single small file per weight. Further chunks (more common characters,
then rare ones) are only downloaded when a page actually contains a character from them.
Re-run this script after adding content with new characters; the result is always complete.
"""
import argparse
import concurrent.futures
import hashlib
import io
import re
import sys
import time
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT_FONTS = ROOT / "assets" / "fonts"
OUT_CSS = ROOT / "css"
ORDER_FILE = ROOT / "scripts" / "fonts" / "tc-freq-order.txt"

WEIGHTS = {"R": 400, "M": 500, "SB": 600, "B": 700}
MARUBURI_WEIGHTS = {"Regular": 400, "SemiBold": 600, "Bold": 700}
CHIRON_WEIGHTS = {"Regular": 400, "Medium": 500, "SemiBold": 600, "Bold": 700}

CJK_FEATURES = ["kern", "vert", "vrt2", "ccmp", "locl", "liga", "palt", "vpal", "halt"]
LATIN_FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "case", "pnum", "tnum", "frac", "ordn", "sups"]


# ----------------------------------------------------------------------------- character sets
def cps(*ranges):
    out = set()
    for lo, hi in ranges:
        out.update(range(lo, hi + 1))
    return out


def two_byte_chars(codec, lead_range, trail_ranges, lo, hi):
    out = []
    for lead in range(lead_range[0], lead_range[1] + 1):
        for lo_t, hi_t in trail_ranges:
            for trail in range(lo_t, hi_t + 1):
                code = (lead << 8) | trail
                if not lo <= code <= hi:
                    continue
                try:
                    ch = bytes([lead, trail]).decode(codec)
                except UnicodeDecodeError:
                    continue
                if len(ch) == 1 and 0x3400 <= ord(ch) <= 0x9FFF:
                    out.append(ord(ch))
    return out


BIG5_TRAIL = [(0x40, 0x7E), (0xA1, 0xFE)]
SJIS_TRAIL = [(0x40, 0x7E), (0x80, 0xFC)]


def big5_level1():
    return set(two_byte_chars("big5", (0xA4, 0xC6), BIG5_TRAIL, 0xA440, 0xC67E))


def big5_level2():
    return set(two_byte_chars("big5", (0xC9, 0xF9), BIG5_TRAIL, 0xC940, 0xF9D5))


def jis_level1():
    return set(two_byte_chars("shift_jis", (0x88, 0x98), SJIS_TRAIL, 0x889F, 0x9872))


def jis_level2():
    return set(two_byte_chars("shift_jis", (0x98, 0xEA), SJIS_TRAIL, 0x989F, 0xEAA4))


def site_characters():
    """Every non-ASCII character used by the site's own files (UI, data, posts, scripts)."""
    patterns = ["*.html", "css/*.css", "data/*.json", "locales/*.json", "posts/*.md", "js/components/*.js", "js/core/*.js", "js/pages/*.js"]
    chars = set()
    for pattern in patterns:
        for path in ROOT.glob(pattern):
            chars.update(ord(c) for c in path.read_text(encoding="utf8") if ord(c) > 127)
    return chars


PUNCT = cps((0x00A0, 0x00FF), (0x2010, 0x2027), (0x2030, 0x203B), (0x3000, 0x303F), (0xFF00, 0xFFEF), (0x2190, 0x2199), (0x25A0, 0x25EF))
KANA = cps((0x3040, 0x30FF), (0x31F0, 0x31FF), (0xFF65, 0xFF9F))
BOPOMOFO = cps((0x3100, 0x312F), (0x31A0, 0x31BF))
LATIN_ASCII = cps((0x20, 0x7E))


def ordered(chars, rank):
    """Frequency order first (from the rank list), anything else by code point."""
    known = [ord(c) for c in rank if ord(c) in chars]
    seen = set(known)
    return known + sorted(chars - seen)


def split_chunks(groups):
    """groups: list of (name, ordered list). Later chunks never repeat earlier characters."""
    chunks, used = [], set()
    for name, items in groups:
        fresh = [c for c in items if c not in used]
        used.update(fresh)
        chunks.append((name, set(fresh)))
    return chunks


def tc_chunks(cmap, rank):
    l1 = big5_level1() & cmap
    l2 = big5_level2() & cmap
    site = {c for c in site_characters() if c in cmap}
    l1_ordered = ordered(l1, rank)
    core = (PUNCT & cmap) | site | set(l1_ordered[:700])
    rest = [c for c in l1_ordered if c not in core]
    l2_rest = sorted(l2 - core)
    half = len(l2_rest) // 2
    return split_chunks([
        ("core", sorted(core)),
        ("common1", rest[:1800] + sorted(BOPOMOFO & cmap)),
        ("common2", rest[1800:]),
        ("rare1", l2_rest[:half]),
        ("rare2", l2_rest[half:]),
    ])


def jp_chunks(cmap, rank):
    site = {c for c in site_characters() if c in cmap}
    core = (KANA & cmap) | (PUNCT & cmap) | site
    l1 = ordered(jis_level1() & cmap, rank)
    l2 = ordered(jis_level2() & cmap, rank)
    l1 = [c for c in l1 if c not in core]
    l2 = [c for c in l2 if c not in core]
    return split_chunks([
        ("core", sorted(core)),
        ("common1", l1[: len(l1) // 2]),
        ("common2", l1[len(l1) // 2:]),
        ("rare1", l2[: len(l2) // 2]),
        ("rare2", l2[len(l2) // 2:]),
    ])


def ks_chars(row_lo, row_hi):
    out = set()
    for lead in range(row_lo, row_hi + 1):
        for trail in range(0xA1, 0xFF):
            try:
                ch = bytes([lead, trail]).decode("euc_kr")
            except UnicodeDecodeError:
                continue
            if len(ch) == 1:
                out.add(ord(ch))
    return out


def ko_chunks(cmap, rank):
    site = {c for c in site_characters() if c in cmap}
    hangul = cps((0xAC00, 0xD7A3)) & cmap
    common = (ks_chars(0xB0, 0xC8) & hangul)
    rest = sorted(hangul - common)
    core = (PUNCT & cmap) | (cps((0x3130, 0x318F), (0x1100, 0x11FF)) & cmap) | site
    return split_chunks([
        ("core", sorted(core)),
        ("common", sorted(common)),
        ("rest1", rest[: len(rest) // 2]),
        ("rest2", rest[len(rest) // 2:]),
    ])


def chiron_chunks(cmap, rank):
    site = {c for c in site_characters() if c in cmap}
    core = ((LATIN_ASCII | PUNCT) & cmap) | site
    common = set(ordered(big5_level1() & cmap, rank)[:2500]) | (KANA & cmap)
    return split_chunks([("core", sorted(core)), ("common", sorted(common))])


LATIN_SET = cps((0x20, 0x7E), (0xA0, 0x17F), (0x2C6, 0x2C6), (0x2DA, 0x2DA), (0x2DC, 0x2DC),
                (0x2010, 0x2027), (0x2030, 0x203A), (0x20AC, 0x20AC), (0x2122, 0x2122), (0x2190, 0x2193), (0x2212, 0x2212))


# ----------------------------------------------------------------------------- subsetting
def subset_font(data, unicodes, features, out_path):
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = features
    options.hinting = False
    options.desubroutinize = True
    options.notdef_outline = True
    options.glyph_names = False
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    options.name_languages = [0x409]
    options.drop_tables += ["DSIG"]
    font = TTFont(io.BytesIO(data), recalcBBoxes=False)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=sorted(unicodes))
    subsetter.subset(font)
    subset.save_font(font, str(out_path), options)
    return out_path.stat().st_size


def build_job(job):
    """job: dict(src, slug, chunks[(name, set)], features). Returns list of (name, size, path)."""
    data = Path(job["src"]).read_bytes()
    results = []
    for name, unicodes in job["chunks"]:
        if not unicodes:
            continue
        out = OUT_FONTS / job["slug"].format(chunk=name)
        size = subset_font(data, unicodes, job["features"], out)
        results.append((name, size, out.name))
    return job["id"], results


# ----------------------------------------------------------------------------- CSS
def unicode_range(chars):
    cs = sorted(chars)
    parts, start, prev = [], None, None
    for c in cs:
        if start is None:
            start = prev = c
        elif c == prev + 1:
            prev = c
        else:
            parts.append((start, prev))
            start = prev = c
    if start is not None:
        parts.append((start, prev))
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in parts)


def file_version(file):
    # Content hash for the ?v= query, so a rebuilt font file is never mixed with a cached old one.
    return hashlib.sha1((OUT_FONTS / file).read_bytes()).hexdigest()[:8]


def face(family, weight, file, chars, style="normal", variable_range=None):
    weight_value = variable_range or str(weight)
    return (
        "@font-face {\n"
        f'  font-family: "{family}";\n'
        f"  font-style: {style};\n"
        f"  font-weight: {weight_value};\n"
        "  font-display: swap;\n"
        f'  src: url("../assets/fonts/{file}?v={file_version(file)}") format("woff2");\n'
        f"  unicode-range: {unicode_range(chars)};\n"
        "}\n"
    )


def find(src, pattern):
    matches = sorted(Path(src).glob(pattern))
    if not matches:
        sys.exit(f"missing source font: {pattern} under {src}")
    return matches[0]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--src", required=True, help="folder with the source fonts")
    parser.add_argument("--jobs", type=int, default=2)
    args = parser.parse_args()
    src = Path(args.src)
    OUT_FONTS.mkdir(parents=True, exist_ok=True)
    rank = ORDER_FILE.read_text(encoding="utf8").strip()

    jobs, meta = [], {}

    # Lora (variable, weights 400-700)
    for style, pattern, slug in [("normal", "**/Lora-VariableFont_wght.ttf", "lora-latin-var.woff2"),
                                 ("italic", "**/Lora-Italic-VariableFont_wght.ttf", "lora-italic-latin-var.woff2")]:
        path = find(src, pattern)
        cmap = set(TTFont(path, lazy=True).getBestCmap())
        chars = LATIN_SET & cmap
        job_id = f"lora-{style}"
        jobs.append(dict(id=job_id, src=path, slug=slug.replace(".woff2", "-{chunk}.woff2").replace("-{chunk}", ""), chunks=[("all", chars)], features=LATIN_FEATURES))
        meta[job_id] = dict(family="Lora", style=style, weight=None, chars={"all": chars}, file=slug)

    # GenRyuMin2 TC / PJP and Chiron
    families = [
        ("GenRyuMin2 TC", "genryumin2-tc", "GenRyuMin2TC-otf/GenRyuMin2TC-{w}.otf", WEIGHTS, tc_chunks, CJK_FEATURES),
        ("GenRyuMin2 PJP", "genryumin2-pjp", "GenRyuMin2PJP-otf/GenRyuMin2PJP-{w}.otf", WEIGHTS, jp_chunks, CJK_FEATURES),
        ("MaruBuri", "maruburi", "MaruBuriOTF/MaruBuri-{w}.otf", MARUBURI_WEIGHTS, ko_chunks, CJK_FEATURES),
        ("Chiron GoRound TC", "chiron-tc", "**/static/ChironGoRoundTC-{w}.ttf", CHIRON_WEIGHTS, chiron_chunks, CJK_FEATURES),
    ]
    for family, prefix, pattern, weights, chunker, features in families:
        for key, weight in weights.items():
            path = find(src, pattern.format(w=key))
            cmap = set(TTFont(path, lazy=True).getBestCmap())
            chunks = chunker(cmap, rank)
            job_id = f"{prefix}-{weight}"
            jobs.append(dict(id=job_id, src=path, slug=f"{prefix}-{weight}-{{chunk}}.woff2", chunks=chunks, features=features))
            meta[job_id] = dict(family=family, style="normal", weight=weight, chars=dict(chunks), prefix=prefix)

    started = time.time()
    sizes = {}
    with concurrent.futures.ProcessPoolExecutor(max_workers=args.jobs) as pool:
        for job_id, results in pool.map(build_job, jobs):
            sizes[job_id] = results
            print(f"[{time.time() - started:5.0f}s] {job_id}: " + ", ".join(f"{n} {s / 1024:.0f}KB" for n, s, _ in results), flush=True)

    # ---- CSS
    shared, zh, ja, ko = [], [], [], []
    header = "/* Generated by scripts/build-fonts.py. Do not edit by hand. */\n\n"
    for job_id, m in meta.items():
        if m["family"] == "Lora":
            shared.append(face("Lora", None, m["file"], m["chars"]["all"], style=m["style"], variable_range="400 700"))
            continue
        target = {"GenRyuMin2 TC": zh, "GenRyuMin2 PJP": ja, "MaruBuri": ko}.get(m["family"], shared)
        for name, size, file in sizes[job_id]:
            target.append(face(m["family"], m["weight"], file, m["chars"][name]))
    (OUT_CSS / "fonts.css").write_text(header + "\n".join(shared), encoding="utf8")
    (OUT_CSS / "fonts-zh.css").write_text(header + "\n".join(zh), encoding="utf8")
    (OUT_CSS / "fonts-ko.css").write_text(header + "\n".join(ko), encoding="utf8")
    (OUT_CSS / "fonts-ja.css").write_text(header + "\n".join(ja), encoding="utf8")

    total = sum(s for r in sizes.values() for _, s, _ in r)
    print(f"done in {time.time() - started:.0f}s, {total / 1048576:.1f} MB across {sum(len(r) for r in sizes.values())} files")


if __name__ == "__main__":
    main()
