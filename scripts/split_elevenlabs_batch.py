#!/usr/bin/env python3
"""
Auto-split ElevenLabs Eleven v3 Web App MP3 exports (Putri Maharani ID + Native EN)
into individual normalized Cilukba voice clips covering ALL 21 games (~7,050 chars total,
100% fits inside the remaining ~9,300 free character quota!).

Usage:
  1. Inspect all packs & exact character counts:
       python3 scripts/split_elevenlabs_batch.py --list
  2. Print copy-paste text for a pack (uses Eleven v3 [long pause] separators):
       python3 scripts/split_elevenlabs_batch.py --print pack1_colors_balloon
  3. Auto-split & normalize downloaded MP3 into public/voices/*.mp3:
       python3 scripts/split_elevenlabs_batch.py --pack pack1_colors_balloon --input ~/Downloads/ElevenLabs_*.mp3
"""

import argparse
import re
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "public" / "voices"

# Format: pack_name -> list of (clip_id, spoken_text)
PACKS: Dict[str, List[Tuple[str, str]]] = {
    "cilukba": [
        ("phrase-peek-ciluk", "[whispers] Ciluuuk..."),
        ("animal-cat", "[excited][laughs] Baaa! Wah, ini kucing!"),
        ("animal-duck", "[excited][giggles] Baaa! Ini bebek lucu!"),
        ("animal-cow", "[excited] Baaa! Wah, ada sapi!"),
        ("animal-frog", "[playful][giggles] Baaa! Ini katak melompat!"),
        ("animal-elephant", "[gasp][excited] Baaa! Wah, gajah besar!"),
        ("animal-bird", "[cheerfully] Baaa! Ini burung kecil!"),
        ("phrase-peek-ba-bunny", "[giggles] Baaa! Ini kelinci imut!"),
        ("phrase-peek-ba-lion", "[gasp][playful] Baaa! Waaah, ini singa!"),
        ("phrase-peek-ba-sheep", "[warmly] Baaa! Ini domba lembut!"),
        ("phrase-peek-ba-chick", "[excited][giggles] Baaa! Ini anak ayam!"),
        ("phrase-peek-giggle", "[giggles] Hihi, geli ya!"),
        ("phrase-peek-decoy", "[playful] Hihi, bukan di sini! Cari lagi yuk!"),
        ("phrase-peek-guess-ok", "[excited][laughs] Horeee! Betul sekali, kamu pintar!"),
    ],
    "pack1_colors_balloon": [
        ("color-toddler-intro", "[cheerfully] Ayo main warna!"),
        ("color-toddler-merah", "Merah!"),
        ("color-toddler-kuning", "Kuning!"),
        ("color-toddler-hijau", "Hijau!"),
        ("color-toddler-biru", "Biru!"),
        ("color-toddler-jingga", "Jingga!"),
        ("color-toddler-ungu", "Ungu!"),
        ("color-palette-pink", "Merah muda!"),
        ("color-palette-cokelat", "Cokelat!"),
        ("phrase-mix-jingga", "[excited] Merah dan kuning jadi jingga!"),
        ("phrase-mix-hijau", "[excited] Biru dan kuning jadi hijau!"),
        ("phrase-mix-ungu", "[excited] Merah dan biru jadi ungu!"),
        ("coloring-tab-book", "[cheerfully] Pilih warna, lalu ketuk gambarnya ya!"),
        ("coloring-tab-music", "[playful] Geser jarimu di kanvas, dengar musiknya!"),
        ("balloon-intro", "[cheerfully] Yuk tangkap balon warna-warninya!"),
        ("balloon-camera-on", "[excited] Kamera aktif! Gerakkan tanganmu ya!"),
        ("balloon-touch-mode", "[cheerfully] Main sentuh balon dengan jarimu ya!"),
        ("phrase-balloon-merah", "[excited] Tangkap balon warna merah!"),
        ("phrase-balloon-kuning", "[excited] Tangkap balon warna kuning!"),
        ("phrase-balloon-hijau", "[excited] Tangkap balon warna hijau!"),
        ("phrase-balloon-biru", "[excited] Tangkap balon warna biru!"),
        ("color-toddler-done", "[excited][laughs] Horeee! Kamu pintar sekali!"),
        ("shapes-done", "[excited] Yeaaay! Selesai dengan hebat!"),
        ("trace-clear", "[warmly] Yuk coba lagi pelan-pelan!"),
    ],
    "pack2_numbers_music": [
        ("numbers-intro", "[cheerfully] Yuk kita berhitung bersama!"),
        ("count-1", "Satu!"),
        ("count-2", "Dua!"),
        ("count-3", "Tiga!"),
        ("count-4", "Empat!"),
        ("count-5", "Lima!"),
        ("count-6", "Enam!"),
        ("count-7", "Tujuh!"),
        ("count-8", "Delapan!"),
        ("count-9", "Sembilan!"),
        ("count-10", "[excited] Sepuluh!"),
        ("numbers-done", "[excited][laughs] Horeee! Kamu jago berhitung!"),
        ("phrase-math-pattern", "[excited] Betul sekali! Polanya tepat!"),
        ("sensory-xylo-tab", "[cheerfully] Ketuk bilah nada warna-warninya!"),
        ("note-do", "Do!"),
        ("note-re", "Re!"),
        ("note-mi", "Mi!"),
        ("note-fa", "Fa!"),
        ("note-sol", "Sol!"),
        ("note-la", "La!"),
        ("note-si", "Si!"),
        ("note-do-high", "Do tinggi!"),
        ("phrase-peek-decoy", "[playful] Hihi, bukan di sini! Cari lagi yuk!"),
    ],
    "pack3_alphabet": [
        ("alphabet-intro", "[cheerfully] Yuk kita mengenal huruf A sampai Z!"),
        ("letter-a", "A, apel!"),
        ("letter-b", "B, bebek!"),
        ("letter-c", "C, ceri!"),
        ("letter-d", "D, domba!"),
        ("letter-e", "E, elang!"),
        ("letter-f", "F, flamingo!"),
        ("letter-g", "G, gajah!"),
        ("letter-h", "H, harimau!"),
        ("letter-i", "I, ikan!"),
        ("letter-j", "J, jerapah!"),
        ("letter-k", "K, kucing!"),
        ("letter-l", "L, lebah!"),
        ("letter-m", "M, monyet!"),
        ("letter-n", "N, nanas!"),
        ("letter-o", "O, orangutan!"),
        ("letter-p", "P, paus!"),
        ("letter-q", "Q, qori!"),
        ("letter-r", "R, rusa!"),
        ("letter-s", "S, sapi!"),
        ("letter-t", "T, tomat!"),
        ("letter-u", "U, unta!"),
        ("letter-v", "V, vas!"),
        ("letter-w", "W, wortel!"),
        ("letter-x", "X, xilofon!"),
        ("letter-y", "Y, yoyo!"),
        ("letter-z", "Z, zebra!"),
        ("alphabet-done", "[excited][laughs] Horeee! Kamu sudah kenal huruf-hurufnya!"),
    ],
    "pack4a_shapes_puzzle": [
        ("shapes-intro", "[cheerfully] Yuk cocokkan bentuk ke tempatnya!"),
        ("shapes-new-board", "[cheerfully] Papan baru siap! Ayo cocokkan lagi!"),
        ("shape-ok-circle", "[excited] Lingkaran!"),
        ("shape-ok-square", "[excited] Persegi!"),
        ("shape-ok-triangle", "[excited] Segitiga!"),
        ("shape-ok-star", "[excited] Bintang!"),
        ("shape-ok-diamond", "[excited] Belah ketupat!"),
        ("shape-ok-heart", "[excited] Hati!"),
        ("shape-hint-circle", "[warmly] Cari lubang lingkaran ya!"),
        ("shape-hint-square", "[warmly] Cari lubang persegi ya!"),
        ("shape-hint-triangle", "[warmly] Cari lubang segitiga ya!"),
        ("shape-hint-star", "[warmly] Cari lubang bintang ya!"),
        ("shape-hint-diamond", "[warmly] Cari lubang belah ketupat ya!"),
        ("shape-hint-heart", "[warmly] Cari lubang hati ya!"),
        ("puzzle-intro", "[cheerfully] Yuk pasang kepingan puzzle ini!"),
        ("puzzle-snap", "[excited] Klek! Pas banget!"),
        ("puzzle-new", "[cheerfully] Gambar baru siap disusun!"),
    ],
    "pack4b_trace_motor": [
        ("trace-line", "[warmly] Tarik garis lurus dari atas ke bawah ya!"),
        ("phrase-trace-wave", "[playful] Ikuti garis ombak pelan-pelan!"),
        ("trace-zigzag", "[playful] Ikuti garis zig-zag naik turun!"),
        ("trace-circle", "[warmly] Putar jarimu melingkar bulat!"),
        ("trace-A", "Ayo tebalkan huruf A!"),
        ("trace-I", "Ayo tebalkan huruf I!"),
        ("trace-U", "Ayo tebalkan huruf U!"),
        ("trace-1", "Ayo tebalkan angka satu!"),
        ("trace-2", "Ayo tebalkan angka dua!"),
        ("trace-3", "Ayo tebalkan angka tiga!"),
        ("motor-bunny", "[playful] Lompat-lompat seperti kelinci! Hop, hop!"),
        ("motor-plane", "[excited] Bentangkan tanganmu seperti pesawat!"),
        ("motor-stomp", "[playful] Hentakkan kakimu seperti gajah!"),
        ("motor-reach", "[excited] Jinjit tinggi, petik bintang di langit!"),
        ("motor-freeze", "[excited] Patung musik! Menari, lalu diam ya!"),
        ("motor-freeze-now", "[gasp][excited] Stop! Diam jadi patung!"),
        ("motor-start-balance", "[cheerfully] Berdiri tegap dan jaga seimbang ya!"),
        ("motor-start-dance", "[excited] Ayo menari gembira!"),
        ("motor-dance-again", "[excited] Ayo menari lagi!"),
    ],
    "pack5_body_size_habits": [
        ("phrase-body-mata", "[cheerfully] Mata! Untuk melihat dunia."),
        ("phrase-body-telinga", "[cheerfully] Telinga! Untuk mendengar musik."),
        ("phrase-body-hidung", "[warmly] Hidung! Untuk mencium bunga."),
        ("phrase-body-mulut", "[cheerfully] Mulut! Untuk tersenyum dan bicara."),
        ("phrase-body-tangan", "[warmly] Tangan! Untuk melambai dan memeluk."),
        ("phrase-body-kaki", "[playful] Kaki! Untuk berjalan dan melompat."),
        ("phrase-story-1", "[excited] Dapat kado mainan baru! Bagaimana perasaannya?"),
        ("phrase-story-2", "[sad][sighs] Yah, balonnya terbang lepas ke langit... Bagaimana perasaannya?"),
        ("phrase-story-3", "[warmly] Dipeluk hangat Ayah dan Bunda. Bagaimana perasaannya?"),
        ("phrase-story-4", "[frustrated] Aduh, menara baloknya jatuh kena senggol! Bagaimana perasaannya?"),
        ("phrase-story-5", "[excited][giggles] Asyik, main ayunan di taman! Bagaimana perasaannya?"),
        ("phrase-story-6", "[sad] Yah, es krim kesukaannya jatuh ke lantai... Bagaimana perasaannya?"),
        ("phrase-emo-senang", "[excited] Betul, senang!"),
        ("phrase-emo-sedih", "[warmly] Betul, sedih!"),
        ("phrase-emo-tenang", "[calmly] Betul, tenang!"),
        ("phrase-emo-kesal", "[warmly] Betul, kesal!"),
        ("phrase-size-ask-besar", "[curiously] Mana yang lebih besar?"),
        ("phrase-size-ask-kecil", "[curiously] Mana yang lebih kecil?"),
        ("phrase-size-order", "[cheerfully] Urutkan dari kecil, sedang, lalu besar ya!"),
        ("phrase-size-besar", "[excited] Betul, itu yang besar!"),
        ("phrase-size-kecil", "[excited] Betul, itu yang kecil!"),
        ("phrase-size-hint-besar", "[warmly] Yuk cari yang lebih besar!"),
        ("phrase-size-hint-kecil", "[warmly] Yuk cari yang lebih kecil!"),
        ("phrase-habit-box", "[playful] Hop! Masuk kotak!"),
        ("phrase-habit-handwash", "[excited][laughs] Horeee! Tangan bersih berkilau!"),
        ("phrase-habit-brush", "[excited] Hebat! Gigi putih dan sehat!"),
        ("phrase-habit-tidy", "[cheerfully] Pintar! Semua mainan sudah rapi!"),
    ],
    "pack6a_words_id": [
        ("phrase-fw-id-apel", "Apel!"),
        ("phrase-fw-id-pisang", "Pisang!"),
        ("phrase-fw-id-jeruk", "Jeruk!"),
        ("phrase-fw-id-semangka", "Semangka!"),
        ("phrase-fw-id-anggur", "Anggur!"),
        ("phrase-fw-id-stroberi", "Stroberi!"),
        ("phrase-fw-id-bola", "Bola!"),
        ("phrase-fw-id-buku", "Buku!"),
        ("phrase-fw-id-gelas", "Gelas!"),
        ("phrase-fw-id-sendok", "Sendok!"),
        ("phrase-fw-id-bantal", "Bantal!"),
        ("phrase-fw-id-sepatu", "Sepatu!"),
        ("phrase-fw-id-mobil", "Mobil!"),
        ("phrase-fw-id-sepeda", "Sepeda!"),
        ("phrase-fw-id-bus", "Bus!"),
        ("phrase-fw-id-kereta", "Kereta!"),
        ("phrase-fw-id-pesawat", "Pesawat!"),
        ("phrase-fw-id-kapal", "Kapal!"),
        ("phrase-syl-word-baju", "Baju!"),
        ("phrase-syl-word-sapi", "Sapi!"),
        ("phrase-syl-word-topi", "Topi!"),
        ("phrase-syl-word-kaki", "Kaki!"),
        ("phrase-syl-word-roti", "Roti!"),
        ("phrase-syl-word-mata", "Mata!"),
        ("phrase-syl-word-kuda", "Kuda!"),
        ("phrase-syl-word-susu", "Susu!"),
        ("phrase-syl-word-meja", "Meja!"),
        ("phrase-syl-word-jari", "Jari!"),
    ],
    "pack6b_syllables_id": [
        ("phrase-syl-ok-baju", "Ba, ju. Baju!"),
        ("phrase-syl-ok-bola", "Bo, la. Bola!"),
        ("phrase-syl-ok-buku", "Bu, ku. Buku!"),
        ("phrase-syl-ok-sapi", "Sa, pi. Sapi!"),
        ("phrase-syl-ok-topi", "To, pi. Topi!"),
        ("phrase-syl-ok-kaki", "Ka, ki. Kaki!"),
        ("phrase-syl-ok-roti", "Ro, ti. Roti!"),
        ("phrase-syl-ok-mata", "Ma, ta. Mata!"),
        ("phrase-syl-ok-kuda", "Ku, da. Kuda!"),
        ("phrase-syl-ok-susu", "Su, su. Susu!"),
        ("phrase-syl-ok-meja", "Me, ja. Meja!"),
        ("phrase-syl-ok-jari", "Ja, ri. Jari!"),
        ("phrase-syl-part-ka", "Ka."),
        ("phrase-syl-part-ti", "Ti."),
        ("phrase-syl-part-ro", "Ro."),
        ("phrase-syl-part-mi", "Mi."),
        ("phrase-syl-part-lu", "Lu."),
        ("phrase-syl-part-na", "Na."),
        ("phrase-syl-part-po", "Po."),
        ("phrase-syl-part-de", "De."),
        ("phrase-syl-part-ga", "Ga."),
    ],
    "pack7_words_en": [
        ("phrase-fw-en-apple", "Apple!"),
        ("phrase-fw-en-banana", "Banana!"),
        ("phrase-fw-en-orange", "Orange!"),
        ("phrase-fw-en-watermelon", "Watermelon!"),
        ("phrase-fw-en-grapes", "Grapes!"),
        ("phrase-fw-en-strawberry", "Strawberry!"),
        ("phrase-fw-en-ball", "Ball!"),
        ("phrase-fw-en-book", "Book!"),
        ("phrase-fw-en-cup", "Cup!"),
        ("phrase-fw-en-spoon", "Spoon!"),
        ("phrase-fw-en-pillow", "Pillow!"),
        ("phrase-fw-en-shoes", "Shoes!"),
        ("phrase-fw-en-car", "Car!"),
        ("phrase-fw-en-bicycle", "Bicycle!"),
        ("phrase-fw-en-bus", "Bus!"),
        ("phrase-fw-en-train", "Train!"),
        ("phrase-fw-en-airplane", "Airplane!"),
        ("phrase-fw-en-boat", "Boat!"),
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
        if s_start - cursor > 0.10:
            speech.append((max(0.0, cursor - 0.03), min(total_dur, s_start + 0.08)))
        cursor = s_end
    if total_dur - cursor > 0.10:
        speech.append((max(0.0, cursor - 0.03), total_dur))
    return speech


def auto_find_segments(path: Path, expected: int) -> List[Tuple[float, float]]:
    candidates = [
        (-38, 1.00), (-36, 0.90), (-40, 0.90), (-34, 0.90),
        (-38, 0.75), (-35, 0.75), (-42, 0.75), (-32, 0.75),
        (-38, 0.60), (-34, 0.60), (-42, 0.60), (-30, 0.60),
        (-38, 0.48), (-34, 0.48), (-30, 0.48), (-42, 0.48),
        (-36, 1.20), (-32, 1.10), (-40, 1.20), (-28, 0.55),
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
    parser = argparse.ArgumentParser(description="Split ElevenLabs Eleven v3 batch MP3 into Cilukba voice clips")
    parser.add_argument("--list", action="store_true", help="Show summary & character count for all packs")
    parser.add_argument("--print", dest="print_pack", choices=list(PACKS.keys()), help="Print copy-paste script for ElevenLabs Web")
    parser.add_argument("--pack", choices=list(PACKS.keys()), help="Pack name matching the downloaded MP3")
    parser.add_argument("--input", type=Path, help="Path to downloaded ElevenLabs MP3")
    args = parser.parse_args()

    if args.list:
        total_chars = 0
        total_clips = 0
        for name, items in PACKS.items():
            text = "\n[long pause]\n".join(t for _, t in items)
            if name != "cilukba":
                total_chars += len(text)
                total_clips += len(items)
            tag = "(DONE)" if name == "cilukba" else "      "
            print(f"  {tag} {name:24s}: {len(items):2d} segmen | {len(text):4d} karakter")
        print(f"\n  TOTAL PACK BARU: {total_clips} klip suara | {total_chars} karakter (muat dalam sisa kuota ~9.300 karakter!)")
        return 0

    if args.print_pack:
        items = PACKS[args.print_pack]
        text = "\n[long pause]\n".join(t for _, t in items)
        print(f"=== Pack '{args.print_pack}' ({len(items)} segmen, {len(text)} karakter) ===\n")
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
            f"PERINGATAN: Ditemukan {len(segs)} segmen, tetapi pack '{args.pack}' mengharapkan {len(items)}.",
            file=sys.stderr,
        )
        for i, (s, e) in enumerate(segs, 1):
            print(f"  Segmen {i}: {s:.2f}s -> {e:.2f}s ({e - s:.2f}s)", file=sys.stderr)
        return 2

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for (clip_id, text), (start, end) in zip(items, segs):
        out_path = OUT_DIR / f"{clip_id}.mp3"
        dur = export_segment(args.input, start, end, out_path)
        print(f"  ✓ {clip_id}.mp3 ({dur:.2f}s) <- {text}")

    print(f"\nSukses memotong & menormalkan {len(items)} segmen ke {OUT_DIR}!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
