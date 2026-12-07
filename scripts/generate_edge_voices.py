#!/usr/bin/env python3
"""
Generate & loudness-normalize all offline Cilukba voice clips across 20 games
(preserving the 14 existing ElevenLabs Eleven v3 Putri Maharani clips in Cilukba Hewan)
using Microsoft Edge Neural native voices (`id-ID-GadisNeural` and `en-US-AnaNeural`)
with emotion-matched pitch/rate prosody.
"""

import asyncio
import concurrent.futures
import subprocess
from pathlib import Path
from typing import Dict, List, Tuple
import edge_tts

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "public" / "voices"
SCRATCH_DIR = ROOT_DIR / ".cache_tts_edge"

# Style presets: (voice, pitch, rate)
STYLES: Dict[str, Tuple[str, str, str]] = {
    "cheerful": ("id-ID-GadisNeural", "+7Hz", "+4%"),
    "excited": ("id-ID-GadisNeural", "+11Hz", "+7%"),
    "playful": ("id-ID-GadisNeural", "+9Hz", "+6%"),
    "warm": ("id-ID-GadisNeural", "+2Hz", "-3%"),
    "calm": ("id-ID-GadisNeural", "-4Hz", "-8%"),
    "sad": ("id-ID-GadisNeural", "-12Hz", "-12%"),
    "frustrated": ("id-ID-GadisNeural", "+5Hz", "+8%"),
    "curious": ("id-ID-GadisNeural", "+6Hz", "+0%"),
    "clear": ("id-ID-GadisNeural", "+4Hz", "-2%"),
    "snappy": ("id-ID-GadisNeural", "+6Hz", "+8%"),
    "en_child": ("en-US-AnaNeural", "+3Hz", "-4%"),
}

