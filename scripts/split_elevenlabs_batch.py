#!/usr/bin/env python3
"""
Auto-split a single free-tier ElevenLabs Web App MP3 export (using native Indonesian voices
like Putri Maharani / Honeypie / Velora) into individual normalized Cilukba voice clips!

Usage:
  1. Print copy-paste text for ElevenLabs Web App:
       python3 scripts/split_elevenlabs_batch.py --print cilukba

  2. Generate & download 1 MP3 from https://elevenlabs.io/app/speech-synthesis/text-to-speech
     (select Indonesian Female voice: Putri Maharani or Honeypie, model: Eleven Multilingual v2).

  3. Split that downloaded MP3 automatically into public/voices/*.mp3:
       python3 scripts/split_elevenlabs_batch.py --pack cilukba --input ~/Downloads/ElevenLabs_*.mp3
"""

import argparse
import re
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "public" / "voices"

# Each pack maps ordered segments to (output_clip_id, spoken_text, extra_alias_ids)
PACKS: Dict[str, List[Tuple[str, str, List[str]]]] = {
    "cilukba": [
        ("phrase-peek-ciluk", "Ciluuuk...", []),
        ("animal-cat", "Baaa! Ini kucing!", []),
        ("animal-duck", "Baaa! Ini bebek!", []),
        ("animal-cow", "Baaa! Ini sapi!", []),
        ("animal-frog", "Baaa! Ini katak!", []),
        ("animal-elephant", "Baaa! Ini gajah!", []),
        ("animal-bird", "Baaa! Ini burung!", []),
        ("phrase-peek-ba-bunny", "Baaa! Ini kelinci!", ["phrase-peek-bunny"]),
        ("phrase-peek-ba-lion", "Baaa! Ini singa!", ["phrase-peek-lion"]),
        ("phrase-peek-ba-sheep", "Baaa! Ini domba!", ["phrase-peek-sheep"]),
        ("phrase-peek-ba-chick", "Baaa! Ini anak ayam!", ["phrase-peek-chick"]),
    ],
    "colors_numbers": [
        ("color-toddler-intro", "Ayo main warna!", []),
        ("color-toddler-merah", "Merah!", ["color-palette-merah"]),
        ("color-toddler-kuning", "Kuning!", ["color-palette-kuning"]),
        ("color-toddler-hijau", "Hijau!", ["color-palette-hijau"]),
        ("color-toddler-biru", "Biru!", ["color-palette-biru"]),
        ("color-toddler-jingga", "Jingga!", ["color-palette-jingga"]),
        ("color-toddler-ungu", "Ungu!", ["color-palette-ungu"]),
        ("color-toddler-pink", "Merah muda!", ["color-palette-pink"]),
        ("color-palette-cokelat", "Cokelat!", []),
        ("color-toddler-done", "Hore! Pintar sekali!", ["coloring-done", "shapes-done", "puzzle-done"]),
        ("count-1", "Satu!", ["number-1"]),
        ("count-2", "Dua!", ["number-2"]),
        ("count-3", "Tiga!", ["number-3"]),
        ("count-4", "Empat!", ["number-4"]),
        ("count-5", "Lima!", ["number-5"]),
        ("count-6", "Enam!", ["number-6"]),
        ("count-7", "Tujuh!", ["number-7"]),
        ("count-8", "Delapan!", ["number-8"]),
        ("count-9", "Sembilan!", ["number-9"]),
        ("count-10", "Sepuluh!", ["number-10"]),
    ],
    "words_body": [
        ("phrase-fw-id-apel", "Apel!", []),
        ("phrase-fw-id-pisang", "Pisang!", []),
        ("phrase-fw-id-jeruk", "Jeruk!", []),
        ("phrase-fw-id-semangka", "Semangka!", []),
        ("phrase-fw-id-anggur", "Anggur!", []),
        ("phrase-fw-id-stroberi", "Stroberi!", []),
        ("phrase-fw-id-bola", "Bola!", []),
        ("phrase-fw-id-buku", "Buku!", []),
        ("phrase-fw-id-gelas", "Gelas!", []),
        ("phrase-fw-id-sendok", "Sendok!", []),
        ("phrase-fw-id-bantal", "Bantal!", []),
        ("phrase-fw-id-sepatu", "Sepatu!", []),
        ("phrase-fw-id-mobil", "Mobil!", []),
        ("phrase-fw-id-sepeda", "Sepeda!", []),
        ("phrase-fw-id-bus", "Bus!", []),
        ("phrase-fw-id-kereta", "Kereta!", []),
        ("phrase-fw-id-pesawat", "Pesawat!", []),
        ("phrase-fw-id-kapal", "Kapal!", []),
        ("phrase-body-mata", "Mata! Untuk melihat dunia.", []),
        ("phrase-body-telinga", "Telinga! Untuk mendengar musik.", []),
        ("phrase-body-hidung", "Hidung! Untuk mencium bunga.", []),
        ("phrase-body-mulut", "Mulut! Untuk tersenyum dan bicara.", []),
        ("phrase-body-tangan", "Tangan! Untuk melambai dan memeluk.", []),
        ("phrase-body-kaki", "Kaki! Untuk berjalan dan melompat.", []),
        ("phrase-emo-senang", "Betul, senang!", []),
        ("phrase-emo-sedih", "Betul, sedih!", []),
        ("phrase-emo-tenang", "Betul, tenang!", []),
        ("phrase-emo-kesal", "Betul, kesal!", []),
        ("phrase-size-besar", "Betul, besar!", []),
        ("phrase-size-kecil", "Betul, kecil!", []),
        ("phrase-habit-box", "Masuk kotak!", []),
        ("phrase-habit-handwash", "Hore! Tangan bersih berkilau!", []),
        ("phrase-habit-brush", "Hebat! Gigi putih bersih!", []),
        ("phrase-habit-tidy", "Pintar! Semua mainan sudah rapi!", []),
    ],
}


