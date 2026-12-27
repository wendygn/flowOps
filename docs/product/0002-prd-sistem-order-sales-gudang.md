# PRD — Sistem Order Terpadu Sales, Picker, dan Gudang

**Versi:** Draft 0.1  
**Tanggal:** 23 Desember 2026  
**Status:** Menunggu validasi kebutuhan  
**Tahap:** Perancangan produk; belum memasuki coding  
**Nama produk:** Sementara — belum ditentukan

---

## 1. Ringkasan produk

Sistem Order Terpadu adalah aplikasi internal yang membantu perusahaan memproses order dari sales sampai pengambilan barang oleh tim eceran dan gudang dus tanpa lagi bergantung pada pencatatan ulang oleh admin.

Sales dapat memasukkan order melalui dua cara:

1. Mengisi form order secara manual.
2. Menyalin dan menempelkan chat order dari WhatsApp ke dalam sistem.

Untuk input berupa teks, AI agent menyusun teks tersebut menjadi draft order yang terstruktur. Sales memeriksa ringkasan hasil AI dan memberikan konfirmasi. Setelah dikonfirmasi, sistem membuat nomor order, memisahkan tugas eceran dan dus secara otomatis, menentukan prioritas, serta mengirimkan tugas kepada pihak terkait.

Picker eceran dapat membuat permintaan tambahan ketika barang yang mereka butuhkan tidak mencukupi. PIC gudang B, C1, atau C2 kemudian merespons ketersediaan setiap barang di lokasinya, misalnya **Ada di lokasi ini**, **Sebagian**, **Tidak tersedia di lokasi ini**, atau **Siap diambil dari lokasi ini**.

**Perubahan utama dari proses lama:** admin pencatat tidak lagi menjadi pemeriksa, penyalin order, atau perantara permintaan barang.

---

## 2. Latar belakang

### 2.1 Kondisi proses saat ini

Berdasarkan alur yang telah dijelaskan:

1. Sales menerima order dari customer melalui WhatsApp atau secara onsite.
2. Sales meneruskan order kepada admin melalui WhatsApp, umumnya ke grup khusus untuk masing-masing sales.
3. Admin mencatat order ke dalam buku.
4. Untuk order dus, admin menulis ulang permintaan pada kertas dan meneruskannya kepada petugas pengambil barang di gudang dus yang terpisah.
5. Untuk order eceran, tim khusus mengambil barang di lokasi yang sama dengan admin pencatat.
6. Jika stok barang eceran kurang, kekurangan dicatat pada kertas pajangan/eceran dan diteruskan kepada petugas gudang dus.
7. Setelah barang diambil, admin nota membuka atau mencetak nota, kemudian nota diteruskan kepada packer.
8. Jika packer menemukan kekurangan barang, packer meminta admin untuk meneruskan kebutuhan tersebut kepada petugas gudang dus.

### 2.2 Pola waktu operasional

- Order normal yang akan dijalankan keesokan pagi perlu dimintakan kepada gudang pada siang sampai sore hari sebelumnya agar dapat disiapkan terlebih dahulu.
- Gudang B berada sangat dekat dengan A, sedangkan area pergudangan C berjarak sekitar lima menit perjalanan dari A. Perbedaan lokasi ini dapat memengaruhi prioritas persiapan dan pengambilan.
- Untuk kebutuhan urgent atau customer yang datang langsung, gudang dihubungi melalui telepon atau chat agar menyiapkan barang segera.
- Seseorang dari lokasi operasional kemudian datang mengambil barang ke gudang.

### 2.3 Masalah utama

- Order dapat terlewat di antara pesan WhatsApp yang menumpuk.
- Data order disalin beberapa kali, sehingga berisiko terjadi kesalahan nama barang, jumlah, atau satuan.
- Tidak ada satu sumber data resmi yang menjadi acuan seluruh bagian.
- Tidak ada visibilitas mengenai status order dan permintaan barang.
- Permintaan normal dan urgent dapat tercampur.
- Belum ada kepastian bahwa permintaan telah diterima dan dikerjakan oleh gudang.
- Permintaan kekurangan barang dapat terpisah dari order asalnya.
- Status “barang ada” dan “barang sudah siap diambil” berpotensi disalahartikan.
- Sulit menelusuri siapa yang membuat, mengubah, menerima, atau menyelesaikan suatu permintaan.
- Pada operasional multi-lokasi, terdapat risiko permintaan dikirim ke gudang yang salah atau petugas datang mengambil ke lokasi yang salah.

### 2.4 Struktur lokasi operasional

Terdapat tiga area utama yang perlu didukung:

| Area | Fungsi dan karakteristik |
|---|---|
| **A — Lokasi operasional/packing** | Tempat aktivitas packing, barang eceran, admin, dan aktivitas operasional terkait lainnya. |
| **Gudang B — Gudang kecil di dekat A** | Menyimpan sebagian dus atau barang. Lokasinya bersebelahan dengan A, hanya terpisah beberapa rumah. |
| **Gudang C — Area pergudangan** | Berjarak sekitar lima menit perjalanan dari A. Di dalam area ini terdapat **dua gudang**, yang untuk kebutuhan sistem sementara disebut **C1** dan **C2**. |

Setiap area memiliki **penanggung jawab/PIC** yang berkomunikasi dengan PIC lokasi lain. Sistem harus mencatat lokasi asal, lokasi tujuan, PIC yang menangani, serta riwayat penerusan atau serah-terimanya.

Walaupun C berada dalam satu area pergudangan, C1 dan C2 perlu dibedakan sebagai sub-lokasi agar status ketersediaan dan instruksi pengambilan tidak ambigu. Pembagian PIC untuk C1 dan C2 masih perlu dikonfirmasi.

---

## 3. Tujuan produk

1. Menghilangkan pencatatan ulang order oleh admin pencatat.
2. Memungkinkan sales membuat order secara manual atau dari teks WhatsApp dengan bantuan AI.
3. Memastikan setiap order resmi memiliki nomor dan riwayat yang dapat dilacak.
4. Memisahkan tugas eceran dan dus serta mengarahkannya ke lokasi A, B, C1, atau C2 berdasarkan master barang dan aturan routing yang disepakati.
5. Memungkinkan picker membuat permintaan kekurangan barang tanpa melalui admin.
6. Menyediakan respons ketersediaan barang per item dan per lokasi dari PIC gudang.
7. Membedakan dengan jelas antara barang yang tersedia, sedang disiapkan, siap diambil, tersedia sebagian, dan tidak tersedia **di lokasi tertentu**.
8. Memberikan prioritas serta tenggat yang jelas untuk order normal dan urgent.
9. Menyediakan visibilitas status kepada sales, picker, gudang, admin nota, dan pihak terkait lainnya.
10. Mengurangi miskomunikasi serta risiko order atau permintaan barang terlewat.

---

## 4. Prinsip solusi

### 4.1 Satu order, satu nomor, satu riwayat

Semua tugas, permintaan tambahan, respons gudang, dan perubahan status harus terhubung ke order induk yang sama.

### 4.2 AI menggantikan pekerjaan pencatatan, bukan mengambil keputusan yang ambigu

AI boleh membaca dan menyusun data, tetapi tidak boleh menebak nama barang, jumlah, atau satuan jika informasi tidak cukup jelas.

### 4.3 Tidak ada pemeriksaan rutin oleh admin

Setelah sales mengonfirmasi draft, order langsung diteruskan oleh sistem. Intervensi manusia hanya diperlukan untuk klarifikasi oleh sales atau penanganan pengecualian sesuai aturan perusahaan.

### 4.4 Status fisik tetap dikonfirmasi oleh petugas terkait

Sistem dapat mengotomatisasi pencatatan, routing, notifikasi, dan pengingat. Petugas picker atau gudang tetap mengonfirmasi kondisi fisik barang karena merekalah yang melakukan pengambilan dan pengecekan.

### 4.5 WhatsApp bukan satu-satunya sumber status resmi

WhatsApp tetap dapat digunakan untuk komunikasi dengan customer. Pada versi awal, teks WhatsApp disalin secara manual ke sistem. Sistem tidak bergantung pada pembacaan otomatis seluruh isi grup WhatsApp.

---

## 5. Sasaran pengukuran keberhasilan

Target berikut merupakan usulan dan perlu disesuaikan setelah kondisi awal diukur.

| Indikator | Target yang diusulkan |
|---|---|
| Order terkonfirmasi yang memiliki nomor digital | 100% |
| Tugas picker/gudang yang terhubung ke order induk | 100% |
| Pencatatan ulang oleh admin pencatat untuk order di dalam sistem | 0 kali |
| Permintaan gudang yang memiliki status, penanggung jawab, dan waktu respons | 100% |
| Order tanpa pemilik atau tanpa status | 0 order |
| Waktu dari konfirmasi sales sampai tugas otomatis dibuat | Maksimal 1 menit dalam kondisi sistem normal |
| Order yang hilang pada perpindahan antarbagian di dalam sistem | 0 kasus |
| Waktu respons order urgent | TBD setelah SLA perusahaan ditentukan |
| Ketepatan pembacaan AI | Diukur melalui pengujian sampel chat nyata sebelum peluncuran |

