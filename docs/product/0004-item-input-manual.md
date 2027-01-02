# 0004 — Item order diisi manual per item

## Context

Sales meminta input item order yang sederhana di HP: mengetik barang, merek, nama motor, jumlah, dan satuan PCS/DUS langsung di kartu item, tanpa harus memilih produk dari master terlebih dahulu. PRD 0002 menyebut master barang sebagai sumber untuk routing, tetapi master barang dan alias belum tersedia untuk dikelola.

## Decision

- Setiap item diisi manual: Barang (wajib), Merek (opsional), Nama motor (opsional), Jumlah (wajib), dan Satuan PCS/DUS (wajib).
- Pilihan barang dari master produk ditunda sampai master barang dan alias bisa dikelola.
- Item tetap menyimpan `product_id` nullable agar bisa ditautkan ke master produk nanti tanpa migrasi besar.
- Deteksi duplikat memakai kombinasi barang + merek + nama motor; sales memutuskan Gabung atau Biarkan, tidak pernah otomatis digabung.

## Consequences

- Order bisa dibuat tanpa master barang; data barang tersimpan sebagai snapshot teks di item order.
- Routing otomatis berbasis master barang menunggu integrasi master produk di iterasi berikutnya.
