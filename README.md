# To-Do App Indah

Aplikasi pencatat tugas kuliah berbasis Expo dan React Native dengan tampilan bertema soft pink. Data tugas tersimpan secara lokal di perangkat, sehingga tetap tersedia setelah aplikasi ditutup atau dibuka kembali.

## Tampilan Aplikasi

<p align="center">
  <img src="assets/screenshots/todoapp-preview.png" alt="Tampilan aplikasi To-Do App Indah" width="390">
</p>

Aplikasi menampilkan ringkasan tugas yang belum selesai dan sudah selesai, form penambahan tugas dengan pilihan tenggat dan mata kuliah, filter mata kuliah, serta daftar tugas beserta status tenggatnya.

## Fitur

- Menambah dan menghapus tugas
- Menandai tugas sebagai belum selesai atau selesai
- Memilih mata kuliah untuk setiap tugas
- Menentukan tenggat dalam format `DD/MM/YYYY`
- Pintasan tenggat untuk hari ini, besok, dan tujuh hari ke depan
- Menandai tenggat yang sudah lewat atau mendekati hari ini
- Mengurutkan tugas berdasarkan tenggat terdekat
- Memfilter tugas berdasarkan mata kuliah
- Menyimpan data secara otomatis dengan AsyncStorage

## Teknologi

- Expo
- React Native
- React
- AsyncStorage

Versi utama yang digunakan:

- Expo `~58.1.3`
- React `19.3.0`
- React Native `0.88.2`
- AsyncStorage `2.2.0`

## Persyaratan

- Node.js versi yang mendukung Expo
- npm
- Expo CLI melalui paket Expo
- Expo Go atau emulator Android/iOS

## Instalasi

Clone repository:

```bash
git clone https://github.com/20242010001-blip/To-Do-App-Indah.git
cd To-Do-App-Indah
```

Instal dependensi:

```bash
npm install
```

## Menjalankan Aplikasi

Mulai server Expo:

```bash
npx expo start
```

Kemudian:

- Tekan `a` untuk membuka aplikasi di emulator Android
- Tekan `i` untuk membuka aplikasi di simulator iOS
- Tekan `w` untuk menjalankan versi web
- Pindai QR code dengan Expo Go pada perangkat fisik

Untuk Android secara langsung:

```bash
npm run android
```

## Struktur Project

```text
.
├── App.js          # Tampilan dan seluruh logika aplikasi
├── index.js        # Titik masuk Expo
├── app.json        # Konfigurasi Expo
├── assets/         # Ikon dan aset aplikasi
├── package.json    # Dependensi dan script
└── README.md
```

## Penyimpanan Data

Data tugas disimpan pada perangkat melalui `@react-native-async-storage/async-storage` dengan kunci `daftar-tugas-v2`. Menghapus data aplikasi atau menghapus instalasi akan menghapus data tugas yang tersimpan.

## Lisensi

Repository menyertakan lisensi MIT dari Expo/650 Industries, Inc. dalam file [LICENSE](LICENSE).