Keberhasilan juga perlu dievaluasi dari berkurangnya pertanyaan status melalui telepon/WhatsApp dan berkurangnya koreksi akibat salah jumlah atau satuan.

---

## 6. Ruang lingkup dan prioritas

### 6.1 Prioritas P0 — MVP/wajib pada versi pertama

- Login dan hak akses berdasarkan peran, dengan data user berupa username, email, nama lengkap, dan role.
- Master BKL yang dapat ditambahkan serta dipilih kembali pada setiap order tanpa mengetik ulang nama BKL.
- Master barang, alias nama barang, satuan, dan lokasi routing.
- Input order manual oleh sales.
- Input order dengan copy-paste teks WhatsApp.
- Pembuatan draft order oleh AI.
- Klarifikasi data yang kurang atau ambigu kepada sales.
- Konfirmasi akhir draft oleh sales.
- Nomor order otomatis.
- Penyimpanan teks sumber dari WhatsApp.
- Pemisahan otomatis menjadi tugas eceran dan tugas dus serta pengelompokan berdasarkan lokasi A, B, C1, atau C2.
- Daftar tugas untuk picker eceran dan PIC/petugas setiap gudang.
- Pencatatan PIC yang menerima, menangani, meneruskan, dan menyelesaikan tugas.
- Alur prioritas gudang C sebagai sumber utama dan tindakan **Lempar ke Gudang B** untuk kebutuhan yang tidak dapat dipenuhi C.
- Fitur **Oper Order**, **Oper Item**, **Ambil Alih Order**, dan **Ambil Alih Item** sesuai kewenangan PIC.
- Penerusan jumlah sebagian hanya untuk sisa kebutuhan yang dipilih atau belum dipenuhi.
- Pencatatan penerimaan oper dan satu penanggung jawab aktif untuk setiap alokasi tugas.
- Urgensi normal/urgent per item serta ringkasan urgensi pada order dan waktu kebutuhan barang.
- Pembaruan progres pengambilan barang.
- Permintaan kekurangan barang dari picker eceran yang terhubung ke order.
- Respons ketersediaan barang per item dan per lokasi oleh gudang.
- Status ada, sedang disiapkan, siap diambil, sebagian, dan tidak tersedia di lokasi terkait.
- Konfirmasi pengambilan/serah-terima barang dengan lokasi asal dan tujuan yang jelas.
- Notifikasi di dalam aplikasi dan pengingat tugas.
- Dashboard status order dan pencarian berdasarkan nomor, BKL, atau barang.
- Riwayat aktivitas dan audit perubahan.
- Tampilan status kesiapan untuk admin nota.

### 6.2 Prioritas P1 — pengembangan berikutnya

- Permintaan pengisian stok pajangan/eceran yang tidak terkait dengan order customer tertentu.
- Permintaan kekurangan barang langsung oleh packer.
- Notifikasi melalui WhatsApp.
- Integrasi dengan sistem nota yang sudah digunakan.
- Perubahan dan pembatalan order setelah proses pengambilan dimulai, dengan alur persetujuan khusus.
- Eskalasi otomatis kepada penanggung jawab jika tugas tidak direspons.
- Laporan operasional dan analisis penyebab keterlambatan atau kekurangan barang.

### 6.3 Prioritas P2 — pertimbangan jangka panjang

- Stok gudang real-time.
- Reservasi stok otomatis.
- Barcode atau QR untuk pengambilan dan serah-terima.
- Integrasi purchasing/pengadaan barang.
- Optimasi pemilihan sumber barang, transfer antar-lokasi, dan substitusi gudang otomatis berbasis stok real-time.
- Bot WhatsApp dengan input terpandu.

---

## 7. Peran pengguna dan hak akses

| Peran | Tanggung jawab utama |
|---|---|
| **Sales** | Membuat order manual atau menempelkan chat WhatsApp, menjawab klarifikasi AI, mengonfirmasi draft, dan memantau status order. |
| **Picker eceran** | Melihat tugas eceran, mengisi jumlah barang yang berhasil diambil, menandai kekurangan, dan membuat permintaan ke gudang dus. |
| **PIC lokasi A** | Memantau kebutuhan dari lokasi packing/eceran, berkoordinasi dengan PIC gudang, dan mengonfirmasi penerimaan barang di A sesuai SOP. |
| **PIC gudang B** | Menerima tugas untuk barang di B, mengisi ketersediaan per item, memperbarui persiapan, dan menandai barang siap diambil dari B. |
| **PIC gudang C/C1/C2** | Menerima tugas untuk area C, mengoordinasikan pengecekan pada C1 dan/atau C2, mengisi ketersediaan beserta lokasi pastinya, dan menandai barang siap diambil. Pembagian akun/PIC C1 dan C2 masih perlu dikonfirmasi. |
| **Pengambil/penerima barang** | Melakukan konfirmasi pengambilan atau penerimaan barang sesuai SOP. Peran ini dapat melekat pada pengguna lain. |
| **Admin nota** | Melihat order dan status kesiapan barang. Integrasi atau pencetakan nota ditentukan pada fase berikutnya. Admin nota tidak memeriksa ulang setiap order. |
| **Admin sistem/penanggung jawab operasional** | Mengelola pengguna, master barang, alias, satuan, konversi, lokasi routing, jadwal cutoff, serta konfigurasi notifikasi. |
| **Packer — P1** | Melihat order yang masuk tahap packing dan membuat permintaan kekurangan barang yang terhubung ke order. |

Catatan:

- Satu orang dapat memiliki lebih dari satu peran jika dibutuhkan.
- Peran **admin pencatat** tidak lagi diperlukan dalam alur utama.
- Pengguna hanya dapat melihat dan mengubah data sesuai kewenangannya.

---

## 8. Konsep data utama

### 8.1 Draft AI

Hasil sementara dari pembacaan teks WhatsApp. Draft belum menjadi order resmi dan belum mengirim tugas ke picker atau gudang.

### 8.2 Order induk

Representasi resmi order customer setelah dikonfirmasi sales. Order induk memiliki nomor unik dan memuat BKL yang dipilih dari master, sales, seluruh item, jadwal, ringkasan urgensi, serta status keseluruhan.

### 8.3 Item order

Satu baris barang di dalam order, berisi produk/nama barang, jenis motor jika relevan, jumlah/quantity, satuan PCS/DUS atau satuan lain yang berlaku, urgensi normal/urgent, routing, jumlah yang berhasil disiapkan, jumlah kurang, dan status ketersediaan. Satu order wajib dapat memiliki banyak item melalui entitas `ORDER_ITEMS` yang terpisah dari `ORDERS`.

### 8.4 Tugas pengambilan

Tugas turunan dari order induk. Satu order dapat memiliki beberapa tugas berdasarkan jenis barang dan lokasi pengambilan:

- Tugas picker eceran di A.
- Tugas pengambilan barang/dus di B.
- Tugas pengambilan barang/dus di C1.
- Tugas pengambilan barang/dus di C2.

Contoh penomoran:

- Order induk: `ORD-00125`
- Tugas eceran di A: `ORD-00125-ECR-A`
- Tugas dus di B: `ORD-00125-DUS-B`
- Tugas dus di C1: `ORD-00125-DUS-C1`

Format nomor akhir dapat disesuaikan dengan kebiasaan perusahaan. Satu order dapat memiliki beberapa tugas gudang sekaligus dan seluruhnya tetap terhubung ke order induk.

### 8.5 Permintaan tambahan

Permintaan barang yang dibuat oleh picker akibat kekurangan stok eceran. Jika berasal dari order customer, permintaan ini harus tetap terhubung ke order induk dan mewarisi prioritas serta tenggatnya.

### 8.6 Master barang

Data referensi yang digunakan AI dan aturan routing untuk mengenali barang serta menentukan tujuan tugas.

### 8.7 Teks sumber

Teks asli yang ditempelkan sales. Teks ini disimpan bersama order agar dapat diperiksa kembali apabila terdapat pertanyaan mengenai maksud order.

### 8.8 Lokasi dan PIC

Lokasi menjadi bagian wajib dari tugas dan respons ketersediaan. Struktur awalnya adalah A, B, dan area C yang memiliki sub-lokasi C1 serta C2. Setiap tugas memiliki PIC atau kelompok petugas penerima. Riwayat harus dapat menunjukkan lokasi yang diminta, pihak yang merespons, lokasi barang sebenarnya, lokasi pengambilan, dan lokasi penerimaan akhir.

### 8.9 Master BKL

Master BKL menyimpan daftar BKL yang dapat digunakan kembali pada setiap order. Data minimalnya adalah kode BKL, nama BKL, dan status aktif; telepon, alamat, serta catatan dapat ditambahkan sebagai data pendukung. Sales memilih BKL melalui dropdown dengan pencarian. Pengguna yang berwenang dapat menambahkan BKL baru jika belum tersedia, lalu langsung memilihnya pada order.

---

## 9. Alur penggunaan yang diusulkan

### 9.1 Pembuatan order oleh sales

