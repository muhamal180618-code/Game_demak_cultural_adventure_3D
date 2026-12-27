# Demak Cultural Adventure 3D

Game edukasi 3D side-scrolling berbasis web dengan **Three.js (WebGL)**. Pemain mengumpulkan **28 bintang warisan budaya** di 7 zona: Zona 1 = 1 bintang, Zona 2 = 2 bintang, … Zona 7 = 7 bintang.

## Menjalankan
Jalankan `index.html` dengan **Live Server** di VS Code.

## Kontrol
- Desktop: A/D atau ←/→, W/↑/Spasi lompat, E interaksi, Esc jeda
- HP/Tablet: joystick kiri, tombol ⤒ lompat, tombol E interaksi

## Aturan
- Sebelum bicara penjaga: **tidak ada papan/platform apa pun**. Hanya tanah datar dan NPC.
- Setelah bicara penjaga: semua papan pijakan bintang, papan bergerak, papan awal/akhir, bintang, dan rintangan ringan (hanya Zona 5–7) muncul. Timer mulai.
- Timer: Zona 1–4 = 60 detik, Zona 5–7 = 90 detik.
- Ambil semua bintang sebelum waktu habis, lalu jawab kuis.
- Gagal (waktu habis / kuis gagal) → ulang zona dari awal.
- Papan bergerak naik-turun cepat (`moveSpeed = 2.6`, `moveRange = 0.5`).

## Perbaikan v9
- `buildZoneBase(z)` **tidak membuat platform apa pun** — hanya menyimpan data.
- `startZone