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
        ("note-do", "Doh!"),
        ("note-re", "Re!"),
        ("note-mi", "Mi!"),
        ("note-fa", "Fah!"),
        ("note-sol", "Sol!"),
        ("note-la", "La!"),
        ("note-si", "Si!"),
        ("note-do-high", "Doh tinggi!"),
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
        ("phrase-syl-ok-baju", "ba, ju, Baju!"),
        ("phrase-syl-ok-bola", "bo, la, Bola!"),
        ("phrase-syl-ok-buku", "bu, ku, Buku!"),
        ("phrase-syl-ok-sapi", "sa, pi, Sapi!"),
        ("phrase-syl-ok-topi", "to, pi, Topi!"),
        ("phrase-syl-ok-kaki", "ka, ki, Kaki!"),
        ("phrase-syl-ok-roti", "ro, ti, Roti!"),
        ("phrase-syl-ok-mata", "ma, ta, Mata!"),
        ("phrase-syl-ok-kuda", "ku, da, Kuda!"),
        ("phrase-syl-ok-susu", "su, su, Susu!"),
        ("phrase-syl-ok-meja", "me, ja, Meja!"),
        ("phrase-syl-ok-jari", "ja, ri, Jari!"),
        ("phrase-syl-part-ka", "ka,"),
        ("phrase-syl-part-ti", "ti,"),
        ("phrase-syl-part-ro", "ro,"),
        ("phrase-syl-part-mi", "mi,"),
        ("phrase-syl-part-lu", "lu,"),
        ("phrase-syl-part-na", "na,"),
        ("phrase-syl-part-po", "po,"),
        ("phrase-syl-part-de", "de,"),
        ("phrase-syl-part-ga", "ga,"),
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

PACKS["mega1_id"] = (
    PACKS["pack1_colors_balloon"]
    + PACKS["pack2_numbers_music"]
    + PACKS["pack3_alphabet"]
    + PACKS["pack4a_shapes_puzzle"]
)
PACKS["mega2_id"] = (
    PACKS["pack4b_trace_motor"]
    + PACKS["pack5_body_size_habits"]
    + PACKS["pack6a_words_id"]
    + PACKS["pack6b_syllables_id"]
)


def get_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    return float(out)


def detect_raw_chunks(path: Path, noise_db: int = -38, min_silence: float = 0.20) -> List[Tuple[float, float]]:
    """Return raw (start, end) speech intervals without padding."""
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

    chunks: List[Tuple[float, float]] = []
    cursor = 0.0
    for s_start, s_end in silences:
        if s_start - cursor > 0.08:
            chunks.append((cursor, s_start))
        cursor = s_end
    if total_dur - cursor > 0.08:
        chunks.append((cursor, total_dur))
    return chunks


def detect_speech_segments(path: Path, noise_db: int, min_silence: float) -> List[Tuple[float, float]]:
    total_dur = get_duration(path)
    raw = detect_raw_chunks(path, noise_db, min_silence)
    return [(max(0.0, s - 0.025), min(total_dur, e + 0.06)) for s, e in raw]