1. Sales memilih **Input Manual** atau **Tempel Chat WhatsApp**.
2. Untuk input manual, sales memilih BKL dari master, lalu memilih barang, jenis motor jika relevan, jumlah, satuan, urgensi per item, waktu kebutuhan, dan catatan. BKL yang sudah pernah ditambahkan tidak perlu diketik ulang.
3. Untuk input WhatsApp, sales menempelkan satu atau beberapa pesan order.
4. AI membaca teks dan membuat draft terstruktur.
5. Sistem menandai data yang lengkap, kurang, atau meragukan.
6. Jika diperlukan, sales menjawab pertanyaan klarifikasi atau memilih produk yang benar.
7. Sales melihat ringkasan akhir dan menekan **Benar, Buat Order**.
8. Sistem membuat nomor order dan langsung menjalankan routing otomatis.

Tidak ada tahap persetujuan admin.

### 9.2 Pemisahan tugas otomatis

1. Sistem membaca setiap item order.
2. Sistem menentukan tujuan tugas berdasarkan satuan, lokasi pengambilan, dan aturan pada master barang.
3. Item dus dan eceran dipisahkan ke daftar tugas masing-masing.
4. Semua tugas tetap terhubung ke order induk yang sama.
5. Pihak terkait menerima notifikasi tugas baru.

### 9.3 Order normal

1. Sales mengisi tanggal dan waktu barang dibutuhkan.
2. Sistem menentukan kelompok persiapan berdasarkan jadwal dan cutoff yang dikonfigurasi.
3. Order untuk keesokan pagi masuk ke daftar persiapan hari sebelumnya.
4. Tugas diurutkan berdasarkan prioritas dan tenggat.
5. Sistem mengirim pengingat jika tugas mendekati tenggat tetapi belum direspons atau diselesaikan.

### 9.4 Order urgent

1. Sales memilih prioritas **Urgent** atau mengonfirmasi hasil deteksi AI bahwa order bersifat segera.
2. Tugas muncul di urutan teratas dan diberi penanda visual yang jelas.
3. Pihak terkait menerima notifikasi segera.
4. Petugas gudang/picker menekan **Diterima** agar waktu dan penerima tugas tercatat.
5. Jika tidak ada respons dalam batas waktu yang ditentukan, sistem mengirim pengingat; eskalasi lanjutan termasuk P1.

Telepon tetap diperbolehkan untuk mempercepat koordinasi, tetapi sistem tetap menjadi catatan resmi.

### 9.5 Kekurangan barang eceran

1. Picker membuka item pada tugas eceran.
2. Picker memasukkan jumlah yang berhasil diambil.
3. Sistem menghitung selisih antara jumlah diminta dan jumlah berhasil diambil.
4. Picker memilih **Buat Permintaan ke Gudang Dus**.
5. Sistem membuat permintaan tambahan tanpa mengubah jumlah awal pada order customer.
6. Permintaan dikirim ke gudang dus dengan nomor order, prioritas, dan tenggat yang sama.
7. Sales dan pihak terkait dapat melihat bahwa order sedang menunggu penyelesaian kekurangan.

### 9.6 Respons PIC gudang

PIC merespons setiap item secara terpisah dan setiap respons selalu terikat pada lokasi B, C1, atau C2:

- **Ada di lokasi ini:** barang tersedia di lokasi PIC tersebut; jumlah dan titik pengambilan dapat dicantumkan.
- **Diterima:** PIC/petugas telah menerima tugas.
- **Sedang disiapkan:** barang sedang diambil atau disiapkan.
- **Siap diambil:** seluruh jumlah yang tersedia sudah disiapkan dan lokasi pengambilan ditampilkan dengan jelas.
- **Sebagian di lokasi ini:** hanya sebagian jumlah tersedia; wajib mengisi jumlah tersedia dan jumlah kurang.
- **Tidak tersedia di lokasi ini:** barang tidak tersedia di gudang tersebut; catatan tambahan dapat diisi. Status ini tidak otomatis berarti barang habis di seluruh gudang.

Respons **Ada di lokasi ini** tidak boleh dianggap sama dengan **Siap diambil**.

### 9.7 Pengambilan dan kesiapan order

1. Setelah barang siap, sistem memberi tahu pihak yang perlu mengambil atau menerima barang.
2. Pengambilan/penerimaan dikonfirmasi beserta nama pengguna dan waktunya.
3. Sistem menghitung status keseluruhan order berdasarkan seluruh tugas dan permintaan tambahan.
4. Order tidak otomatis dianggap lengkap jika masih ada kekurangan atau kendala yang belum diselesaikan.
5. Admin nota dapat melihat status kesiapan tanpa menyalin ulang order.

### 9.8 Penerusan dari gudang C ke gudang B

1. Order atau permintaan gudang masuk terlebih dahulu ke PIC area C.
2. PIC/petugas C memeriksa ketersediaan pada C1 dan/atau C2 sesuai SOP internal yang akan ditetapkan.
3. Jika barang tersedia seluruhnya di C, PIC mengisi lokasi barang dan melanjutkan proses persiapan sampai **Siap Diambil**.
4. Jika barang tidak tersedia di C, PIC memilih **Tidak Tersedia di C**, kemudian dapat memilih **Lempar ke Gudang B**.
5. Jika barang hanya tersedia sebagian, PIC mengisi jumlah yang tersedia di C. Sistem menghitung sisa kebutuhan dan hanya sisa tersebut yang dapat dilempar ke B.
6. PIC B menerima notifikasi beserta nomor order, jumlah yang masih dibutuhkan, prioritas, tenggat, dan catatan dari C.
7. Status order menampilkan **Diteruskan dari C ke B — Menunggu Respons B**, bukan dianggap selesai atau langsung dinyatakan habis.
8. PIC B merespons ketersediaan dan memperbarui persiapan sampai barang siap diambil dari B atau menyatakan barang tidak tersedia di B.
9. Jika B juga tidak dapat memenuhi kebutuhan, order berstatus **Ada Kendala** dan memerlukan keputusan sesuai SOP; sistem tidak memantulkan tugas bolak-balik secara otomatis.

Contoh kebutuhan 10 dus: jika C hanya memiliki 6 dus, maka 6 dus tetap tercatat tersedia di C dan hanya 4 dus yang dilempar ke B.

### 9.9 Oper atau ambil alih order/item

**Oper seluruh order oleh pemilik tugas:**

1. PIC membuka order dan memilih **Oper Order**.
2. Sistem menampilkan seluruh tugas/item terbuka yang akan dipindahkan; item yang sudah selesai tidak dipindahkan secara default.
3. PIC memilih lokasi/PIC tujuan, mengisi alasan atau catatan, lalu mengonfirmasi.
4. Status menjadi **Menunggu Penerimaan Oper** sampai tujuan menerima sesuai SOP.
5. Setelah diterima, tujuan menjadi penanggung jawab aktif dan sumber menerima status **Sudah Dioper**.

**Oper satu item:**

1. PIC memilih satu item pada order, lalu memilih **Oper Item**.
2. PIC memilih jumlah yang akan dioper jika tidak seluruh jumlah tersisa dipindahkan.
3. Sistem membuat alokasi tugas tujuan hanya untuk item/jumlah tersebut dan mempertahankan item lain pada pemilik semula.
4. Riwayat pada order induk memperlihatkan perpindahan item tersebut tanpa mengubah jumlah order awal.

**Ambil alih oleh PIC tujuan:**

1. PIC lain membuka tugas yang berhak diambil alih.
2. PIC memilih **Ambil Alih Order** atau **Ambil Alih Item**.
3. Sistem menampilkan konfirmasi cakupan dan penanggung jawab saat ini.
4. Setelah dikonfirmasi, penanggung jawab aktif berpindah dan PIC asal mendapatkan pemberitahuan.

Dalam semua kasus, order tidak boleh kehilangan pemilik dan dua PIC tidak boleh merasa sama-sama menjadi pemilik aktif untuk alokasi yang sama.

---

## 10. Kebutuhan fungsional

### FR-01 — Input order manual dan pencarian ribuan barang

**Prioritas:** P0

Sales dapat membuat order melalui form dengan:

- BKL yang dipilih dari master melalui dropdown dengan pencarian.
- Tombol menambahkan BKL baru bagi pengguna yang berwenang jika BKL belum tersedia.
- Satu atau lebih barang melalui entitas item order yang terpisah.
- Nama barang dari master.
- Jenis motor per barang jika relevan; otomatis terpilih jika hanya ada satu motor yang cocok dan dapat dipilih jika ada beberapa.
- Quantity/jumlah per barang.
- Satuan per barang, minimal mendukung PCS dan DUS sesuai master produk.
- Urgensi `NORMAL` atau `URGENT` per barang.
- Tanggal dan waktu kebutuhan.
- Catatan tambahan.

Nama BKL yang sudah tersimpan tidak perlu diketik ulang pada order berikutnya. Ringkasan urgensi order diturunkan dari item: jika ada item urgent, order ditampilkan sebagai order yang memiliki kebutuhan urgent tanpa otomatis mengubah seluruh item lain menjadi urgent.

Karena jumlah master barang dapat mencapai ribuan, pemilihan barang menggunakan pendekatan **search-first**, bukan dropdown yang memuat seluruh produk:

