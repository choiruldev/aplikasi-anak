#!/usr/bin/env python3
"""
Generate warm, expressive, human-like Indonesian (& bilingual EN) voice clips
for Cilukba using Google Gemini 2.5 Flash TTS (gemini-2.5-flash-preview-tts).

Zero third-party Python dependencies (uses stdlib + ffmpeg).
Reads GEMINI_API_KEY from environment or `.env.local` (never committed to git).

Examples:
  # Preview count without calling API
  python3 scripts/generate_gemini_voices.py --dry-run

  # Generate Cilukba Hewan first (15 clips, ~1.5 min on free tier)
  python3 scripts/generate_gemini_voices.py --group peekaboo

  # Generate all 111 phrases that previously used robotic browser speechSynthesis
  python3 scripts/generate_gemini_voices.py --group phrases

  # Upgrade ALL 259 clips (resumable if interrupted or hitting daily free quota)
  python3 scripts/generate_gemini_voices.py --group all

  # Faster run if you have a paid Gemini API tier
  python3 scripts/generate_gemini_voices.py --group all --delay 0.8
"""

import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from typing import Dict, List, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "public" / "voices"
STATE_FILE = ROOT_DIR / "scripts" / ".gemini_voice_state.json"

DEFAULT_MODEL = "gemini-2.5-flash-preview-tts"
DEFAULT_VOICE = "Sulafat"  # Warm, smooth female voice — ideal for Indonesian Bunda/Kakak

STYLE_PROMPTS = {
    "peekaboo": (
        "Ucapkan kalimat berikut dengan suara ibu muda Indonesia yang sangat hangat, ceria, "
        "tersenyum, dan penuh ekspresi saat bermain cilukba dengan bayi/balita. "
        "Intonasi benar-benar alami seperti manusia sungguhan, lembut, tidak kaku, tidak seperti robot:\n"
    ),
    "warm_id": (
        "Ucapkan kalimat berikut dengan suara ibu/kakak perempuan Indonesia yang sangat hangat, "
        "ramah, lembut, artikulasi jelas, dan ceria seperti mendongeng untuk balita. "
        "Intonasi alami manusia Indonesia sehari-hari, tidak kaku dan tidak berlebihan:\n"
    ),
    "word_id": (
        "Ucapkan kata atau frasa Bahasa Indonesia ini dengan suara ibu perempuan Indonesia yang "
        "hangat, jelas, ramah, dan ceria saat mengajari balita berbicara:\n"
    ),
    "word_en": (
        "Say this English word warmly, clearly, and cheerfully in a natural gentle motherly voice "
        "teaching a toddler:\n"
    ),
    "note": (
        "Ucapkan nada solmisasi ini dengan suara perempuan hangat, ceria, singkat, dan musikal "
        "seperti guru musik anak:\n"
    ),
}

