# 0003 — Tema terang (white-dominant) dan mobile-first

## Context

Tampilan operator dipakai di HP, jadi ukuran sentuh dan keterbacaan di layar kecil lebih penting daripada tampilan desktop. Sebelumnya `apps/platform` memakai tema gelap slate. Referensi desain yang dipilih: latar putih dengan gradien langit lembut dan kartu kaca di tengah.

## Decision

- Tema terang: latar putih dengan gradien langit lembut, teks slate gelap, tombol utama gelap penuh lebar.
- `@flowops/ui` ikut terang: `Button` gelap rounded-xl tinggi 48px, `Input` isian terang rounded-xl teks 16px supaya iOS tidak zoom.
- Target sentuh minimal 44–48px; halaman operator dirancang di lebar 390px dan aman di 320px.
- `/signin` dan `/signup` memakai `AuthLayout` (kartu tengah, logo kiri atas, tanpa tautan sosial atau lupa kata sandi sampai fiturnya ada).
- Bahasa antarmuka memakai Bahasa Indonesia sederhana.

## Consequences

- Halaman gelap lama diganti; komponen `@flowops/ui` terang untuk semua halaman.
- Dashboard atasan nanti memakai tema terang yang sama.