- Sales dapat mencari berdasarkan kode, nama baku, alias, kategori, merek, atau tipe motor yang kompatibel.
- Pencarian dimulai setelah beberapa karakter pertama dan hanya menampilkan hasil paling relevan dalam jumlah terbatas, dengan opsi melihat hasil berikutnya.
- Urutan kata yang berbeda tetap dapat menemukan produk yang sama, misalnya `karbu kagawa jupz` atau `kagawa jupz karburator`.
- Pencarian dapat mengenali singkatan dan kesalahan ejaan ringan berdasarkan alias serta aturan pencocokan yang telah disiapkan.
- Hasil pencarian menampilkan informasi pembeda yang cukup, seperti kode, nama lengkap, kategori, merek, motor yang kompatibel, dan satuan yang tersedia.
- Dropdown kategori, merek, dan motor disediakan sebagai filter opsional untuk mempersempit hasil, bukan sebagai daftar seluruh produk.
- Satu produk dapat memiliki beberapa label motor yang kompatibel.
- Setelah produk dipilih, dropdown satuan hanya menampilkan satuan yang berlaku untuk produk tersebut.
- Sistem menyediakan daftar barang yang baru digunakan, sering dipesan, atau favorit untuk mempercepat input berikutnya.
- Setelah satu barang ditambahkan, sales dapat langsung mencari barang berikutnya tanpa mengulang seluruh langkah dari awal.
- Nama produk pada order final harus berasal dari master barang; input bebas disimpan sebagai teks sumber atau catatan, bukan sebagai identitas produk final.
- Jika barang tidak ditemukan, sales dapat menandai kebutuhan penambahan master barang sesuai SOP tanpa memilih produk lain secara sembarangan.

Form harus mendukung penambahan dan penghapusan baris barang sebelum order dikonfirmasi.

### FR-02 — Copy-paste teks WhatsApp

**Prioritas:** P0

- Sales dapat menempelkan teks order yang terdiri dari satu atau beberapa baris.
- Sistem menyimpan teks asli.
- Sistem memungkinkan sales melihat kembali teks sumber dari halaman order.
- Sistem tidak membaca grup WhatsApp secara langsung pada MVP.

### FR-03 — Penyusunan draft oleh AI

**Prioritas:** P0

AI harus berupaya mengekstrak:

- BKL atau nama BKL yang perlu dicocokkan dengan master BKL.
- Nama barang.
- Jenis motor jika disebutkan atau dapat ditentukan dengan pasti dari produk terpilih.
- Quantity/jumlah.
- Satuan PCS/DUS atau satuan lain yang berlaku.
- Waktu kebutuhan.
- Indikasi urgensi normal/urgent per item; jika hanya tersedia urgensi pada level order, sistem menjadikannya usulan yang harus dikonfirmasi sales.
- Catatan khusus.

AI harus mampu menangani bahasa Indonesia informal, singkatan, kapitalisasi yang berbeda, dan variasi ejaan selama dapat dicocokkan dengan master barang secara memadai.

### FR-04 — Klarifikasi dan pencegahan tebakan

**Prioritas:** P0

- Data wajib yang kosong harus ditandai.
- AI mengajukan pertanyaan spesifik kepada sales jika informasi kurang.
- AI tidak boleh menebak jumlah atau satuan.
- Jika terdapat beberapa produk yang mungkin cocok, sales harus memilih dari kandidat yang ditampilkan.
- Jika produk tidak ditemukan, draft tidak dapat diproses otomatis sampai produk dipilih atau master barang dilengkapi oleh pihak berwenang.
- Dugaan duplikasi item harus ditampilkan kepada sales, bukan digabungkan secara diam-diam.
- Draft dengan ambiguitas yang belum diselesaikan tidak dapat menjadi order resmi.

### FR-05 — Konfirmasi sales

**Prioritas:** P0

- Sales melihat ringkasan order dalam bentuk daftar/tabel.
- Bagian hasil koreksi atau klarifikasi ditandai dengan jelas.
- Order resmi hanya dibuat setelah sales menekan tombol konfirmasi.
- Waktu konfirmasi dan identitas sales disimpan.

### FR-06 — Master barang dan alias

**Prioritas:** P0

Setiap barang sekurang-kurangnya memiliki:

- Kode barang, jika perusahaan menggunakannya.
- Nama baku.
- Alias atau singkatan yang biasa digunakan.
- Kategori.
- Merek dan varian/tipe jika relevan.
- Daftar tipe motor yang kompatibel; satu produk dapat memiliki lebih dari satu motor.
- Satuan yang didukung.
- Isi per dus/konversi satuan jika diperlukan.
- Lokasi atau aturan routing default.
- Status aktif/nonaktif.

Master barang harus mampu menampung ribuan produk tanpa memuat seluruh daftar sekaligus pada layar input. Data minimum untuk routing adalah identitas produk, nama baku, satuan, dan lokasi/aturan routing. Kategori, merek, motor kompatibel, dan alias dilengkapi untuk meningkatkan kemudahan pencarian.

Admin sistem dapat mengelola data ini tanpa mengubah order yang telah selesai. Jika perusahaan sudah memiliki master barang dalam Excel atau sistem lama, data tersebut sebaiknya menjadi bahan awal agar ribuan produk tidak dimasukkan satu per satu secara manual.

### FR-06A — Master BKL, username, email, dan role

**Prioritas:** P0

**Master BKL:**

- Sistem menyimpan kode BKL, nama BKL, status aktif, serta data pendukung seperti telepon, alamat, dan catatan jika diperlukan.
- Pengguna yang berwenang dapat menambahkan BKL baru.
- Sales memilih BKL menggunakan dropdown dengan pencarian/searchable select.
- BKL yang sudah pernah ditambahkan dapat langsung dipilih pada order berikutnya tanpa pengetikan ulang.
- Order menyimpan relasi ke BKL serta snapshot nama BKL pada saat order dibuat agar perubahan master tidak mengubah riwayat order lama.
- BKL yang nonaktif tidak dapat dipilih untuk order baru, tetapi tetap terlihat pada order lama.

**User dan role:**

- Setiap user memiliki `username`, `email`, dan `full_name`.
- Username dan email harus unik.
- Role menggunakan daftar role resmi, bukan teks bebas.
- Satu user dapat memiliki lebih dari satu role melalui relasi user-role jika dibutuhkan.
- Nama user dan role yang aktif tercatat pada tugas, oper/ambil alih, respons gudang, serta serah-terima.

### FR-07 — Nomor order dan riwayat

**Prioritas:** P0

- Sistem membuat nomor unik untuk setiap order.
- Nomor tidak berulang meskipun pengguna melakukan pengiriman ulang akibat gangguan jaringan.
- Sistem mencatat pembuat, waktu pembuatan, waktu konfirmasi, dan seluruh perubahan status.
- Order, tugas, dan permintaan tambahan dapat ditelusuri dari satu halaman detail.

### FR-08 — Routing eceran, dus, dan multi-lokasi

**Prioritas:** P0

- Satu order campuran dapat menghasilkan tugas eceran di A serta satu atau lebih tugas gudang yang pada awalnya diarahkan ke area C.
- Tugas dapat dipisahkan berdasarkan lokasi dan urgensi. Item urgent harus dapat dikerjakan segera tanpa menunggu item normal pada order yang sama.
- **Gudang C menjadi sumber utama untuk order/permintaan yang memang memerlukan pengambilan dari gudang. Gudang B menjadi sumber cadangan jika barang tidak tersedia atau tidak mencukupi di C.**
- Setiap tugas wajib memiliki lokasi sumber, lokasi tujuan jika diperlukan, serta PIC/kelompok petugas penerima.
- Area C harus dapat membedakan C1 dan C2 pada pengecekan, respons ketersediaan, serta instruksi pengambilan. Urutan pemeriksaan C1/C2 dan pembagian PIC-nya masih perlu dikonfirmasi.
- Jika barang tidak tersedia di C, PIC yang berwenang dapat memilih tindakan **Lempar ke Gudang B**. Apakah penerusan juga boleh dilakukan otomatis oleh sistem merupakan keputusan SOP yang masih perlu dikonfirmasi.
- Jika C hanya menyediakan sebagian jumlah, hanya jumlah kekurangan yang dilempar ke B, bukan seluruh jumlah order.
- Permintaan yang dilempar membawa nomor order induk, item, jumlah kebutuhan yang tersisa, satuan, prioritas, tenggat, dan alasan penerusan.
- PIC B menerima tugas baru pada daftar kerjanya dan memberikan respons ketersediaan dari B.
- Tugas C tidak dihapus setelah dilempar; statusnya menjadi **Diteruskan ke B** dan seluruh riwayat tetap dapat ditelusuri.
- Respons “tidak tersedia” di C tidak otomatis berarti barang habis di B atau habis secara keseluruhan.
- Pemisahan atau penerusan tugas tidak boleh memutuskan hubungan dengan order induk dan tidak boleh menghasilkan order customer ganda.

### FR-08A — Oper dan ambil alih pada level order atau item

**Prioritas:** P0; lokasi tujuan dan kewenangan detail perlu dikonfirmasi

Sistem menyediakan dua mekanisme pemindahan tanggung jawab:

