"""Turn JMdict_e.gz into src/data/words.json, the words Kanagram accepts.

Usage: python3 scripts/build_words.py [path/to/JMdict_e.gz]

Output: { reading: { "easy": bool, "entries": [{ "kanji": str|null, "meaning": str }] } }
"easy" marks words from JMdict's basic vocabulary list (ichi1). Puzzles are
built around those; every other word here is still accepted as an answer.
"""
import gzip
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIN_LEN, MAX_LEN = 2, 7

# The tags JMdict itself uses to define a "common" word.
COMMON = {"news1", "ichi1", "spec1", "spec2", "gai1"}
HIRAGANA = re.compile(r"[ぁ-ゖー]+")

SKIP_READING = {"ik", "ok", "rk", "sk"}
SKIP_KANJI = {"iK", "oK", "rK", "sK", "io"}
SKIP_SENSE = {"X", "vulg", "derog", "sens", "arch", "obs"}
# Not standalone words.
SKIP_POS = {"prt", "suf", "pref", "ctr", "aux", "aux-v", "aux-adj", "n-suf", "n-pref", "unc"}


def load(path):
    """Yield entries, with entities such as &uk; reduced to their short codes."""
    xml = gzip.open(path, "rt", encoding="utf-8").read()
    xml = re.sub(r'<!ENTITY (\S+) "[^"]*">', r'<!ENTITY \1 "\1">', xml)
    yield from ET.fromstring(xml).iter("entry")


def texts(node, tag):
    return [n.text for n in node.findall(tag)]


def usable_senses(entry):
    pos = []
    for sense in entry.findall("sense"):
        pos = texts(sense, "pos") or pos  # JMdict carries pos over from the previous sense
        if SKIP_SENSE & set(texts(sense, "misc")) or set(pos) <= SKIP_POS:
            continue
        yield sense


def pick_kanji(entry, reading, sense):
    if "uk" in texts(sense, "misc") or reading.find("re_nokanji") is not None:
        return None
    allowed = texts(reading, "re_restr") or texts(sense, "stagk")
    for k in entry.findall("k_ele"):
        keb = k.findtext("keb")
        if SKIP_KANJI & set(texts(k, "ke_inf")) or (allowed and keb not in allowed):
            continue
        return keb
    return None


def build(entries):
    words = {}
    for entry in entries:
        senses = list(usable_senses(entry))
        for reading in entry.findall("r_ele"):
            kana = reading.findtext("reb")
            pri = set(texts(reading, "re_pri"))
            if (
                not HIRAGANA.fullmatch(kana)
                or not MIN_LEN <= len(kana) <= MAX_LEN
                or not pri & COMMON
                or SKIP_READING & set(texts(reading, "re_inf"))
            ):
                continue
            sense = next(
                (s for s in senses if not texts(s, "stagr") or kana in texts(s, "stagr")),
                None,
            )
            if sense is None:
                continue
            easy = "ichi1" in pri
            word = words.setdefault(kana, {"easy": False, "entries": []})
            word["easy"] |= easy
            item = {
                "kanji": pick_kanji(entry, reading, sense),
                "meaning": "; ".join(texts(sense, "gloss")[:3]),
            }
            # Basic vocabulary first among words that sound the same.
            word["entries"].append((not easy, item))
    for word in words.values():
        word["entries"].sort(key=lambda pair: pair[0])
        word["entries"] = [item for _, item in word["entries"]][:4]
    return dict(sorted(words.items()))


if __name__ == "__main__":
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data/raw/JMdict_e.gz"
    if not source.exists():
        sys.exit(f"{source} not found. See the README for the download command.")
    words = build(load(source))
    out = ROOT / "src/data/words.json"
    out.write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(words)} words ({sum(w['easy'] for w in words.values())} easy) -> {out.relative_to(ROOT)}")