# All 198 clips outside Cilukba's 14 existing Putri Maharani Eleven v3 clips
CLIPS: List[Tuple[str, str, str]] = [
    # Colors, Coloring Book & Balloon Catch (24)
    ("color-toddler-intro", "cheerful", "Ayo main warna!"),
    ("color-toddler-merah", "excited", "Merah!"),
    ("color-toddler-kuning", "excited", "Kuning!"),
    ("color-toddler-hijau", "cheerful", "Hijau!"),
    ("color-toddler-biru", "cheerful", "Biru!"),
    ("color-toddler-jingga", "cheerful", "Jingga!"),
    ("color-toddler-ungu", "playful", "Ungu!"),
    ("color-palette-pink", "cheerful", "Merah muda!"),
    ("color-palette-cokelat", "warm", "Cokelat!"),
    ("phrase-mix-jingga", "excited", "Merah dan kuning jadi jingga!"),
    ("phrase-mix-hijau", "excited", "Biru dan kuning jadi hijau!"),
    ("phrase-mix-ungu", "excited", "Merah dan biru jadi ungu!"),
    ("coloring-tab-book", "cheerful", "Pilih warna, lalu ketuk gambarnya ya!"),
    ("coloring-tab-music", "playful", "Geser jarimu di kanvas, dan dengar musiknya!"),
    ("balloon-intro", "cheerful", "Yuk tangkap balon warna-warninya!"),
    ("balloon-camera-on", "excited", "Kamera aktif! Gerakkan tanganmu ya!"),
    ("balloon-touch-mode", "cheerful", "Main sentuh balon dengan jarimu ya!"),
    ("phrase-balloon-merah", "excited", "Tangkap balon warna merah!"),
    ("phrase-balloon-kuning", "excited", "Tangkap balon warna kuning!"),
    ("phrase-balloon-hijau", "excited", "Tangkap balon warna hijau!"),
    ("phrase-balloon-biru", "excited", "Tangkap balon warna biru!"),
    ("color-toddler-done", "excited", "Hore! Kamu pintar sekali!"),
    ("shapes-done", "excited", "Yey! Selesai dengan hebat!"),
    ("trace-clear", "warm", "Yuk coba lagi pelan-pelan!"),

    # Numbers, Math & Music Notes (22)
    ("numbers-intro", "cheerful", "Yuk kita berhitung bersama!"),
    ("count-1", "clear", "Satu!"),
    ("count-2", "clear", "Dua!"),
    ("count-3", "clear", "Tiga!"),
    ("count-4", "clear", "Empat!"),
    ("count-5", "clear", "Lima!"),
    ("count-6", "clear", "Enam!"),
    ("count-7", "clear", "Tujuh!"),
    ("count-8", "clear", "Delapan!"),
    ("count-9", "clear", "Sembilan!"),
    ("count-10", "excited", "Sepuluh!"),
    ("numbers-done", "excited", "Hore! Kamu jago berhitung!"),
    ("phrase-math-pattern", "excited", "Betul sekali! Polanya tepat!"),
    ("sensory-xylo-tab", "cheerful", "Ketuk bilah nada warna-warninya!"),
    ("note-do", "snappy", "Doh!"),
    ("note-re", "snappy", "Re!"),
    ("note-mi", "snappy", "Mi!"),
    ("note-fa", "snappy", "Fah!"),
    ("note-sol", "snappy", "Sol!"),
    ("note-la", "snappy", "La!"),
    ("note-si", "snappy", "Si!"),
    ("note-do-high", "snappy", "Doh tinggi!"),

    # Alphabet A-Z (28)
    ("alphabet-intro", "cheerful", "Yuk kita mengenal huruf A sampai Z!"),
    ("letter-a", "cheerful", "A, apel!"),
    ("letter-b", "cheerful", "B, bebek!"),
    ("letter-c", "cheerful", "C, ceri!"),
    ("letter-d", "cheerful", "D, domba!"),
    ("letter-e", "cheerful", "E, elang!"),
    ("letter-f", "cheerful", "F, flamingo!"),
    ("letter-g", "cheerful", "G, gajah!"),
    ("letter-h", "playful", "H, harimau!"),
    ("letter-i", "cheerful", "I, ikan!"),
    ("letter-j", "cheerful", "J, jerapah!"),
    ("letter-k", "playful", "K, kucing!"),
    ("letter-l", "cheerful", "L, lebah!"),
    ("letter-m", "playful", "M, monyet!"),
    ("letter-n", "cheerful", "N, nanas!"),
    ("letter-o", "cheerful", "O, orangutan!"),
    ("letter-p", "excited", "P, paus!"),
    ("letter-q", "warm", "Q, qori!"),
    ("letter-r", "cheerful", "R, rusa!"),
    ("letter-s", "cheerful", "S, sapi!"),
    ("letter-t", "cheerful", "T, tomat!"),
    ("letter-u", "cheerful", "U, unta!"),
    ("letter-v", "cheerful", "V, vas!"),
    ("letter-w", "cheerful", "W, wortel!"),
    ("letter-x", "cheerful", "X, silofon!"),
    ("letter-y", "playful", "Y, yoyo!"),
    ("letter-z", "cheerful", "Z, zebra!"),
    ("alphabet-done", "excited", "Hore! Kamu sudah kenal huruf-hurufnya!"),

    # Shapes & Puzzle (17)
    ("shapes-intro", "cheerful", "Yuk cocokkan bentuk ke tempatnya!"),
    ("shapes-new-board", "cheerful", "Papan baru siap! Ayo cocokkan lagi!"),
    ("shape-ok-circle", "excited", "Lingkaran!"),
    ("shape-ok-square", "excited", "Persegi!"),
    ("shape-ok-triangle", "excited", "Segitiga!"),
    ("shape-ok-star", "excited", "Bintang!"),
    ("shape-ok-diamond", "excited", "Belah ketupat!"),
    ("shape-ok-heart", "excited", "Hati!"),
    ("shape-hint-circle", "warm", "Cari lubang lingkaran ya!"),
    ("shape-hint-square", "warm", "Cari lubang persegi ya!"),
    ("shape-hint-triangle", "warm", "Cari lubang segitiga ya!"),
    ("shape-hint-star", "warm", "Cari lubang bintang ya!"),
    ("shape-hint-diamond", "warm", "Cari lubang belah ketupat ya!"),
    ("shape-hint-heart", "warm", "Cari lubang hati ya!"),
    ("puzzle-intro", "cheerful", "Yuk pasang kepingan puzzle ini!"),
    ("puzzle-snap", "excited", "Klek! Pas banget!"),
    ("puzzle-new", "cheerful", "Gambar baru siap disusun!"),

    # Tracing & Gross Motor (19)
    ("trace-line", "warm", "Tarik garis lurus dari atas ke bawah ya!"),
    ("phrase-trace-wave", "playful", "Ikuti garis ombak pelan-pelan!"),
    ("trace-zigzag", "playful", "Ikuti garis zig-zag naik turun!"),
    ("trace-circle", "warm", "Putar jarimu melingkar bulat!"),
    ("trace-A", "cheerful", "Ayo tebalkan huruf A!"),
    ("trace-I", "cheerful", "Ayo tebalkan huruf I!"),
    ("trace-U", "cheerful", "Ayo tebalkan huruf U!"),
    ("trace-1", "cheerful", "Ayo tebalkan angka satu!"),
    ("trace-2", "cheerful", "Ayo tebalkan angka dua!"),
    ("trace-3", "cheerful", "Ayo tebalkan angka tiga!"),
    ("motor-bunny", "playful", "Lompat-lompat seperti kelinci! Hop, hop!"),
    ("motor-plane", "excited", "Bentangkan tanganmu seperti pesawat!"),
    ("motor-stomp", "playful", "Hentakkan kakimu seperti gajah!"),
    ("motor-reach", "excited", "Jinjit tinggi, petik bintang di langit!"),
    ("motor-freeze", "excited", "Patung musik! Menari, lalu diam ya!"),
    ("motor-freeze-now", "excited", "Stop! Diam jadi patung!"),
    ("motor-start-balance", "cheerful", "Berdiri tegap dan jaga seimbang ya!"),
    ("motor-start-dance", "excited", "Ayo menari gembira!"),
    ("motor-dance-again", "excited", "Ayo menari lagi!"),

    # Body, Emotions, Size & Good Habits (27)
    ("phrase-body-mata", "cheerful", "Mata! Untuk melihat dunia."),
    ("phrase-body-telinga", "cheerful", "Telinga! Untuk mendengar musik."),
    ("phrase-body-hidung", "warm", "Hidung! Untuk mencium bunga."),
    ("phrase-body-mulut", "cheerful", "Mulut! Untuk tersenyum dan bicara."),
    ("phrase-body-tangan", "warm", "Tangan! Untuk melambai dan memeluk."),
    ("phrase-body-kaki", "playful", "Kaki! Untuk berjalan dan melompat."),
    ("phrase-story-1", "excited", "Asyik! Dapat kado mainan baru! Bagaimana perasaannya?"),
    ("phrase-story-2", "sad", "Yah... balonnya terbang lepas ke langit. Bagaimana perasaannya?"),
    ("phrase-story-3", "warm", "Dipeluk hangat Ayah dan Bunda. Bagaimana perasaannya?"),
    ("phrase-story-4", "frustrated", "Aduh! Menara baloknya jatuh kena senggol! Bagaimana perasaannya?"),
    ("phrase-story-5", "excited", "Hore! Main ayunan bersama teman di taman! Bagaimana perasaannya?"),
    ("phrase-story-6", "sad", "Yah... es krim kesukaan jatuh ke lantai. Bagaimana perasaannya?"),
    ("phrase-emo-senang", "excited", "Betul, senang!"),
    ("phrase-emo-sedih", "warm", "Betul, sedih!"),
    ("phrase-emo-tenang", "calm", "Betul, tenang!"),
    ("phrase-emo-kesal", "warm", "Betul, kesal!"),
    ("phrase-size-ask-besar", "curious", "Mana yang lebih besar?"),
    ("phrase-size-ask-kecil", "curious", "Mana yang lebih kecil?"),
    ("phrase-size-order", "cheerful", "Urutkan dari kecil, sedang, lalu besar ya!"),
    ("phrase-size-besar", "excited", "Betul, itu yang besar!"),
    ("phrase-size-kecil", "excited", "Betul, itu yang kecil!"),
    ("phrase-size-hint-besar", "warm", "Yuk cari yang lebih besar!"),
    ("phrase-size-hint-kecil", "warm", "Yuk cari yang lebih kecil!"),
    ("phrase-habit-box", "playful", "Hop! Masuk kotak!"),
    ("phrase-habit-handwash", "excited", "Hore! Tangan bersih berkilau!"),
    ("phrase-habit-brush", "excited", "Hebat! Gigi putih bersih!"),
    ("phrase-habit-tidy", "cheerful", "Pintar! Semua mainan sudah rapi!"),

    # First Words ID + Extra Syllable Clue Words (28)
    ("phrase-fw-id-apel", "clear", "Apel!"),
    ("phrase-fw-id-pisang", "clear", "Pisang!"),
    ("phrase-fw-id-jeruk", "clear", "Jeruk!"),
    ("phrase-fw-id-semangka", "clear", "Semangka!"),
    ("phrase-fw-id-anggur", "clear", "Anggur!"),
    ("phrase-fw-id-stroberi", "clear", "Stroberi!"),
    ("phrase-fw-id-bola", "clear", "Bola!"),
    ("phrase-fw-id-buku", "clear", "Buku!"),
    ("phrase-fw-id-gelas", "clear", "Gelas!"),
    ("phrase-fw-id-sendok", "clear", "Sendok!"),
    ("phrase-fw-id-bantal", "clear", "Bantal!"),
    ("phrase-fw-id-sepatu", "clear", "Sepatu!"),
    ("phrase-fw-id-mobil", "clear", "Mobil!"),
    ("phrase-fw-id-sepeda", "clear", "Sepeda!"),
    ("phrase-fw-id-bus", "clear", "Bus!"),
    ("phrase-fw-id-kereta", "clear", "Kereta!"),
    ("phrase-fw-id-pesawat", "excited", "Pesawat!"),
    ("phrase-fw-id-kapal", "clear", "Kapal!"),
    ("phrase-syl-word-baju", "clear", "Baju!"),
    ("phrase-syl-word-sapi", "clear", "Sapi!"),
    ("phrase-syl-word-topi", "clear", "Topi!"),
    ("phrase-syl-word-kaki", "clear", "Kaki!"),
    ("phrase-syl-word-roti", "clear", "Roti!"),
    ("phrase-syl-word-mata", "clear", "Mata!"),
    ("phrase-syl-word-kuda", "clear", "Kuda!"),
    ("phrase-syl-word-susu", "clear", "Susu!"),
    ("phrase-syl-word-meja", "clear", "Meja!"),
    ("phrase-syl-word-jari", "clear", "Jari!"),

    # Syllable spelling & syllable parts (21) - exclamation/comma prevents letter-by-letter spelling!
    ("phrase-syl-ok-baju", "clear", "ba! ju! Baju!"),
    ("phrase-syl-ok-bola", "clear", "bo! la! Bola!"),
    ("phrase-syl-ok-buku", "clear", "bu! ku! Buku!"),
    ("phrase-syl-ok-sapi", "clear", "sa! pi! Sapi!"),
    ("phrase-syl-ok-topi", "clear", "to! pi! Topi!"),
    ("phrase-syl-ok-kaki", "clear", "ka! ki! Kaki!"),
    ("phrase-syl-ok-roti", "clear", "ro! ti! Roti!"),
    ("phrase-syl-ok-mata", "clear", "ma! ta! Mata!"),
    ("phrase-syl-ok-kuda", "clear", "ku! da! Kuda!"),
    ("phrase-syl-ok-susu", "clear", "su! su! Susu!"),
    ("phrase-syl-ok-meja", "clear", "me! ja! Meja!"),
    ("phrase-syl-ok-jari", "clear", "ja! ri! Jari!"),
    ("phrase-syl-part-ka", "snappy", "ka,"),
    ("phrase-syl-part-ti", "snappy", "ti,"),
    ("phrase-syl-part-ro", "snappy", "ro,"),
    ("phrase-syl-part-mi", "snappy", "mi,"),
    ("phrase-syl-part-lu", "snappy", "lu,"),
    ("phrase-syl-part-na", "snappy", "na,"),
    ("phrase-syl-part-po", "snappy", "po,"),
    ("phrase-syl-part-de", "snappy", "de,"),
    ("phrase-syl-part-ga", "snappy", "ga,"),

    # First Words EN (18 - child-friendly native US English voice AnaNeural)
    ("phrase-fw-en-apple", "en_child", "Apple!"),
    ("phrase-fw-en-banana", "en_child", "Banana!"),
    ("phrase-fw-en-orange", "en_child", "Orange!"),
    ("phrase-fw-en-watermelon", "en_child", "Watermelon!"),
    ("phrase-fw-en-grapes", "en_child", "Grapes!"),
    ("phrase-fw-en-strawberry", "en_child", "Strawberry!"),
    ("phrase-fw-en-ball", "en_child", "Ball!"),
    ("phrase-fw-en-book", "en_child", "Book!"),
    ("phrase-fw-en-cup", "en_child", "Cup!"),
    ("phrase-fw-en-spoon", "en_child", "Spoon!"),
    ("phrase-fw-en-pillow", "en_child", "Pillow!"),
    ("phrase-fw-en-shoes", "en_child", "Shoes!"),
    ("phrase-fw-en-car", "en_child", "Car!"),
    ("phrase-fw-en-bicycle", "en_child", "Bicycle!"),
    ("phrase-fw-en-bus", "en_child", "Bus!"),
    ("phrase-fw-en-train", "en_child", "Train!"),
    ("phrase-fw-en-airplane", "en_child", "Airplane!"),
    ("phrase-fw-en-boat", "en_child", "Boat!"),
]