**A. Oper**

- PIC yang sedang memegang tugas dapat mengoper **seluruh order yang masih terbuka** atau **salah satu item tertentu** kepada PIC/lokasi lain yang diizinkan.
- Sebelum konfirmasi, sistem menampilkan item, jumlah tersisa, lokasi/PIC asal, serta lokasi/PIC tujuan.
- Item yang sudah selesai atau sudah diterima di tujuan akhir tidak ikut ter-oper secara default.
- Jika hanya sebagian jumlah item yang dioper, sistem memisahkan jumlah yang tetap ditangani lokasi asal dan jumlah yang ditangani lokasi tujuan.
- Tujuan menerima notifikasi dan harus memberikan konfirmasi penerimaan sesuai SOP.
- Selama oper belum diterima, statusnya **Menunggu Penerimaan Oper** dan pihak asal serta tujuan tetap terlihat agar tanggung jawab tidak hilang.

**B. Ambil alih**

- PIC lain yang memiliki kewenangan dapat mengambil alih **seluruh order terbuka** atau **salah satu item** dari daftar tugas yang dapat diambil alih.
- Sistem menampilkan konfirmasi yang berisi pemilik saat ini, item, jumlah tersisa, dan lokasi yang akan mengambil alih.
- Setelah pengambilalihan dikonfirmasi, penanggung jawab aktif berubah ke PIC/lokasi baru dan PIC asal menerima pemberitahuan.
- Pengambilalihan tidak membuat order atau item baru; sistem hanya mencatat perpindahan kepemilikan tugas beserta riwayatnya.

Aturan bersama untuk oper dan ambil alih:

- Nomor order induk, prioritas, tenggat, teks sumber, dan catatan tetap sama.
- Sistem mencatat waktu, pelaku, PIC/lokasi asal, PIC/lokasi tujuan, cakupan order/item, jumlah yang dipindahkan, serta alasan/catatan.
- Item yang sama tidak boleh dikerjakan sebagai dua tugas aktif dengan kepemilikan yang sama; pembagian jumlah harus menghasilkan alokasi yang jelas.
- Pengguna lain hanya melihat satu penanggung jawab aktif untuk setiap alokasi tugas.
- Pemindahan tanggung jawab tidak sama dengan konfirmasi perpindahan fisik barang. Serah-terima fisik tetap dikonfirmasi secara terpisah.
- Lokasi tujuan yang diizinkan, apakah hanya C↔B atau juga C1↔C2 dan antar-PIC dalam satu lokasi, mengikuti SOP yang akan ditetapkan.

### FR-09 — Daftar tugas picker dan gudang

**Prioritas:** P0

Daftar tugas sekurang-kurangnya menampilkan:

- Nomor order/tugas.
- BKL atau konteks permintaan.
- Daftar barang dan jumlah.
- Prioritas.
- Waktu kebutuhan/tenggat.
- Status.
- Penanggung jawab/PIC.
- Lokasi sumber dan lokasi pengambilan.
- Indikator kendala.

Pengguna dapat menyaring berdasarkan status, prioritas, jadwal, jenis tugas, dan lokasi. PIC gudang secara default melihat tugas untuk lokasi yang menjadi tanggung jawabnya.

### FR-10 — Progres pengambilan

**Prioritas:** P0

- Petugas dapat menandai tugas diterima dan sedang dikerjakan.
- Petugas mengisi jumlah aktual yang berhasil diambil per item.
- Jumlah awal yang dipesan tidak tertimpa oleh jumlah aktual.
- Sistem menghitung kekurangan secara otomatis.

### FR-11 — Permintaan kekurangan oleh picker

**Prioritas:** P0

- Picker dapat membuat permintaan ke gudang dus langsung dari item yang kurang.
- Permintaan membawa produk, jumlah kebutuhan, satuan, order induk, prioritas, dan tenggat.
- Picker tidak perlu menghubungi admin untuk meneruskan permintaan.
- Respons gudang terlihat pada halaman order dan tugas picker.

### FR-12 — Permintaan stok pajangan non-order

**Prioritas:** P1; cakupan perlu dikonfirmasi

- Picker dapat membuat permintaan pengisian stok eceran/pajangan tanpa memilih order customer.
- Permintaan mendapatkan nomor dan riwayat sendiri.
- Permintaan dapat diproses menggunakan mekanisme respons gudang yang sama.

### FR-13 — Respons ketersediaan gudang per lokasi

**Prioritas:** P0

- Gudang dapat merespons per item, bukan hanya per order.
- Setiap respons wajib menyebutkan lokasi, yaitu B, C1, atau C2; respons untuk kebutuhan eceran di A juga mengikuti lokasi asalnya.
- Pilihan respons minimal mencakup **Ada di lokasi ini**, **Sebagian di lokasi ini**, dan **Tidak tersedia di lokasi ini**.
- Untuk status **Sebagian**, jumlah tersedia dan jumlah kurang wajib diisi.
- Status tidak tersedia di satu lokasi membuat tugas lokasi tersebut berkendala, tetapi tidak otomatis menyatakan stok habis secara keseluruhan.
- Jika PIC mengetahui barang tersedia di lokasi lain, PIC dapat mencatat informasi tersebut atau meneruskan tugas sesuai SOP yang disepakati.
- Gudang dapat menambahkan catatan serta titik pengambilan yang lebih spesifik.
- Semua respons diberi cap waktu, lokasi, dan nama pengguna/PIC.

### FR-14 — Siap diambil dan serah-terima

**Prioritas:** P0

- Gudang menandai barang siap diambil setelah persiapan selesai.
- Status **Siap Diambil** wajib menampilkan lokasi pengambilan secara spesifik: B, C1, atau C2.
- Pihak yang mengambil atau menerima dapat melakukan konfirmasi.
- Sistem mencatat waktu, lokasi asal, serta lokasi tujuan serah-terima.
- Jika barang memang harus dibawa ke A, penerimaan di A dikonfirmasi agar tim packing mengetahui barang sudah tiba.
- Riwayat dapat menjawab apakah barang masih tersedia, sedang disiapkan, sudah siap, sedang diambil, atau sudah diterima di tujuan.

### FR-15 — Notifikasi dan pengingat

**Prioritas:** P0 untuk notifikasi dalam aplikasi; P1 untuk WhatsApp

Notifikasi minimal dikirim untuk:

- Pertanyaan klarifikasi kepada sales.
- Tugas baru kepada picker/gudang.
- Tugas urgent.
- Permintaan kekurangan baru.
- Respons sebagian atau habis.
- Barang siap diambil.
- Tugas mendekati tenggat.
- Konfirmasi pengambilan/penerimaan.

Frekuensi pengingat harus dapat dikonfigurasi agar tidak menimbulkan terlalu banyak notifikasi.

### FR-16 — Dashboard dan pencarian

**Prioritas:** P0

Pengguna dapat mencari berdasarkan:

- Nomor order.
- BKL.
- Nama barang.
- Status.
- Prioritas.
- Tanggal kebutuhan.

Dashboard menampilkan order yang membutuhkan tindakan, tugas urgent, kendala stok, dan tugas yang mendekati tenggat sesuai peran pengguna.

### FR-17 — Status untuk admin nota

**Prioritas:** P0 untuk visibilitas; P1 untuk integrasi nota

- Admin nota dapat melihat order yang sudah siap atau memiliki kendala.
- Admin nota dapat melihat detail barang tanpa mengubah data operasional.
- Cara pencetakan atau integrasi dengan sistem nota lama ditentukan setelah sistem nota yang digunakan diketahui.

### FR-18 — Permintaan oleh packer

**Prioritas:** P1

- Packer dapat membuat permintaan kekurangan dari order yang sedang dipacking.
- Permintaan langsung diteruskan ke gudang sesuai aturan.
- Permintaan tetap terhubung dengan order induk.

### FR-19 — Perubahan dan pembatalan order

**Prioritas:** P1

- Perubahan setelah order dikonfirmasi harus tercatat sebagai revisi.
- Pihak yang sedang menyiapkan barang harus menerima pemberitahuan.
- Pembatalan atau perubahan setelah pengambilan dimulai memerlukan aturan khusus yang akan ditentukan.

---

## 11. Contoh kebutuhan pemrosesan AI

### 11.1 Contoh input

> Karburator Kagawa Jupz 1 dus

### 11.2 Hasil yang diharapkan

| Field | Nilai |
|---|---|
| Nama barang | Karburator Kagawa Jupz |
| Kategori | Karburator |
| Merek | Kagawa |
| Tipe/varian | Jupz |
| Jumlah | 1 |
| Satuan | Dus |
| Routing awal | Gudang dus, jika sesuai master barang |

Jika potongan teks hanya berisi kalimat tersebut, AI masih harus memperoleh **BKL** dan **waktu kebutuhan** dari bagian chat lain atau bertanya kepada sales. Jika BKL sudah terdaftar, sales cukup memilihnya dari hasil pencocokan.

### 11.3 Contoh alias master barang

- Karburator Kagawa Jupz.
- Karbu Kagawa Jupz.
- Kagawa Jupz.

Alias di atas merupakan contoh rancangan. Daftar final harus dibangun dari penulisan nyata yang digunakan sales.