def align_segments_dp(path: Path, items: List[Tuple[str, str]]) -> List[Tuple[float, float]]:
    """Punctuation- & duration-constrained DP alignment of atomic speech chunks to script items."""
    total_dur = get_duration(path)
    chunks = detect_raw_chunks(path, noise_db=-38, min_silence=0.20)
    n = len(items)
    m = len(chunks)
    if m < n:
        # Try finer silence threshold if needed
        chunks = detect_raw_chunks(path, noise_db=-35, min_silence=0.14)
        m = len(chunks)
    if m < n:
        return []

    gaps = [chunks[j + 1][0] - chunks[j][1] for j in range(m - 1)]

    specs = []
    for _, raw_text in items:
        has_fx = bool(re.search(r"\[(laughs|giggles|sighs|gasp|whispers)\]", raw_text))
        clean = re.sub(r"\[[^\]]+\]", "", raw_text).strip()
        # Count internal punctuation pauses (exclude trailing punctuation)
        body = re.sub(r"[.!?,]+$", "", clean)
        internal_breaks = len(re.findall(r"[,!?.]+", body))
        words = clean.split()
        max_k = 1 + internal_breaks
        if len(clean) >= 24:
            max_k += 1
        if has_fx:
            max_k += 1
        if len(words) == 1 and internal_breaks == 0 and not has_fx:
            max_k = 1
        est_dur = 0.24 + 0.068 * len(clean) + 0.16 * internal_breaks + (0.28 if has_fx else 0.0)
        specs.append((max_k, est_dur))

    INF = 1e9
    dp = [[INF] * (m + 1) for _ in range(n + 1)]
    parent: List[List[int]] = [[-1] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0.0

    for i in range(n):
        max_k, est_dur = specs[i]
        for j in range(i, m):
            if dp[i][j] >= INF:
                continue
            for k in range(1, max_k + 1):
                nj = j + k
                if nj > m or (m - nj) < (n - i - 1):
                    continue
                seg_dur = chunks[nj - 1][1] - chunks[j][0]
                cost = abs(seg_dur - est_dur) * 1.8
                # Penalize merging across long pause gaps
                for g_idx in range(j, nj - 1):
                    g = gaps[g_idx]
                    if g >= 0.50:
                        cost += 7.0 + (g - 0.50) * 10.0
                    elif g >= 0.42:
                        cost += 2.0
                    else:
                        cost += g * 0.8
                # Score boundary after this item (between item i and item i+1)
                if nj < m:
                    bg = gaps[nj - 1]
                    if bg >= 0.48:
                        cost -= 1.8
                    elif bg >= 0.40:
                        cost -= 0.6
                    elif bg < 0.30:
                        cost += 4.5
                cand = dp[i][j] + cost
                if cand < dp[i + 1][nj]:
                    dp[i + 1][nj] = cand
                    parent[i + 1][nj] = j

    if dp[n][m] >= INF:
        return []

    spans: List[Tuple[int, int]] = []
    cur = m
    for i in range(n, 0, -1):
        prev = parent[i][cur]
        spans.append((prev, cur - 1))
        cur = prev
    spans.reverse()

    aligned: List[Tuple[float, float]] = []
    for a, b in spans:
        s = max(0.0, chunks[a][0] - 0.025)
        e = min(total_dur, chunks[b][1] + 0.055)
        aligned.append((s, e))
    print(f"DP aligned {m} chunk -> {n} segmen (cost={dp[n][m]:.2f})")
    return aligned


def auto_find_segments(path: Path, items: List[Tuple[str, str]]) -> List[Tuple[float, float]]:
    expected = len(items)
    # Try exact high-confidence long-pause match first (great for single-word packs like pack7)
    for db, dur in [(-38, 1.00), (-36, 0.90), (-40, 0.90), (-34, 0.90), (-38, 0.75), (-36, 0.70)]:
        segs = detect_speech_segments(path, db, dur)
        if len(segs) == expected:
            print(f"Matched tepat {expected} segmen (noise={db}dB, min_silence={dur}s)")
            return segs
    # Fall back to punctuation + duration-constrained DP aligner
    aligned = align_segments_dp(path, items)
    if len(aligned) == expected:
        return aligned
    return detect_speech_segments(path, -38, 0.55)


def export_segment(src: Path, start: float, end: float, dest: Path) -> float:
    dur_est = max(0.12, end - start)
    fade_out_start = max(0.02, dur_est - 0.025)
    af = f"afade=t=in:d=0.012,afade=t=out:st={fade_out_start:.3f}:d=0.025,loudnorm=I=-16:TP=-1.5:LRA=11"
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
            if name not in ("cilukba", "mega1_id", "mega2_id"):
                total_chars += len(text)
                total_clips += len(items)
            tag = "(DONE)" if name == "cilukba" else "      "
            print(f"  {tag} {name:24s}: {len(items):2d} segmen | {len(text):4d} karakter")
        print(f"\n  TOTAL PACK BARU: {total_clips} klip suara | {total_chars} karakter")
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
    segs = auto_find_segments(args.input, items)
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