def get_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    return float(out)


def detect_speech_segments(path: Path, noise_db: int, min_silence: float) -> List[Tuple[float, float]]:
    total_dur = get_duration(path)
    proc = subprocess.run(
        [
            "ffmpeg", "-i", str(path),
            "-af", f"silencedetect=noise={noise_db}dB:d={min_silence}",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    stderr = proc.stderr
    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", stderr)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", stderr)]

    # Pair silence intervals cleanly
    silences: List[Tuple[float, float]] = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else total_dur
        silences.append((s, e))

    # Invert silences into speech regions
    speech: List[Tuple[float, float]] = []
    cursor = 0.0
    for s_start, s_end in silences:
        if s_start - cursor > 0.12:
            speech.append((max(0.0, cursor - 0.04), min(total_dur, s_start + 0.08)))
        cursor = s_end
    if total_dur - cursor > 0.12:
        speech.append((max(0.0, cursor - 0.04), total_dur))
    return speech


def auto_find_segments(path: Path, expected: int) -> List[Tuple[float, float]]:
    # Try progressively tuned silence parameters until exact match with expected segment count
    candidates = [
        (-38, 0.85),
        (-35, 0.85),
        (-42, 0.85),
        (-38, 0.65),
        (-34, 0.65),
        (-42, 0.65),
        (-38, 1.05),
        (-32, 0.75),
        (-45, 0.75),
        (-36, 0.50),
    ]
    best: List[Tuple[float, float]] = []
    for db, dur in candidates:
        segs = detect_speech_segments(path, db, dur)
        if len(segs) == expected:
            print(f"Matched tepat {expected} segmen (noise={db}dB, min_silence={dur}s)")
            return segs
        if not best or abs(len(segs) - expected) < abs(len(best) - expected):
            best = segs
    return best


def export_segment(src: Path, start: float, end: float, dest: Path) -> float:
    af = "loudnorm=I=-16:TP=-1.5:LRA=11"
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-ss", f"{start:.3f}",
            "-to", f"{end:.3f}",
            "-i", str(src),
            "-af", af,
            "-ac", "1", "-ar", "44100", "-b:a", "96k",
            str(dest),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )
    return get_duration(dest)


def main() -> int:
    parser = argparse.ArgumentParser(description="Split ElevenLabs batch MP3 into Cilukba voice clips")
    parser.add_argument("--print", dest="print_pack", choices=list(PACKS.keys()), help="Print copy-paste script for ElevenLabs Web")
    parser.add_argument("--pack", choices=list(PACKS.keys()), help="Pack name matching the downloaded MP3")
    parser.add_argument("--input", type=Path, help="Path to downloaded ElevenLabs MP3")
    args = parser.parse_args()

    if args.print_pack:
        items = PACKS[args.print_pack]
        text = ' <break time="1.5s" />\n'.join(t for _, t, _ in items)
        print(f"=== Pack '{args.print_pack}' ({len(items)} klip, {len(text)} karakter) ===\n")
        print(text)
        return 0

    if not args.pack or not args.input:
        parser.print_help()
        return 1

    if not args.input.exists():
        print(f"ERROR: File tidak ditemukan: {args.input}", file=sys.stderr)
        return 1

    items = PACKS[args.pack]
    segs = auto_find_segments(args.input, len(items))
    if len(segs) != len(items):
        print(
            f"PERINGATAN: Ditemukan {len(segs)} segmen, tetapi pack '{args.pack}' mengharapkan {len(items)}.\n"
            "Pastikan setiap baris di ElevenLabs memakai jeda <break time=\"1.5s\" />.",
            file=sys.stderr,
        )
        for i, (s, e) in enumerate(segs, 1):
            print(f"  Segmen {i}: {s:.2f}s -> {e:.2f}s ({e - s:.2f}s)", file=sys.stderr)
        return 2

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for (clip_id, text, aliases), (start, end) in zip(items, segs):
        out_path = OUT_DIR / f"{clip_id}.mp3"
        dur = export_segment(args.input, start, end, out_path)
        print(f"  ✓ {clip_id}.mp3 ({dur:.2f}s) <- {text}")
        for alias in aliases:
            alias_path = OUT_DIR / f"{alias}.mp3"
            alias_path.write_bytes(out_path.read_bytes())
            print(f"    ↳ alias {alias}.mp3")

    print(f"\nSukses memotong & menormalkan {len(items)} klip Native Indonesia ke {OUT_DIR}!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