### 11.4 Aturan contoh

- AI tidak boleh mengubah `1 dus` menjadi `1 pcs`.
- AI tidak boleh mengarang isi per dus.
- Jika `Jupz` memiliki lebih dari satu produk yang cocok, sales harus memilih produk yang dimaksud.
- Jika order eceran perlu dipasok dalam dus utuh, konversi dan aturan pembulatan harus mengikuti keputusan perusahaan.

---

## 12. Aturan bisnis

1. Tidak ada persetujuan admin pencatat dalam alur order normal.
2. Order dari teks AI menjadi resmi setelah dikonfirmasi sales.
3. Data ambigu tidak boleh diteruskan sebagai order final.
4. Setiap order resmi memiliki satu nomor induk.
5. Tugas eceran dan dus harus tetap terhubung ke order induk.
6. Jumlah yang dipesan, jumlah berhasil diambil, jumlah tersedia, dan jumlah kurang disimpan sebagai data yang berbeda.
7. Permintaan tambahan tidak boleh menghapus atau menimpa jumlah order awal.
8. Permintaan tambahan dari item urgent otomatis berstatus urgent. Jika permintaan tambahan tidak terkait item tertentu, urgensi mengikuti konteks request yang dipilih.
9. **Ada di gudang** tidak sama dengan **Siap diambil**.
10. Respons **Sebagian di Lokasi Ini** atau **Tidak Tersedia di Lokasi Ini** membuat tugas terkait berstatus **Ada Kendala** sampai diselesaikan sesuai kebijakan perusahaan. Status keseluruhan order mempertimbangkan kemungkinan barang tersedia di lokasi lain.
11. Order tidak otomatis dianggap lengkap selama masih terdapat tugas atau kekurangan yang belum selesai.
12. Keputusan menjalankan order sebagian mengikuti kebijakan yang masih harus ditentukan.
13. Setiap perubahan status mencatat pengguna dan waktu.
14. Jadwal cutoff untuk persiapan order besok pagi harus dapat dikonfigurasi.
15. Status habis pada MVP merupakan respons ketersediaan fisik untuk permintaan tersebut, bukan jaminan sinkronisasi stok akuntansi atau stok real-time.
16. AI tidak boleh mengganti barang dengan produk alternatif tanpa keputusan pengguna yang berwenang.
17. Gudang C adalah tujuan utama permintaan gudang; gudang B adalah cadangan ketika C tidak dapat memenuhi seluruh atau sebagian kebutuhan.
18. Penerusan dari C ke B hanya membawa jumlah kebutuhan yang belum terpenuhi.
19. Penerusan mempertahankan order induk, prioritas, tenggat, dan seluruh riwayat serta tidak membuat order customer baru.
20. Selama menunggu respons B setelah diteruskan dari C, order tetap berstatus diproses/diteruskan dan belum boleh dinyatakan habis secara keseluruhan.
21. Sistem tidak boleh memantulkan tugas antara C dan B secara otomatis tanpa batas. Jika B juga tidak dapat memenuhi, penanganan mengikuti SOP kendala stok.
22. Oper dan ambil alih dapat dilakukan pada level seluruh order terbuka atau item tertentu sesuai kewenangan pengguna.
23. Item yang sudah selesai/diterima tidak ikut dipindahkan secara default.
24. Oper atau ambil alih sebagian jumlah hanya memindahkan jumlah tersisa yang dipilih dan menghasilkan alokasi tanggung jawab yang jelas.
25. Setiap alokasi tugas hanya memiliki satu penanggung jawab aktif. Selama oper belum diterima, sumber dan tujuan harus sama-sama terlihat pada status **Menunggu Penerimaan Oper**.
26. Oper dan ambil alih tidak menghapus riwayat, tidak mengubah jumlah order awal, dan tidak menghasilkan order customer baru.
27. Perpindahan tanggung jawab dan perpindahan fisik barang adalah dua peristiwa berbeda yang masing-masing harus tercatat.
28. Order final harus menggunakan BKL dari master; sales tidak perlu mengetik ulang nama BKL yang sudah terdaftar.
29. Satu order dapat memiliki banyak item melalui `ORDER_ITEMS`. Setiap item memiliki nama barang, jenis motor jika relevan, quantity, satuan, dan urgensi sendiri.
30. Urgensi utama tersimpan per item. Order ditampilkan urgent jika minimal satu item urgent, tetapi item normal lainnya tidak otomatis berubah menjadi urgent.
31. Satuan item harus sesuai dengan satuan yang diizinkan pada master produk, dan jenis motor harus sesuai dengan kompatibilitas produk jika diisi.
32. Username dan email setiap user harus unik; role berasal dari daftar role resmi.

---

## 13. Model status

### 13.1 Status order induk

| Status | Arti |
|---|---|
| **Draft AI** | Teks sudah dibaca, tetapi order belum dikonfirmasi sales. |
| **Perlu Klarifikasi** | Ada data wajib yang kurang atau meragukan. |
| **Diproses** | Order sudah resmi dan tugas sedang berjalan. |
| **Ada Kendala** | Terdapat kekurangan, barang habis, atau masalah lain yang perlu ditangani. |
| **Siap Sebagian** | Sebagian tugas/barang sudah siap, tetapi order belum lengkap. |
| **Siap** | Seluruh kebutuhan telah siap sesuai aturan kelengkapan. |
| **Selesai** | Proses yang menjadi cakupan sistem telah selesai. |
| **Dibatalkan — P1** | Order dibatalkan sesuai aturan yang berlaku. |

### 13.2 Status tugas

- Menunggu respons.
- Diterima.
- Sedang disiapkan.
- Diteruskan dari C ke B.
- Menunggu penerimaan oper.
- Menunggu respons gudang tujuan.
- Sudah dioper/diambil alih pada riwayat tugas asal.
- Siap diambil.
- Sudah diambil/diterima.
- Selesai.
- Ada kendala.

### 13.3 Status ketersediaan per item dan lokasi

- Belum direspons oleh PIC lokasi.
- Ada di lokasi ini.
- Tersedia sebagian di lokasi ini.
- Tidak tersedia di lokasi ini.
- Diteruskan ke lokasi lain, jika alur penerusan diizinkan.
- Sudah disiapkan sesuai jumlah respons.

Setiap status ketersediaan harus disertai lokasi. “Tidak tersedia di B” tidak sama dengan “Habis di seluruh gudang”. Status keseluruhan harus dihitung dari kondisi item/tugas di semua lokasi dan tidak hanya bergantung pada satu pilihan status umum.

---

## 14. Kebutuhan tampilan dan pengalaman pengguna

### 14.1 Prinsip umum

- Mobile-first karena sales dan petugas kemungkinan besar menggunakan HP.
- Bahasa antarmuka menggunakan Bahasa Indonesia yang sederhana.
- Tombol utama besar dan mudah digunakan.
- Status tidak hanya dibedakan melalui warna, tetapi juga melalui teks/ikon.
- Order urgent dan kendala stok harus terlihat jelas.
- Pengguna tidak perlu memahami istilah teknis AI.

### 14.2 Halaman sales

- Daftar order milik sales.
- Tombol **Input Manual**.
- Dropdown BKL dengan pencarian serta tombol tambah BKL bagi pengguna yang berwenang.
- Kolom pencarian pintar sebagai cara utama memilih barang.
- Pilihan jenis motor, quantity, satuan PCS/DUS, dan urgensi pada setiap baris item.
- Filter opsional berupa kategori, merek, dan motor kompatibel.
- Hasil pencarian terbatas dan bertahap, bukan dropdown berisi ribuan produk.
- Daftar barang terbaru, sering dipesan, dan favorit.
- Tombol **Tempel Chat WhatsApp**.
- Area teks untuk chat mentah.
- Preview hasil AI dalam bentuk tabel.
- Penanda field yang kurang/meragukan.
- Konfirmasi akhir.
- Detail status order beserta teks sumber dan riwayat.

### 14.3 Halaman picker eceran

- Daftar tugas berdasarkan prioritas dan tenggat.
- Detail barang dan jumlah.
- Input jumlah berhasil diambil.
- Tombol permintaan ke gudang dus.
- Status respons gudang per item.

### 14.4 Halaman gudang dus

- Daftar tugas dan permintaan tambahan.
- Penanda urgent dan tenggat.
- Tombol **Diterima** dan **Sedang Disiapkan**.
- Respons ketersediaan per item.
- Input jumlah tersedia/kurang.
- Tombol **Siap Diambil**.
- Riwayat serah-terima.

### 14.5 Halaman admin sistem

- Master barang dan alias.
- Satuan dan konversi.
- Aturan routing.
- Pengguna dan peran.
- Cutoff dan pengingat.
- Audit aktivitas.

---

## 15. Kebutuhan nonfungsional

### 15.1 Kemudahan penggunaan

- Sales harus dapat membuat order sederhana dengan sedikit langkah.
- Petugas gudang harus dapat merespons ketersediaan tanpa mengetik panjang.
- Input jumlah dan satuan harus sulit tertukar.

### 15.2 Kinerja