# Tuple format: (clip_id, group, style_key, spoken_text)
ALL_CLIPS: List[Tuple[str, str, str, str]] = [
    # =========================================================================
    # GROUP: peekaboo (Cilukba Hewan — priority!)
    # =========================================================================
    ("phrase-peek-ciluk", "peekaboo", "peekaboo", "Ciluuuk..."),
    ("animal-cat", "peekaboo", "peekaboo", "Cilukbaa! Meooong, meong! Ini kucing yang lucu!"),
    ("animal-cow", "peekaboo", "peekaboo", "Cilukbaa! Mooo... Ini sapi!"),
    ("animal-duck", "peekaboo", "peekaboo", "Cilukbaa! Kwek, kwek, kwek! Ini bebek!"),
    ("animal-elephant", "peekaboo", "peekaboo", "Cilukbaa! Tuuut... Ini gajah besar!"),
    ("animal-frog", "peekaboo", "peekaboo", "Cilukbaa! Krok, krok! Ini katak hijau!"),
    ("animal-bird", "peekaboo", "peekaboo", "Cilukbaa! Cuit, cuit, cuit! Ini burung kecil!"),
    ("phrase-peek-ba-bunny", "peekaboo", "peekaboo", "Cilukbaa! Cit, cit! Ini kelinci!"),
    ("phrase-peek-bunny", "peekaboo", "peekaboo", "Cit, cit! Ini kelinci!"),
    ("phrase-peek-ba-lion", "peekaboo", "peekaboo", "Cilukbaa! Roaaar! Ini singa!"),
    ("phrase-peek-lion", "peekaboo", "peekaboo", "Roaaar! Ini singa!"),
    ("phrase-peek-ba-sheep", "peekaboo", "peekaboo", "Cilukbaa! Mbeeek! Ini domba!"),
    ("phrase-peek-sheep", "peekaboo", "peekaboo", "Mbeeek! Ini domba!"),
    ("phrase-peek-ba-chick", "peekaboo", "peekaboo", "Cilukbaa! Piyik, piyik! Ini anak ayam!"),
    ("phrase-peek-chick", "peekaboo", "peekaboo", "Piyik, piyik! Ini anak ayam!"),

    # =========================================================================
    # GROUP: phrases (All remaining clips that used robotic browser TTS!)
    # =========================================================================
    # FirstWords ID (18)
    ("phrase-fw-id-apel", "phrases", "word_id", "Apel!"),
    ("phrase-fw-id-pisang", "phrases", "word_id", "Pisang!"),
    ("phrase-fw-id-jeruk", "phrases", "word_id", "Jeruk!"),
    ("phrase-fw-id-semangka", "phrases", "word_id", "Semangka!"),
    ("phrase-fw-id-anggur", "phrases", "word_id", "Anggur!"),
    ("phrase-fw-id-stroberi", "phrases", "word_id", "Stroberi!"),
    ("phrase-fw-id-bola", "phrases", "word_id", "Bola!"),
    ("phrase-fw-id-buku", "phrases", "word_id", "Buku!"),
    ("phrase-fw-id-gelas", "phrases", "word_id", "Gelas!"),
    ("phrase-fw-id-sendok", "phrases", "word_id", "Sendok!"),
    ("phrase-fw-id-bantal", "phrases", "word_id", "Bantal!"),
    ("phrase-fw-id-sepatu", "phrases", "word_id", "Sepatu!"),
    ("phrase-fw-id-mobil", "phrases", "word_id", "Mobil!"),
    ("phrase-fw-id-sepeda", "phrases", "word_id", "Sepeda!"),
    ("phrase-fw-id-bus", "phrases", "word_id", "Bus!"),
    ("phrase-fw-id-kereta", "phrases", "word_id", "Kereta!"),
    ("phrase-fw-id-pesawat", "phrases", "word_id", "Pesawat!"),
    ("phrase-fw-id-kapal", "phrases", "word_id", "Kapal!"),

    # FirstWords EN (18)
    ("phrase-fw-en-apple", "phrases", "word_en", "Apple!"),
    ("phrase-fw-en-banana", "phrases", "word_en", "Banana!"),
    ("phrase-fw-en-orange", "phrases", "word_en", "Orange!"),
    ("phrase-fw-en-watermelon", "phrases", "word_en", "Watermelon!"),
    ("phrase-fw-en-grapes", "phrases", "word_en", "Grapes!"),
    ("phrase-fw-en-strawberry", "phrases", "word_en", "Strawberry!"),
    ("phrase-fw-en-ball", "phrases", "word_en", "Ball!"),
    ("phrase-fw-en-book", "phrases", "word_en", "Book!"),
    ("phrase-fw-en-cup", "phrases", "word_en", "Cup!"),
    ("phrase-fw-en-spoon", "phrases", "word_en", "Spoon!"),
    ("phrase-fw-en-pillow", "phrases", "word_en", "Pillow!"),
    ("phrase-fw-en-shoes", "phrases", "word_en", "Shoes!"),
    ("phrase-fw-en-car", "phrases", "word_en", "Car!"),
    ("phrase-fw-en-bicycle", "phrases", "word_en", "Bicycle!"),
    ("phrase-fw-en-bus", "phrases", "word_en", "Bus!"),
    ("phrase-fw-en-train", "phrases", "word_en", "Train!"),
    ("phrase-fw-en-airplane", "phrases", "word_en", "Airplane!"),
    ("phrase-fw-en-boat", "phrases", "word_en", "Boat!"),

    # BodyEmotions (10)
    ("phrase-body-mata", "phrases", "warm_id", "Mata! Untuk melihat dunia."),
    ("phrase-body-telinga", "phrases", "warm_id", "Telinga! Untuk mendengar musik."),
    ("phrase-body-hidung", "phrases", "warm_id", "Hidung! Untuk mencium bunga."),
    ("phrase-body-mulut", "phrases", "warm_id", "Mulut! Untuk tersenyum dan bicara."),
    ("phrase-body-tangan", "phrases", "warm_id", "Tangan! Untuk melambai dan memeluk."),
    ("phrase-body-kaki", "phrases", "warm_id", "Kaki! Untuk berjalan dan melompat."),
    ("phrase-emo-senang", "phrases", "warm_id", "Betul, senang!"),
    ("phrase-emo-sedih", "phrases", "warm_id", "Betul, sedih!"),
    ("phrase-emo-tenang", "phrases", "warm_id", "Betul, tenang!"),
    ("phrase-emo-kesal", "phrases", "warm_id", "Betul, kesal!"),

    # SizeSorter (2)
    ("phrase-size-besar", "phrases", "warm_id", "Betul, besar!"),
    ("phrase-size-kecil", "phrases", "warm_id", "Betul, kecil!"),

    # GoodHabits (4)
    ("phrase-habit-box", "phrases", "warm_id", "Masuk kotak!"),
    ("phrase-habit-handwash", "phrases", "warm_id", "Hore! Tangan bersih berkilau!"),
    ("phrase-habit-brush", "phrases", "warm_id", "Hebat! Gigi putih bersih!"),
    ("phrase-habit-tidy", "phrases", "warm_id", "Pintar! Semua mainan sudah rapi!"),

    # SyllableBuilder (31)
    ("phrase-syl-ok-baju", "phrases", "warm_id", "Ba... ju... Baju!"),
    ("phrase-syl-ok-bola", "phrases", "warm_id", "Bo... la... Bola!"),
    ("phrase-syl-ok-buku", "phrases", "warm_id", "Bu... ku... Buku!"),
    ("phrase-syl-ok-sapi", "phrases", "warm_id", "Sa... pi... Sapi!"),
    ("phrase-syl-ok-topi", "phrases", "warm_id", "To... pi... Topi!"),
    ("phrase-syl-ok-kaki", "phrases", "warm_id", "Ka... ki... Kaki!"),
    ("phrase-syl-ok-roti", "phrases", "warm_id", "Ro... ti... Roti!"),
    ("phrase-syl-ok-mata", "phrases", "warm_id", "Ma... ta... Mata!"),
    ("phrase-syl-ok-kuda", "phrases", "warm_id", "Ku... da... Kuda!"),
    ("phrase-syl-ok-susu", "phrases", "warm_id", "Su... su... Susu!"),
    ("phrase-syl-ok-meja", "phrases", "warm_id", "Me... ja... Meja!"),
    ("phrase-syl-ok-jari", "phrases", "warm_id", "Ja... ri... Jari!"),
    ("phrase-syl-hint-baju", "phrases", "warm_id", "Baju. Ba dan ju."),
    ("phrase-syl-hint-bola", "phrases", "warm_id", "Bola. Bo dan la."),
    ("phrase-syl-hint-buku", "phrases", "warm_id", "Buku. Bu dan ku."),
    ("phrase-syl-hint-sapi", "phrases", "warm_id", "Sapi. Sa dan pi."),
    ("phrase-syl-hint-topi", "phrases", "warm_id", "Topi. To dan pi."),
    ("phrase-syl-hint-kaki", "phrases", "warm_id", "Kaki. Ka dan ki."),
    ("phrase-syl-hint-roti", "phrases", "warm_id", "Roti. Ro dan ti."),
    ("phrase-syl-hint-mata", "phrases", "warm_id", "Mata. Ma dan ta."),
    ("phrase-syl-hint-kuda", "phrases", "warm_id", "Kuda. Ku dan da."),
    ("phrase-syl-hint-susu", "phrases", "warm_id", "Susu. Su dan su."),
    ("phrase-syl-hint-meja", "phrases", "warm_id", "Meja. Me dan ja."),
    ("phrase-syl-hint-jari", "phrases", "warm_id", "Jari. Ja dan ri."),
    ("phrase-syl-part-ka", "phrases", "word_id", "Ka"),
    ("phrase-syl-part-ti", "phrases", "word_id", "Ti"),
    ("phrase-syl-part-ro", "phrases", "word_id", "Ro"),
    ("phrase-syl-part-mi", "phrases", "word_id", "Mi"),
    ("phrase-syl-part-lu", "phrases", "word_id", "Lu"),
    ("phrase-syl-part-na", "phrases", "word_id", "Na"),
    ("phrase-syl-part-po", "phrases", "word_id", "Po"),

    # MathPatterns (11)
    ("phrase-math-pattern", "phrases", "warm_id", "Pola tepat! Hebat!"),
    ("phrase-math-1", "phrases", "warm_id", "Betul, satu!"),
    ("phrase-math-2", "phrases", "warm_id", "Betul, dua!"),
    ("phrase-math-3", "phrases", "warm_id", "Betul, tiga!"),
    ("phrase-math-4", "phrases", "warm_id", "Betul, empat!"),
    ("phrase-math-5", "phrases", "warm_id", "Betul, lima!"),
    ("phrase-math-6", "phrases", "warm_id", "Betul, enam!"),
    ("phrase-math-7", "phrases", "warm_id", "Betul, tujuh!"),
    ("phrase-math-8", "phrases", "warm_id", "Betul, delapan!"),
    ("phrase-math-9", "phrases", "warm_id", "Betul, sembilan!"),
    ("phrase-math-10", "phrases", "warm_id", "Betul, sepuluh!"),

    # ColorGarden Mix (3)
    ("phrase-mix-jingga", "phrases", "warm_id", "Merah ditambah kuning jadi jingga!"),
    ("phrase-mix-hijau", "phrases", "warm_id", "Biru ditambah kuning jadi hijau!"),
    ("phrase-mix-ungu", "phrases", "warm_id", "Merah ditambah biru jadi ungu!"),

    # BalloonCatch Target (4)
    ("phrase-balloon-merah", "phrases", "warm_id", "Tangkap balon warna merah!"),
    ("phrase-balloon-kuning", "phrases", "warm_id", "Tangkap balon warna kuning!"),
    ("phrase-balloon-hijau", "phrases", "warm_id", "Tangkap balon warna hijau!"),
    ("phrase-balloon-biru", "phrases", "warm_id", "Tangkap balon warna biru!"),

    # =========================================================================
    # GROUP: core (Upgrade all existing Edge TTS MP3 clips to Gemini Human TTS!)
    # =========================================================================
    # Toddler Colors
    ("color-toddler-intro", "core", "warm_id", "Ayo main warna!"),
    ("color-toddler-merah", "core", "word_id", "Merah!"),
    ("color-toddler-kuning", "core", "word_id", "Kuning!"),
    ("color-toddler-hijau", "core", "word_id", "Hijau!"),
    ("color-toddler-biru", "core", "word_id", "Biru!"),
    ("color-toddler-jingga", "core", "word_id", "Jingga!"),
    ("color-toddler-ungu", "core", "word_id", "Ungu!"),
    ("color-toddler-pink", "core", "word_id", "Pink!"),
    ("color-toddler-done", "core", "warm_id", "Horeee! Pintar sekali!"),

    # Alphabet (A - Z)
    ("alphabet-intro", "core", "warm_id", "Halo sayang! Yuk, kita mengenal huruf A sampai Z! Sentuh huruf yang kamu suka ya!"),
    ("alphabet-done", "core", "warm_id", "Horeee! Keren banget! Kamu sudah pintar mengenal huruf A sampai Z! Tos dulu!"),
    ("letter-a", "core", "warm_id", "A, apel! Segarnya buah apel merah manis!"),
    ("letter-b", "core", "warm_id", "B, bebek! Kwek kwek, lucunya bebek berenang!"),
    ("letter-c", "core", "warm_id", "C, ceri! Buah ceri merah mungil yang manis!"),
    ("letter-d", "core", "warm_id", "D, domba! Mbeeek... domba berbulu putih lembut!"),
    ("letter-e", "core", "warm_id", "E, elang! Burung elang terbang tinggi di langit!"),
    ("letter-f", "core", "warm_id", "F, flamingo! Cantiknya burung flamingo merah muda!"),
    ("letter-g", "core", "warm_id", "G, gajah! Tuuut... gajah besar berbelalai panjang!"),
    ("letter-h", "core", "warm_id", "H, harimau! Raaawr! Gagahnya harimau loreng!"),
    ("letter-i", "core", "warm_id", "I, ikan! Ikan lincah berenang di air!"),
    ("letter-j", "core", "warm_id", "J, jerapah! Wah, tingginya leher jerapah!"),
    ("letter-k", "core", "warm_id", "K, kucing! Meooong... lucunya si kucing!"),
    ("letter-l", "core", "warm_id", "L, lebah! Bzzz... lebah rajin membuat madu!"),
    ("letter-m", "core", "warm_id", "M, monyet! Monyet lincah suka makan pisang!"),
    ("letter-n", "core", "warm_id", "N, nanas! Segar dan harumnya buah nanas kuning!"),
    ("letter-o", "core", "warm_id", "O, orangutan! Hebat, orangutan pintar berayun di pohon!"),
    ("letter-p", "core", "warm_id", "P, paus! Byuuur! Ikan paus melompat di laut!"),
    ("letter-q", "core", "warm_id", "Q, qori! Merdu sekali lantunan suaranya!"),
    ("letter-r", "core", "warm_id", "R, rusa! Rusa bertanduk indah berlari cepat!"),
    ("letter-s", "core", "warm_id", "S, sapi! Mooo... sapi makan rumput hijau!"),
    ("letter-t", "core", "warm_id", "T, tomat! Bulat merah, buah tomat yang sehat!"),
    ("letter-u", "core", "warm_id", "U, unta! Unta kuat melangkah di padang pasir!"),
    ("letter-v", "core", "warm_id", "V, vas! Cantik sekali vas bunga di atas meja!"),
    ("letter-w", "core", "warm_id", "W, wortel! Kriuk kriuk, kelinci suka makan wortel!"),
    ("letter-x", "core", "warm_id", "X, xilofon! Ting ting! Ayo main musik xilofon!"),
    ("letter-y", "core", "warm_id", "Y, yoyo! Asyik, mainan yoyo naik dan turun!"),
    ("letter-z", "core", "warm_id", "Z, zebra! Zebra belang hitam putih yang unik!"),

    # Numbers (1 - 10)
    ("numbers-intro", "core", "warm_id", "Halo adik manis! Yuk, kita berhitung satu sampai sepuluh bersama-sama!"),
    ("numbers-done", "core", "warm_id", "Horeee! Luar biasa! Kamu sudah pintar berhitung satu sampai sepuluh!"),
    ("number-1", "core", "warm_id", "Satu! Ada satu buah apel merah manis!"),
    ("number-2", "core", "warm_id", "Dua! Satu, dua... Bebek berenang kwek kwek!"),
    ("number-3", "core", "warm_id", "Tiga! Satu, dua, tiga... Bintang berkelip indah!"),
    ("number-4", "core", "warm_id", "Empat! Satu, dua, tiga, empat... Kupu-kupu terbang cantik!"),
    ("number-5", "core", "warm_id", "Lima! Satu, dua, tiga, empat, lima... Mobil melaju!"),
    ("number-6", "core", "warm_id", "Enam! Segarnya enam buah stroberi merah!"),
    ("number-7", "core", "warm_id", "Tujuh! Tujuh ikan berenang di air jernih!"),
    ("number-8", "core", "warm_id", "Delapan! Wah, delapan balon warna-warni terbang!"),
    ("number-9", "core", "warm_id", "Sembilan! Sembilan bunga indah bermekaran!"),
    ("number-10", "core", "warm_id", "Sepuluh! Horeee! Sepuluh jari bertepuk tangan gembira!"),
    ("count-1", "core", "word_id", "Satu!"),
    ("count-2", "core", "word_id", "Dua!"),
    ("count-3", "core", "word_id", "Tiga!"),
    ("count-4", "core", "word_id", "Empat!"),
    ("count-5", "core", "word_id", "Lima!"),
    ("count-6", "core", "word_id", "Enam!"),
    ("count-7", "core", "word_id", "Tujuh!"),
    ("count-8", "core", "word_id", "Delapan!"),
    ("count-9", "core", "word_id", "Sembilan!"),
    ("count-10", "core", "word_id", "Sepuluh!"),

    # Balloon Catch
    ("balloon-intro", "core", "warm_id", "Wah, banyak balon warna-warni! Ayo sentuh balonnya biar meletus! Pop!"),
    ("balloon-camera-on", "core", "warm_id", "Asyik, kameranya siap! Ayo lambaikan tanganmu ke arah balon!"),
    ("balloon-touch-mode", "core", "warm_id", "Yuk, sentuh balon-balonnya pakai jarimu!"),
    ("balloon-pop-great", "core", "warm_id", "Pop! Meletus! Hebat sekali!"),
    ("balloon-done", "core", "warm_id", "Horeee! Semua balon berhasil kamu tangkap! Hebat banget!"),

    # Jigsaw Puzzle
    ("puzzle-intro", "core", "warm_id", "Yuk, kita pasang kepingan puzzle ini ke tempat yang pas!"),
    ("puzzle-snap", "core", "warm_id", "Klek! Pas banget! Pintar!"),
    ("puzzle-done", "core", "warm_id", "Horeee! Gambarnya tersusun rapi sekali!"),
    ("puzzle-new", "core", "warm_id", "Asyik, ada gambar puzzle baru! Yuk kita susun lagi!"),

    # Coloring & Sound Paint
    ("coloring-intro", "core", "warm_id", "Yuk kita mewarnai gambar lucu dan melukis sambil dengar musik!"),
    ("coloring-tab-book", "core", "warm_id", "Pilih warna yang kamu suka, lalu ketuk gambarnya ya sayang!"),
    ("coloring-tab-music", "core", "warm_id", "Ayo gerakkan jarimu! Dengar nada musiknya berbunyi!"),
    ("coloring-done", "core", "warm_id", "Wah, cantiknya gambarmu! Warna-warni cerah sekali!"),
    ("color-palette-merah", "core", "warm_id", "Merah! Seperti buah apel manis!"),
    ("color-palette-kuning", "core", "warm_id", "Kuning! Cerah seperti matahari!"),
    ("color-palette-hijau", "core", "warm_id", "Hijau! Segar seperti daun di taman!"),
    ("color-palette-biru", "core", "warm_id", "Biru! Indah seperti langit dan laut!"),
    ("color-palette-jingga", "core", "warm_id", "Jingga! Manis seperti buah jeruk!"),
    ("color-palette-ungu", "core", "warm_id", "Ungu! Cantik seperti buah anggur!"),
    ("color-palette-pink", "core", "warm_id", "Merah muda! Lembut dan manis sekali!"),
    ("color-palette-cokelat", "core", "warm_id", "Cokelat! Hangat seperti biskuit cokelat!"),

    # Shape Sorter
    ("shapes-intro", "core", "warm_id", "Ayo cocokkan bentuk-bentuk lucu ini ke tempatnya!"),
    ("shapes-new-board", "core", "warm_id", "Asyik, ada bentuk baru! Yuk kita pasang lagi!"),
    ("shapes-done", "core", "warm_id", "Horeee! Semua bentuk terpasang rapi! Pintar sekali!"),
    ("shape-ok-circle", "core", "warm_id", "Lingkaran! Bulat seperti roda!"),
    ("shape-ok-square", "core", "warm_id", "Kotak persegi! Empat sisinya sama rapi!"),
    ("shape-ok-triangle", "core", "warm_id", "Segitiga! Runcing seperti atap rumah!"),
    ("shape-ok-star", "core", "warm_id", "Bintang! Berkelip indah di langit malam!"),
    ("shape-ok-diamond", "core", "warm_id", "Belah ketupat! Cantik seperti layang-layang!"),
    ("shape-ok-heart", "core", "warm_id", "Bentuk hati! Penuh kasih sayang!"),
    ("shape-hint-circle", "core", "warm_id", "Coba pasang lingkarannya di sini ya!"),
    ("shape-hint-square", "core", "warm_id", "Cari tempat yang kotak persegi ya!"),
    ("shape-hint-triangle", "core", "warm_id", "Bentuk segitiga cocoknya di sini!"),
    ("shape-hint-star", "core", "warm_id", "Pasang bintang bersinar di sini ya!"),
    ("shape-hint-diamond", "core", "warm_id", "Belah ketupatnya pas di sini!"),
    ("shape-hint-heart", "core", "warm_id", "Bentuk hatinya cocok di sini sayang!"),

    # Tracing
    ("trace-line", "core", "warm_id", "Ayo tarik garis lurus dari atas ke bawah ya!"),
    ("trace-zigzag", "core", "warm_id", "Ayo ikuti garis zig-zag naik turun seperti gunung!"),
    ("trace-circle", "core", "warm_id", "Putar jarimu melingkar bulat seperti kue donat!"),
    ("trace-A", "core", "warm_id", "Tarik garis miring, garis miring lagi, lalu garis tengah... Jadi huruf A!"),
    ("trace-I", "core", "warm_id", "Tarik garis lurus dari atas ke bawah... Jadi huruf I!"),
    ("trace-U", "core", "warm_id", "Melengkung ke bawah lalu naik lagi ke atas... Jadi huruf U!"),
    ("trace-1", "core", "warm_id", "Tarik garis lurus tegak... Angka satu!"),
    ("trace-2", "core", "warm_id", "Lengkung kepala lalu garis datar di bawah... Angka dua!"),
    ("trace-3", "core", "warm_id", "Lengkung atas dan lengkung bawah... Angka tiga!"),
    ("trace-done", "core", "warm_id", "Wah jempolan! Goresan jarimu rapi sekali! Horeee!"),
    ("trace-clear", "core", "warm_id", "Kita bersihkan layarnya, yuk coba lagi!"),

    # Gross Motor
    ("motor-bunny", "core", "warm_id", "Lompat-lompat seperti kelinci kecil! Hop, hop, hop!"),
    ("motor-plane", "core", "warm_id", "Bentangkan tanganmu seperti sayap pesawat! Wuuush!"),
    ("motor-stomp", "core", "warm_id", "Hentakkan kakimu ke lantai! Bum, bum, seperti gajah!"),
    ("motor-reach", "core", "warm_id", "Jinjit dan raih bintang tinggi di langit!"),
    ("motor-freeze", "core", "warm_id", "Patung musik! Ayo diam jangan bergerak ya... Tahan!"),
    ("motor-start-balance", "core", "warm_id", "Ayo berdiri tegap dan seimbangkan badanmu ya!"),
    ("motor-start-dance", "core", "warm_id", "Musik berbunyi! Ayo kita menari gembira!"),
    ("motor-freeze-now", "core", "warm_id", "Stop! Berhenti menari, jadi patung diam!"),
    ("motor-dance-again", "core", "warm_id", "Asyik! Musik jalan lagi, ayo menari lagi!"),
    ("motor-done", "core", "warm_id", "Wah badanmu sehat dan lincah sekali! Tos dulu!"),

    # Sensory Play & Musical Notes
    ("sensory-intro", "core", "warm_id", "Sentuh hewan-hewan lucu atau mainkan xilofon warna-warni!"),
    ("sensory-animals-tab", "core", "warm_id", "Yuk sentuh teman-teman hewan kita!"),
    ("sensory-xylo-tab", "core", "warm_id", "Ayo mainkan xilofon! Do, re, mi, fa, sol, la, si, do!"),
    ("note-do", "core", "note", "Do!"),
    ("note-re", "core", "note", "Re!"),
    ("note-mi", "core", "note", "Mi!"),
    ("note-fa", "core", "note", "Fa!"),
    ("note-sol", "core", "note", "Sol!"),
    ("note-la", "core", "note", "La!"),
    ("note-si", "core", "note", "Si!"),
    ("note-do-high", "core", "note", "Do!"),
    ("color-do", "core", "note", "Do!"),
    ("color-re", "core", "note", "Re!"),
    ("color-mi", "core", "note", "Mi!"),
    ("color-fa", "core", "note", "Fa!"),
    ("color-sol", "core", "note", "Sol!"),
    ("color-la", "core", "note", "La!"),
]


