#!/usr/bin/env python3
"""
Auto-split free-tier ElevenLabs Web App MP3 exports (using native Indonesian voices
like Putri Maharani / Honeypie / Velora) into individual normalized Cilukba voice clips
covering ALL 21 games (~5,500 chars total — 100% fits inside 1 FREE 10,000-char quota!).

Usage:
  1. Print copy-paste text for any pack:
       python3 scripts/split_elevenlabs_batch.py --list
       python3 scripts/split_elevenlabs_batch.py --print cilukba

  2. Generate & download MP3 from https://elevenlabs.io/app/speech-synthesis/text-to-speech
     (Voice: Putri Maharani or Honeypie, Model: Eleven Multilingual v2).

  3. Split downloaded MP3 automatically into public/voices/*.mp3:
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

# Format: pack_name -> list of (primary_clip_id, spoken_text, alias_clip_ids)
PACKS: Dict[str, List[Tuple[str, str, List[str]]]] = {
    "cilukba": [
        ("phrase-peek-ciluk", "[whispers] Ciluuuk...", []),
        ("animal-cat", "[excited][laughs] Baaa! Wah, ini kucing!", []),
        ("animal-duck", "[excited][giggles] Baaa! Ini bebek lucu!", []),
        ("animal-cow", "[excited] Baaa! Wah, ada sapi!", []),
        ("animal-frog", "[playful][giggles] Baaa! Ini katak melompat!", []),
        ("animal-elephant", "[gasp][excited] Baaa! Wah, gajah besar!", []),
        ("animal-bird", "[cheerfully] Baaa! Ini burung kecil!", []),
        ("phrase-peek-ba-bunny", "[giggles] Baaa! Ini kelinci imut!", ["phrase-peek-bunny"]),
        ("phrase-peek-ba-lion", "[gasp][playful] Baaa! Waaah, ini singa!", ["phrase-peek-lion"]),
        ("phrase-peek-ba-sheep", "[warmly] Baaa! Ini domba lembut!", ["phrase-peek-sheep"]),
        ("phrase-peek-ba-chick", "[excited][giggles] Baaa! Ini anak ayam!", ["phrase-peek-chick"]),
        ("phrase-peek-giggle", "[giggles] Hihi, geli ya!", []),
        ("phrase-peek-decoy", "[curiously] Loh, kosong! Cari lagi yuk!", []),
        ("phrase-peek-guess-ok", "[excited][laughs] Horeee! Betul sekali, kamu pintar!", []),
    ],
    "colors_numbers": [
        ("color-toddler-intro", "Ayo main warna!", ["coloring-intro"]),
        ("color-toddler-merah", "Merah!", ["color-palette-merah"]),
        ("color-toddler-kuning", "Kuning!", ["color-palette-kuning"]),
        ("color-toddler-hijau", "Hijau!", ["color-palette-hijau"]),
        ("color-toddler-biru", "Biru!", ["color-palette-biru"]),
        ("color-toddler-jingga", "Jingga!", ["color-palette-jingga"]),
        ("color-toddler-ungu", "Ungu!", ["color-palette-ungu"]),
        ("color-palette-pink", "Merah muda!", []),
        ("color-palette-cokelat", "Cokelat!", []),
        ("phrase-mix-jingga", "Merah ditambah kuning jadi jingga!", []),
        ("phrase-mix-hijau", "Biru ditambah kuning jadi hijau!", []),
        ("phrase-mix-ungu", "Merah ditambah biru jadi ungu!", []),
        ("color-toddler-done", "Hore! Pintar sekali!", ["coloring-done", "shapes-done", "puzzle-done", "balloon-done", "trace-done", "motor-done"]),
        ("numbers-intro", "Yuk kita berhitung satu sampai sepuluh!", []),
        ("count-1", "Satu!", ["number-1", "phrase-math-1"]),
        ("count-2", "Dua!", ["number-2", "phrase-math-2"]),
        ("count-3", "Tiga!", ["number-3", "phrase-math-3"]),
        ("count-4", "Empat!", ["number-4", "phrase-math-4"]),
        ("count-5", "Lima!", ["number-5", "phrase-math-5"]),
        ("count-6", "Enam!", ["number-6", "phrase-math-6"]),
        ("count-7", "Tujuh!", ["number-7", "phrase-math-7"]),
        ("count-8", "Delapan!", ["number-8", "phrase-math-8"]),
        ("count-9", "Sembilan!", ["number-9", "phrase-math-9"]),
        ("count-10", "Sepuluh!", ["number-10", "phrase-math-10"]),
        ("numbers-done", "Hore! Kamu sudah pintar berhitung!", []),
    ],
    "alphabet": [
        ("alphabet-intro", "Yuk kita mengenal huruf A sampai Z!", []),
        ("letter-a", "A, apel!", []),
        ("letter-b", "B, bebek!", []),
        ("letter-c", "C, ceri!", []),
        ("letter-d", "D, domba!", []),
        ("letter-e", "E, elang!", []),
        ("letter-f", "F, flamingo!", []),
        ("letter-g", "G, gajah!", []),
        ("letter-h", "H, harimau!", []),
        ("letter-i", "I, ikan!", []),
        ("letter-j", "J, jerapah!", []),
        ("letter-k", "K, kucing!", []),
        ("letter-l", "L, lebah!", []),
        ("letter-m", "M, monyet!", []),
        ("letter-n", "N, nanas!", []),
        ("letter-o", "O, orangutan!", []),
        ("letter-p", "P, paus!", []),
        ("letter-q", "Q, qori!", []),
        ("letter-r", "R, rusa!", []),
        ("letter-s", "S, sapi!", []),
        ("letter-t", "T, tomat!", []),
        ("letter-u", "U, unta!", []),
        ("letter-v", "V, vas!", []),
        ("letter-w", "W, wortel!", []),
        ("letter-x", "X, xilofon!", []),
        ("letter-y", "Y, yoyo!", []),
        ("letter-z", "Z, zebra!", []),
        ("alphabet-done", "Hore! Kamu sudah mengenal semua huruf!", []),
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
        ("phrase-fw-id-bus", "Bus!", ["phrase-fw-en-bus"]),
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
    "games_all": [
        # Shape Sorter
        ("shapes-intro", "Yuk cocokkan bentuk ke tempatnya!", ["shapes-new-board"]),
        ("shape-ok-circle", "Lingkaran!", ["shape-hint-circle"]),
        ("shape-ok-square", "Kotak persegi!", ["shape-hint-square"]),
        ("shape-ok-triangle", "Segitiga!", ["shape-hint-triangle"]),
        ("shape-ok-star", "Bintang!", ["shape-hint-star"]),
        ("shape-ok-diamond", "Belah ketupat!", ["shape-hint-diamond"]),
        ("shape-ok-heart", "Bentuk hati!", ["shape-hint-heart"]),
        # Puzzle, Coloring, Balloon & Math
        ("puzzle-intro", "Yuk pasang kepingan puzzle ini!", ["puzzle-new"]),
        ("puzzle-snap", "Pas banget! Pintar!", []),
        ("coloring-tab-book", "Pilih warna, lalu ketuk gambarnya ya!", []),
        ("coloring-tab-music", "Gerakkan jarimu dan dengar musiknya!", ["sensory-xylo-tab"]),
        ("balloon-intro", "Yuk sentuh balon warna-warninya!", ["balloon-touch-mode", "balloon-camera-on"]),
        ("phrase-balloon-merah", "Tangkap balon warna merah!", []),
        ("phrase-balloon-kuning", "Tangkap balon warna kuning!", []),
        ("phrase-balloon-hijau", "Tangkap balon warna hijau!", []),
        ("phrase-balloon-biru", "Tangkap balon warna biru!", []),
        ("phrase-math-pattern", "Pola tepat! Hebat!", []),
        # Tracing
        ("trace-line", "Tarik garis lurus dari atas ke bawah ya!", ["trace-I", "trace-1"]),
        ("trace-zigzag", "Ikuti garis zig-zag naik turun!", []),
        ("trace-circle", "Putar jarimu melingkar bulat!", ["trace-A", "trace-U", "trace-2", "trace-3"]),
        ("trace-clear", "Yuk coba lagi!", []),
        # Gross Motor
        ("motor-bunny", "Lompat-lompat seperti kelinci! Hop, hop!", []),
        ("motor-plane", "Bentangkan tanganmu seperti pesawat!", []),
        ("motor-stomp", "Hentakkan kakimu seperti gajah!", []),
        ("motor-reach", "Jinjit dan raih bintang di langit!", []),
        ("motor-freeze", "Patung musik! Diam jangan bergerak ya!", ["motor-freeze-now"]),
        ("motor-start-balance", "Berdiri tegap dan seimbangkan badanmu!", []),
        ("motor-start-dance", "Ayo kita menari gembira!", ["motor-dance-again"]),
        # Syllable Builder (12 words)
        ("phrase-syl-ok-baju", "Ba, ju. Baju!", ["phrase-syl-hint-baju"]),
        ("phrase-syl-ok-bola", "Bo, la. Bola!", ["phrase-syl-hint-bola"]),
        ("phrase-syl-ok-buku", "Bu, ku. Buku!", ["phrase-syl-hint-buku"]),
        ("phrase-syl-ok-sapi", "Sa, pi. Sapi!", ["phrase-syl-hint-sapi"]),
        ("phrase-syl-ok-topi", "To, pi. Topi!", ["phrase-syl-hint-topi"]),
        ("phrase-syl-ok-kaki", "Ka, ki. Kaki!", ["phrase-syl-hint-kaki"]),
        ("phrase-syl-ok-roti", "Ro, ti. Roti!", ["phrase-syl-hint-roti"]),
        ("phrase-syl-ok-mata", "Ma, ta. Mata!", ["phrase-syl-hint-mata"]),
        ("phrase-syl-ok-kuda", "Ku, da. Kuda!", ["phrase-syl-hint-kuda"]),
        ("phrase-syl-ok-susu", "Su, su. Susu!", ["phrase-syl-hint-susu"]),
        ("phrase-syl-ok-meja", "Me, ja. Meja!", ["phrase-syl-hint-meja"]),
        ("phrase-syl-ok-jari", "Ja, ri. Jari!", ["phrase-syl-hint-jari"]),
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

    silences: List[Tuple[float, float]] = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else total_dur
        silences.append((s, e))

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
    candidates = [
        (-38, 0.85), (-35, 0.85), (-42, 0.85),
        (-38, 0.65), (-34, 0.65), (-42, 0.65),
        (-38, 0.50), (-34, 0.50), (-42, 0.50),
        (-36, 0.40), (-32, 0.45), (-45, 0.55),
        (-38, 1.05), (-32, 0.75), (-30, 0.60),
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
    parser.add_argument("--list", action="store_true", help="Show summary & character count for all packs")
    parser.add_argument("--print", dest="print_pack", choices=list(PACKS.keys()), help="Print copy-paste script for ElevenLabs Web")
    parser.add_argument("--pack", choices=list(PACKS.keys()), help="Pack name matching the downloaded MP3")
    parser.add_argument("--input", type=Path, help="Path to downloaded ElevenLabs MP3")
    args = parser.parse_args()

    if args.list:
        total_chars = 0
        total_clips = 0
        for name, items in PACKS.items():
            text = ' <break time="1.5s" />\n'.join(t for _, t, _ in items)
            alias_count = sum(len(a) for _, _, a in items)
            total_chars += len(text)
            total_clips += len(items) + alias_count
            print(f"  - {name:15s}: {len(items):2d} segmen (+{alias_count:2d} alias) | {len(text):4d} karakter")
        print(f"  TOTAL SEMUA PACK: {total_clips} klip suara | {total_chars} karakter (muat dalam kuota GRATIS 10.000 karakter!)")
        return 0

    if args.print_pack:
        items = PACKS[args.print_pack]
        text = "\n[long pause]\n".join(t for _, t, _ in items)
        print(f"=== Pack '{args.print_pack}' — Eleven v3 Expressive ({len(items)} segmen, {len(text)} karakter) ===\n")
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

    print(f"\nSukses memotong & menormalkan {len(items)} segmen Native Indonesia ke {OUT_DIR}!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