def normalize_mp3(raw_path: Path, out_path: Path) -> None:
    af = (
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
        "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=11"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_path),
            "-af", af,
            "-ac", "1", "-ar", "44100", "-b:a", "96k",
            str(out_path),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )


async def synth_one(sem: asyncio.Semaphore, clip_id: str, style: str, text: str) -> Path:
    voice, pitch, rate = STYLES[style]
    raw_path = SCRATCH_DIR / f"{clip_id}.raw.mp3"
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, voice, pitch=pitch, rate=rate)
                await comm.save(str(raw_path))
                return raw_path
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(0.8 * (attempt + 1))
    return raw_path


async def main() -> None:
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(10)
    tasks = [synth_one(sem, cid, st, txt) for cid, st, txt in CLIPS]
    raw_paths = await asyncio.gather(*tasks)
    print(f"Synthesized {len(raw_paths)} raw Edge Neural clips. Normalizing via ffmpeg...")

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = [
            pool.submit(normalize_mp3, raw_p, OUT_DIR / f"{cid}.mp3")
            for (cid, _, _), raw_p in zip(CLIPS, raw_paths)
        ]
        for f in concurrent.futures.as_completed(futs):
            f.result()

    print(f"Done! Normalized {len(CLIPS)} clips into {OUT_DIR}.")


if __name__ == "__main__":
    asyncio.run(main())
