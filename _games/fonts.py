"""Build local WOFF2 subsets from the OFL fonts listed in README.md."""
import argparse
import string
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
BASE = string.ascii_letters + string.digits + string.punctuation + " °！…ー％･･･、。→←★☆　"


def chars(*patterns):
    return BASE + "".join(
        file.read_text(encoding="utf-8")
        for pattern in patterns
        for file in ROOT.glob(pattern)
    )


def write(source, dest, text, keep=False):
    output = ROOT / dest
    codes = {ord(c) for c in text if c.isprintable() or c == "　"}
    # Retain glyphs used in older games, even if they aren't in this week's copy.
    if keep and output.exists():
        with TTFont(output) as old:
            codes.update(old.getBestCmap())
    options = subset.Options()
    options.hinting = False
    task = subset.Subsetter(options)
    task.populate(unicodes=codes)
    with TTFont(source, recalcTimestamp=False) as font:
        task.subset(font)
        font.flavor = "woff2"
        font.save(output)
    print(dest, output.stat().st_size, "bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Directory containing the four TTFs")
    fonts = parser.parse_args().source
    games = chars("games/shorts/*.js", "_games/*-covers.js", "_games/lobby.mjs", "_games/retired-lobby.mjs", "_games/catalog.mjs", "_games/showcase.js")
    common = chars(
        "_games/build.mjs", "_games/shorts-page.mjs", "_games/catalog.mjs",
        "_games/print.mjs", "games/*.js", "games/premiere/*.js", "games/yoidama/*.js"
    )
    write(fonts / "dela.ttf", "games/shorts/dela.woff2", games + "遊び方あそぶ自己ベスト")
    write(fonts / "dela.ttf", "games/shiokaze/dela.woff2",
          chars("games/shiokaze/*.js", "games/shiokaze/index.html"))
    write(fonts / "yuji.ttf", "games/shorts/yuji.woff2", chars("games/shorts/ojigi*.js"))
    write(fonts / "yusei.ttf", "games/shorts/yusei.woff2",
          chars("games/shorts/neko*.js", "games/shorts/nigaoe*.js", "_games/shorts-covers.js"))
    write(fonts / "noto.ttf", "games/art/jp.woff2", games + common, keep=True)
    write(fonts / "noto.ttf", "assets/studio.woff2", chars("index.html", "script.js"), keep=True)


if __name__ == "__main__":
    main()