- Dalam kondisi normal, routing dan pembuatan tugas terjadi segera setelah konfirmasi sales.
- Target waktu pemrosesan draft AI untuk teks order normal perlu diuji; target awal yang disarankan adalah tidak lebih dari 15 detik, di luar kebutuhan klarifikasi.
- Daftar tugas utama harus tetap cepat dibuka melalui perangkat HP.
- Pencarian pada master berisi ribuan barang harus menampilkan hasil pertama dengan target awal maksimal 1–2 detik dalam kondisi jaringan dan sistem normal.
- Sistem tidak boleh memuat seluruh ribuan barang ke layar sekaligus; hasil ditampilkan secara terbatas dan bertahap.

### 15.3 Keandalan

- Gangguan jaringan atau pengulangan permintaan tidak boleh menghasilkan order ganda.
- Perubahan status tidak boleh hilang tanpa pesan kesalahan yang jelas.
- Sistem perlu memiliki pencadangan data dan prosedur pemulihan.

### 15.4 Keamanan dan privasi

- Setiap pengguna memiliki akun sendiri.
- Hak akses dibatasi berdasarkan peran.
- Data customer dan chat sumber hanya dapat diakses oleh pihak yang berwenang.
- Kredensial dan data sensitif tidak boleh ditampilkan pada log umum.
- Aktivitas penting harus memiliki audit trail.

### 15.5 Waktu dan lokalisasi

- Istilah relatif seperti “besok pagi” harus dihitung berdasarkan zona waktu dan jam operasional kantor yang dikonfigurasi.
- Hasil konversi tanggal harus terlihat pada ringkasan sebelum dikonfirmasi sales.

---

## 16. Kriteria penerimaan MVP

MVP dianggap memenuhi kebutuhan inti apabila skenario berikut berhasil dalam pengujian:

1. **Input manual dus**  
   Sales membuat order 1 dus dan sistem langsung membuat tugas gudang dus tanpa admin.

2. **Copy-paste contoh barang**  
   Sales menempelkan `Karburator Kagawa Jupz 1 dus`; AI mengenali barang, jumlah 1, dan satuan dus. BKL/jadwal diminta jika belum tersedia.

3. **Order campuran**  
   Satu order berisi barang dus dan eceran; sistem membuat dua tugas yang tetap terhubung ke satu nomor order.

4. **Satuan ambigu**  
   Jika teks tidak menjelaskan dus atau pcs, sistem tidak menebak dan meminta sales memilih.

5. **Nama barang mirip**  
   Jika terdapat beberapa kandidat produk, sales memilih produk sebelum order dikirim.

6. **Tidak ada admin pengecek**  
   Setelah konfirmasi sales, tugas langsung muncul kepada picker/gudang tanpa persetujuan admin.

7. **Kekurangan eceran**  
   Picker memasukkan jumlah aktual yang kurang dari permintaan; sistem menghitung selisih dan membuat permintaan ke gudang dus.

8. **Prioritas diwariskan**  
   Permintaan tambahan dari order urgent tetap berstatus urgent dan memiliki tenggat yang sama.

9. **Respons gudang per item dan lokasi**  
    PIC B dapat menandai satu item tersedia di B, sedangkan PIC C1 dapat memberi respons berbeda untuk item lain dalam order yang sama.

10. **Ketersediaan sebagian**  
    Gudang wajib mengisi jumlah tersedia dan jumlah kurang ketika memilih status Sebagian di Lokasi Ini.

11. **Perbedaan ada dan siap**  
    Status Ada di Lokasi Ini tidak secara otomatis mengubah barang menjadi Siap Diambil.

12. **Kendala lokal tidak menjadi kendala global**  
    Jika B memilih Tidak Tersedia di Lokasi Ini, sistem tidak menyatakan barang habis di C1/C2. Tugas B berkendala dan penanganan selanjutnya mengikuti SOP.

13. **Lokasi pengambilan spesifik**  
    Status Siap Diambil menampilkan apakah barang harus diambil dari B, C1, atau C2 sehingga petugas tidak datang ke gudang yang salah.

14. **Kesiapan keseluruhan**  
    Order tidak ditandai Siap selama masih ada tugas atau permintaan kekurangan yang belum selesai di salah satu lokasi.

15. **Serah-terima**  
    Waktu, pengguna, lokasi asal, dan lokasi tujuan pada konfirmasi pengambilan/penerimaan tercatat.

16. **Audit dan teks sumber**  
    Pengguna berwenang dapat membuka teks WhatsApp asli serta riwayat perubahan dari halaman order.

17. **Pencegahan duplikasi**  
    Pengulangan submit akibat gangguan jaringan tidak membuat dua order resmi dengan isi yang sama.

18. **Penerusan C ke B**  
    Ketika C menyatakan barang tidak tersedia, PIC dapat memilih Lempar ke Gudang B. PIC B menerima tugas dengan order induk, prioritas, dan tenggat yang sama, sedangkan riwayat C tetap tersimpan.

19. **Penerusan kekurangan sebagian**  
    Jika dari kebutuhan 10 dus hanya 6 dus tersedia di C, sistem hanya meneruskan sisa 4 dus ke B dan tetap menyimpan hasil ketersediaan 6 dus di C.

20. **Kendala setelah B**  
    Jika B juga tidak dapat memenuhi kebutuhan, order ditandai Ada Kendala dan sistem tidak melempar tugas kembali ke C secara otomatis.

21. **Oper seluruh order**  
    PIC dapat mengoper seluruh item/tugas yang masih terbuka. Item selesai tidak ikut berpindah, dan status Menunggu Penerimaan Oper terlihat sampai tujuan menerima.

22. **Oper satu item**  
    PIC dapat memindahkan hanya satu item. Item lain tetap pada pemilik semula dan order induk tidak berubah.

23. **Ambil alih**  
    PIC berwenang dapat mengambil alih order/item. Setelah konfirmasi, penanggung jawab aktif berubah dan PIC asal mendapatkan pemberitahuan.

24. **Oper sebagian jumlah**  
    Jika hanya sebagian jumlah item yang dioper, sistem mencatat alokasi jumlah untuk masing-masing lokasi tanpa menduplikasi total kebutuhan.

25. **BKL dipilih kembali**  
    Setelah BKL ditambahkan ke master, sales dapat memilihnya pada order baru melalui pencarian tanpa mengetik ulang nama BKL.

26. **Item order lengkap**  
    Satu order dapat memiliki beberapa item yang masing-masing menyimpan nama barang, jenis motor jika relevan, quantity, PCS/DUS, dan urgensi. Satuan yang tidak berlaku untuk produk tidak dapat dipilih.

27. **Urgensi campuran**  
    Jika satu order berisi item normal dan urgent, item urgent dapat diproses sebagai tugas urgent tanpa mengubah item normal lainnya, sedangkan ringkasan order menunjukkan adanya kebutuhan urgent.

---

## 17. Di luar cakupan MVP

- Membaca dan memahami seluruh percakapan grup WhatsApp secara otomatis.
- Mengirim order tanpa konfirmasi sales ketika hasil AI masih ambigu.
- Menentukan pengganti barang secara otomatis.
- Sistem stok gudang real-time.
- Sistem akuntansi, penagihan, dan pembayaran.
- Sistem purchasing atau pembelian otomatis ketika stok habis.
- Manajemen pengiriman dan rute kendaraan.
- CRM customer yang lengkap.
- Integrasi nota sebelum sistem dan format nota yang ada diketahui.
- Barcode/QR dan otomasi perangkat keras.

---

## 18. Asumsi dan dependensi

1. Sales bersedia melakukan satu kali konfirmasi terhadap ringkasan AI.
2. Perusahaan menyediakan atau menyusun master barang yang cukup lengkap.
3. Nama alias yang sering digunakan sales dikumpulkan dari contoh order nyata.
4. Picker dan petugas gudang memperbarui kondisi fisik barang di sistem.
5. Hak akses dan penanggung jawab setiap area ditunjuk oleh perusahaan.
6. Jadwal cutoff dan SLA urgent ditentukan oleh perusahaan.
7. Perangkat dan kualitas internet di setiap lokasi perlu diperiksa sebelum menentukan kebutuhan mode offline.
8. Struktur operasional mencakup lokasi A, gudang B, serta area C dengan dua sub-lokasi C1 dan C2. Setiap area memiliki PIC, tetapi pembagian PIC khusus C1/C2 serta aturan routing antar-lokasi masih perlu dikonfirmasi.
9. Proses nota yang berjalan saat ini tetap digunakan sampai integrasi pada fase berikutnya diputuskan.

---

## 19. Tahapan yang disarankan

### Fase 0 — Validasi sebelum desain detail

- Mengumpulkan contoh chat order nyata dan variasi penulisannya.
- Menyusun master barang, satuan, alias, konversi, dan routing.
- Menentukan aturan barang habis dan order sebagian.
- Menentukan cutoff, SLA urgent, dan penanggung jawab eskalasi.
- Menyamakan SOP bahwa sistem menjadi sumber status resmi.

### Fase 1 — MVP

- Input manual dan copy-paste WhatsApp.
- AI draft, klarifikasi, dan konfirmasi sales.
- Order induk serta routing eceran/dus.
- Daftar tugas, permintaan kekurangan, respons gudang, dan status.
- Notifikasi internal, dashboard, serah-terima, dan audit.