def load_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if key:
        return key
    for env_name in (".env.local", ".env"):
        env_path = ROOT_DIR / env_name
        if env_path.exists():
            for line in env_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "GEMINI_API_KEY":
                    val = v.strip().strip('"').strip("'")
                    if val:
                        return val
    return ""


def load_state() -> Dict[str, Dict[str, str]]:
    if STATE_FILE.exists():
        try:
            return json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def save_state(state: Dict[str, Dict[str, str]]) -> None:
    STATE_FILE.write_text(json.dumps(state, indent=2, ensure_ascii=False), encoding="utf-8")


def call_gemini_tts(api_key: str, model: str, voice: str, prompt_text: str, max_retries: int = 5) -> bytes:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [{"parts": [{"text": prompt_text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice
                    }
                }
            }
        }
    }
    body = json.dumps(payload).encode("utf-8")
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": api_key,
    }

    for attempt in range(1, max_retries + 1):
        req = urllib.request.Request(url, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            candidates = data.get("candidates", [])
            if not candidates:
                raise RuntimeError(f"Empty candidates in response: {data}")
            parts = candidates[0].get("content", {}).get("parts", [])
            for part in parts:
                inline = part.get("inlineData")
                if inline and inline.get("data"):
                    return base64.b64decode(inline["data"])
            raise RuntimeError(f"No inlineData audio in response: {data}")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            if e.code in (429, 500, 503) and attempt < max_retries:
                wait_s = min(60, 8 * attempt)
                print(f"  [HTTP {e.code}] Rate/server limit — menunggu {wait_s} detik (percobaan {attempt}/{max_retries})...")
                time.sleep(wait_s)
                continue
            raise RuntimeError(f"HTTP {e.code}: {err_body}") from e
        except Exception as e:
            if attempt < max_retries:
                wait_s = 4 * attempt
                print(f"  [Retry {attempt}/{max_retries}] {e} — tunggu {wait_s}d...")
                time.sleep(wait_s)
                continue
            raise
    raise RuntimeError("Exceeded max retries")


def pcm_to_studio_mp3(pcm_bytes: bytes, out_mp3: Path) -> None:
    """Wrap 24kHz 16-bit mono PCM into WAV, apply warm studio vocal mastering via ffmpeg, export 96k MP3."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = Path(tmp.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)  # 16-bit signed PCM
            wf.setframerate(24000)
            wf.writeframes(pcm_bytes)

        # Warm human studio vocal chain:
        # 1. Remove sub-bass rumble (<80Hz)
        # 2. Gentle warmth (+1.5dB @ 220Hz) & natural air clarity (+1.2dB @ 3.5kHz)
        # 3. Trim leading dead air cleanly (keep tiny natural breath)
        # 4. EBU R128 loudness normalization (-16 LUFS) so all games have consistent volume
        af_chain = (
            "highpass=f=80,"
            "equalizer=f=220:t=q:w=1.2:g=1.5,"
            "equalizer=f=3500:t=q:w=1.5:g=1.2,"
            "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-42dB,"
            "loudnorm=I=-16:TP=-1.5:LRA=11"
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(wav_path),
                "-af", af_chain,
                "-ac", "1", "-ar", "44100", "-b:a", "96k",
                str(out_mp3),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
    finally:
        if wav_path.exists():
            wav_path.unlink()


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate warm human-like Indonesian voices via Gemini 2.5 Flash TTS")
    parser.add_argument("--group", choices=["peekaboo", "phrases", "core", "all"], default="all")
    parser.add_argument("--only", help="Comma-separated clip IDs to generate (e.g. phrase-peek-ciluk,animal-cat)")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help=f"Gemini prebuilt voice (default: {DEFAULT_VOICE})")
    parser.add_argument("--model", default=DEFAULT_MODEL, help=f"Gemini TTS model (default: {DEFAULT_MODEL})")
    parser.add_argument("--delay", type=float, default=6.5, help="Delay seconds between requests (default: 6.5s for free tier)")
    parser.add_argument("--force", action="store_true", help="Regenerate even if already generated with Gemini")
    parser.add_argument("--dry-run", action="store_true", help="List clips that would be generated without calling API")
    args = parser.parse_args()

    state = load_state()

    if args.only:
        wanted = {x.strip() for x in args.only.split(",") if x.strip()}
        selected = [c for c in ALL_CLIPS if c[0] in wanted]
    elif args.group == "all":
        selected = list(ALL_CLIPS)
    else:
        selected = [c for c in ALL_CLIPS if c[1] == args.group]

    pending = []
    for clip in selected:
        cid = clip[0]
        out_path = OUT_DIR / f"{cid}.mp3"
        already_gemini = cid in state and state[cid].get("voice") == args.voice and out_path.exists()
        if args.force or not already_gemini:
            pending.append(clip)

    print(f"Total klip di grup '{args.group}': {len(selected)} | Perlu generate: {len(pending)} | Voice: {args.voice} ({args.model})")
    if args.dry_run:
        for cid, grp, style, text in pending[:15]:
            print(f"  - [{grp}] {cid}: {text}")
        if len(pending) > 15:
            print(f"  ... dan {len(pending) - 15} klip lainnya.")
        return 0

    if not pending:
        print("Semua klip di grup ini sudah memakai suara Gemini terbaru!")
        return 0

    api_key = load_api_key()
    if not api_key:
        print(
            "\nERROR: GEMINI_API_KEY belum diset.\n"
            "Buat API key gratis di https://aistudio.google.com/apikey lalu simpan di .env.local:\n"
            "  echo 'GEMINI_API_KEY=AIza...' > .env.local\n"
            "atau jalankan:\n"
            "  GEMINI_API_KEY=AIza... python3 scripts/generate_gemini_voices.py --group peekaboo\n",
            file=sys.stderr,
        )
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ok_count = 0

    for idx, (cid, grp, style_key, text) in enumerate(pending, start=1):
        prompt = f"{STYLE_PROMPTS[style_key]}\"{text}\""
        out_mp3 = OUT_DIR / f"{cid}.mp3"
        print(f"[{idx}/{len(pending)}] {cid} -> {text}")
        try:
            pcm = call_gemini_tts(api_key, args.model, args.voice, prompt)
            pcm_to_studio_mp3(pcm, out_mp3)
            state[cid] = {"voice": args.voice, "model": args.model}
            save_state(state)
            ok_count += 1
        except Exception as e:
            print(f"  GAGAL pada {cid}: {e}", file=sys.stderr)
            print("  Progress sebelumnya sudah disimpan — jalankan ulang perintah yang sama untuk melanjutkan.")
            return 2

        if idx < len(pending) and args.delay > 0:
            time.sleep(args.delay)

    print(f"\nSelesai! {ok_count}/{len(pending)} klip suara manusia natural berhasil dibuat di {OUT_DIR}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