### Fase 2 — Perluasan operasional

- Permintaan packer dan stok pajangan non-order.
- Notifikasi WhatsApp dan eskalasi.
- Integrasi nota.
- Laporan operasional.

### Fase 3 — Otomatisasi lanjutan

- Stok real-time dan reservasi.
- Barcode/QR.
- Integrasi purchasing.
- Bot WhatsApp terpandu.

---

## 20. Pertanyaan terbuka / TBD

Keputusan berikut masih diperlukan sebelum PRD dianggap final:

1. **Isi dan satuan barang**  
   Karburator Kagawa Jupz satu dus berisi berapa pcs? Apakah barang tersebut juga dapat dipesan eceran?

2. **Jenis permintaan picker eceran**  
   Apakah picker membutuhkan kedua jenis permintaan berikut?
   - Kekurangan untuk order customer.
   - Pengisian stok pajangan yang tidak terkait order tertentu.

3. **Satuan pasokan gudang**  
   Jika picker membutuhkan barang eceran, apakah gudang mengirim pcs sesuai jumlah atau dus utuh?

4. **Aturan pembulatan**  
   Jika kebutuhan eceran harus dipasok dalam dus utuh, bagaimana aturan pembulatan dan pencatatan kelebihannya?

5. **Barang habis**  
   Siapa yang memutuskan tindakan berikutnya: sales, admin nota, penanggung jawab operasional, atau pihak lain?

6. **Order sebagian**  
   Apakah order boleh tetap dijalankan ketika hanya sebagian barang tersedia? Jika boleh, siapa yang memberikan keputusan?

7. **Cutoff normal**  
   Jam berapa batas order normal untuk persiapan keesokan pagi?

8. **SLA urgent**  
   Berapa menit batas maksimal gudang harus merespons order urgent?

9. **Eskalasi**  
   Siapa yang menerima eskalasi jika gudang atau picker tidak merespons?

10. **Nota**  
    Sistem apa yang saat ini digunakan admin untuk membuka/mencetak nota? Apakah data order harus terintegrasi atau cukup dilihat dari sistem baru?

11. **Perangkat dan jaringan**  
    Perangkat apa yang digunakan sales, picker, gudang, dan admin? Apakah internet stabil di seluruh lokasi?

12. **PIC di area C**  
    Apakah dua gudang di C dikoordinasikan oleh satu PIC, atau C1 dan C2 memiliki PIC masing-masing?

13. **Lokasi penyimpanan barang**  
    Apakah setiap barang memiliki lokasi tetap di A, B, C1, atau C2, atau lokasi penyimpanannya dapat berubah dan satu barang dapat berada di beberapa gudang?

14. **Pemeriksaan internal area C**  
    Jika barang tidak tersedia di C1, apakah harus diperiksa atau dilempar dahulu ke C2 sebelum permintaan dapat dilempar ke B? Bagaimana pembagian tanggung jawabnya?

15. **Cara melempar dari C ke B**  
    Apakah penerusan selalu dilakukan melalui tombol oleh PIC C, atau sistem boleh otomatis melempar setelah C menyatakan tidak tersedia? Siapa saja yang berwenang melakukan tindakan ini?

16. **Konsolidasi di A**  
    Apakah seluruh barang dari B/C harus diterima di A sebelum nota dan packing dapat diproses? Bagaimana jika order dijalankan sebagian?

17. **Barang tidak tersedia di C dan B**  
    Jika kebutuhan juga tidak dapat dipenuhi oleh B, siapa yang menentukan tindakan berikutnya dan apakah sales perlu menerima eskalasi?

18. **Perubahan order**  
    Bagaimana aturan jika sales menambah, mengurangi, atau membatalkan order setelah tugas sudah dikirim?

19. **Tujuan oper dan ambil alih**  
    Apakah fitur ini hanya digunakan antara C dan B, juga antara C1 dan C2, atau juga untuk memindahkan tugas antarorang dalam gudang/lokasi yang sama?

20. **Kewenangan dan penerimaan**  
    Siapa yang boleh mengoper atau mengambil alih? Apakah penerima oper wajib menekan Terima, dapat menolak, dan apakah PIC A/penanggung jawab operasional boleh memindahkan tugas pihak lain?

---

## 21. Keputusan inti yang sudah tercakup dalam draft

- User memiliki username, email, nama lengkap, dan role resmi; satu user dapat memiliki lebih dari satu role jika diperlukan.
- BKL menjadi master data yang dapat ditambahkan dan dipilih kembali pada order sehingga sales tidak perlu mengetik nama BKL berulang kali.
- Satu order memiliki banyak item melalui `ORDER_ITEMS`; setiap item menyimpan nama barang, jenis motor jika relevan, quantity, satuan PCS/DUS, dan urgensi.
- Urgensi tersimpan per item dan ringkasan order menunjukkan urgent jika ada minimal satu item urgent.
- Sales dapat menggunakan input manual maupun copy-paste chat WhatsApp.
- Master barang dapat berisi ribuan produk sehingga input manual menggunakan pencarian pintar; dropdown kategori, merek, dan motor hanya menjadi filter opsional.
- AI menyusun teks menjadi daftar order terstruktur.
- Sales, bukan admin, mengonfirmasi hasil akhir AI.
- Tidak ada pemeriksaan rutin oleh admin pencatat.
- Order otomatis dipisahkan menjadi tugas eceran dan dus serta perlu dikelompokkan berdasarkan lokasi pengambilan.
- Struktur lokasi terdiri dari A sebagai lokasi packing/eceran/admin, gudang B yang berdekatan, dan area C yang memiliki dua gudang C1 serta C2.
- Setiap lokasi memiliki PIC yang berkomunikasi dengan lokasi lain; tugas dan riwayat harus mencatat PIC serta lokasi terkait.
- Permintaan gudang masuk ke C terlebih dahulu; jika C tidak dapat memenuhi seluruh atau sebagian kebutuhan, sisa kebutuhan dapat dilempar ke B tanpa membuat order baru.
- Seluruh order terbuka atau salah satu itemnya dapat **dioper oleh pemilik tugas** maupun **diambil alih oleh PIC lain yang berwenang**, dengan riwayat dan penanggung jawab aktif yang jelas.
- Picker eceran dapat membuat permintaan barang yang dibutuhkan.
- Gudang merespons ketersediaan per item dan per lokasi.
- Status **Ada di Lokasi Ini**, **Sebagian**, **Tidak Tersedia di Lokasi Ini**, dan **Siap Diambil** harus dibedakan; status siap wajib menyebutkan lokasi pengambilan.
- Semua tugas dan permintaan tambahan tetap terhubung ke order induk.
- Order normal dan urgent ditangani dengan prioritas serta tenggat yang jelas.

---

## 22. Dokumen terkait

- ERD konseptual: `C:\Users\wendy\ERD-sistem-order-sales-gudang.md`
- ERD drawDB versi sederhana: `C:\Users\wendy\sistem-order-sales-gudang.ddb`
- Panduan drawDB: `C:\Users\wendy\DRAWDB-sistem-order-sales-gudang.md`
- Roadmap pengerjaan: `C:\Users\wendy\ROADMAP-sistem-order-sales-gudang.md`

---

## 23. Keputusan stack teknologi

Stack berikut telah dipilih untuk proyek:

| Bagian | Teknologi yang dipilih |
|---|---|
| Frontend | React + Vite + TypeScript |
| Routing halaman | TanStack Router |
| Pengambilan dan pembaruan data API | TanStack Query |
| Backend/API | Hono di Node.js |
| Database | PostgreSQL |
| Akses database | Drizzle ORM |
| Validasi input | Zod |
| Tampilan HP | Web app mobile-first dengan PWA |
| Pengujian | Vitest dan Playwright |

Keputusan arsitektur awal:

- Menggunakan satu web app, satu Hono API, dan satu database PostgreSQL; tidak menggunakan microservices.
- PWA bersifat online-first. Mode offline untuk aksi penting dirancang terpisah berdasarkan hasil pemeriksaan jaringan.
- TanStack Query memperbarui data setelah aksi pengguna dan secara berkala. SSE dapat ditambahkan kemudian jika pembaruan seketika dibutuhkan.
- Parser WhatsApp berjalan di backend Hono. Parser berbasis aturan atau AI dapat digunakan sesuai hasil pengujian contoh order; AI tidak wajib.
- Oper, ambil alih, pembagian jumlah, dan perubahan penanggung jawab wajib menggunakan transaksi database serta penguncian atau pemeriksaan versi untuk mencegah konflik antar-PIC.
- Hak akses role wajib diperiksa di backend, bukan hanya disembunyikan pada tampilan.
- Aplikasi Android/iOS terpisah tidak dikerjakan pada versi awal.

---

**Catatan akhir:** Draft ini mendefinisikan kebutuhan produk, aturan operasional, dan keputusan stack. Desain visual final serta implementasi belum dikerjakan. Bagian TBD perlu diputuskan terlebih dahulu agar rancangan layar dan SOP tidak dibuat berdasarkan asumsi yang salah.
