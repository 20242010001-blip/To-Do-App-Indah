import { useEffect, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KUNCI = 'daftar-tugas-v2';

const MATKUL = [
  'Pemrograman Mobile',
  'Teknologi Keuangan',
  'Analitika Data',
  'Kewirausahaan',
  'Metodologi Penelitian',
  'Bahasa Indonesia',
  'Cloud System',
  'Komunikasi Bisnis',
];

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ---------- Helper tanggal ----------

// Ubah angka yang diketik jadi format DD/MM/YYYY otomatis.
function formatInputTanggal(teks) {
  const angka = teks.replace(/\D/g, '').slice(0, 8);
  if (angka.length <= 2) return angka;
  if (angka.length <= 4) return `${angka.slice(0, 2)}/${angka.slice(2)}`;
  return `${angka.slice(0, 2)}/${angka.slice(2, 4)}/${angka.slice(4)}`;
}

// "DD/MM/YYYY" -> "YYYY-MM-DD" (null kalau tidak valid)
function keIso(teks) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(teks);
  if (!m) return null;
  const [, d, b, y] = m.map(Number);
  const tgl = new Date(y, b - 1, d);
  if (tgl.getFullYear() !== y || tgl.getMonth() !== b - 1 || tgl.getDate() !== d) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

// Date -> "DD/MM/YYYY" (untuk tombol pintasan)
function keInput(tgl) {
  const d = String(tgl.getDate()).padStart(2, '0');
  const b = String(tgl.getMonth() + 1).padStart(2, '0');
  return `${d}/${b}/${tgl.getFullYear()}`;
}

function tambahHari(n) {
  const t = new Date();
  t.setDate(t.getDate() + n);
  return t;
}

// "YYYY-MM-DD" -> "20 Des 2026"
function tampilTanggal(iso) {
  const [y, b, d] = iso.split('-').map(Number);
  return `${d} ${BULAN[b - 1]} ${y}`;
}

// Selisih hari dari hari ini: negatif = sudah lewat.
function selisihHari(iso) {
  const [y, b, d] = iso.split('-').map(Number);
  const target = new Date(y, b - 1, d);
  const sekarang = new Date();
  const hariIni = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate());
  return Math.round((target - hariIni) / 86400000);
}

// Teks + status warna untuk label tenggat.
function infoTenggat(iso, selesai) {
  const tgl = tampilTanggal(iso);
  if (selesai) return { teks: `Tenggat ${tgl}`, status: 'normal' };
  const s = selisihHari(iso);
  if (s < 0) return { teks: `Tenggat ${tgl} · terlambat ${-s} hari`, status: 'telat' };
  if (s === 0) return { teks: `Tenggat ${tgl} · hari ini`, status: 'dekat' };
  if (s === 1) return { teks: `Tenggat ${tgl} · besok`, status: 'dekat' };
  if (s <= 3) return { teks: `Tenggat ${tgl} · ${s} hari lagi`, status: 'dekat' };
  return { teks: `Tenggat ${tgl} · ${s} hari lagi`, status: 'normal' };
}

export default function App() {
  const [teks, setTeks] = useState('');
  const [tenggat, setTenggat] = useState('');   // isi kolom tenggat (DD/MM/YYYY)
  const [galat, setGalat] = useState('');       // pesan kesalahan tanggal
  const [tugas, setTugas] = useState([]);
  const [siap, setSiap] = useState(false);
  const [matkulPilih, setMatkulPilih] = useState(MATKUL[0]);
  const [filter, setFilter] = useState('Semua');
  const [tab, setTab] = useState('belum');

  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) setTugas(JSON.parse(data));
      } catch (e) {
        console.log('Gagal memuat data', e);
      }
      setSiap(true);
    }
    muat();
  }, []);

  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify(tugas)).catch((e) =>
      console.log('Gagal menyimpan data', e)
    );
  }, [tugas, siap]);

  function tambah() {
    const bersih = teks.trim();
    if (bersih === '') return;

    // Tenggat boleh kosong, tapi kalau diisi harus tanggal yang valid.
    let iso = null;
    if (tenggat !== '') {
      iso = keIso(tenggat);
      if (!iso) {
        setGalat('Tanggal tidak valid. Gunakan format DD/MM/YYYY, contoh 25/12/2026.');
        return;
      }
    }

    const baru = {
      id: Date.now().toString(),
      judul: bersih,
      matkul: matkulPilih,
      tenggat: iso,
      selesai: false,
    };
    setTugas([baru, ...tugas]);
    setTeks('');
    setTenggat('');
    setGalat('');
    setTab('belum');
  }

  function centang(id) {
    setTugas(tugas.map((t) => (t.id === id ? { ...t, selesai: !t.selesai } : t)));
  }

  function hapus(id) {
    setTugas(tugas.filter((t) => t.id !== id));
  }

  function ubahTenggat(teksBaru) {
    setTenggat(formatInputTanggal(teksBaru));
    setGalat('');
  }

  const jumlahBelum = tugas.filter((t) => !t.selesai).length;
  const jumlahSelesai = tugas.filter((t) => t.selesai).length;

  // Tab "belum": urut dari tenggat terdekat, tanpa tenggat di paling bawah.
  const tampil = tugas
    .filter(
      (t) =>
        (tab === 'selesai' ? t.selesai : !t.selesai) &&
        (filter === 'Semua' || t.matkul === filter)
    )
    .sort((a, b) => {
      if (tab === 'selesai') return 0;
      if (!a.tenggat && !b.tenggat) return 0;
      if (!a.tenggat) return 1;
      if (!b.tenggat) return -1;
      return a.tenggat.localeCompare(b.tenggat);
    });

  const hitungMatkul = (nama) =>
    tugas.filter((t) => t.matkul === nama && !t.selesai).length;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.judul}>Tugas Kuliah</Text>
      <Text style={styles.info}>
        {jumlahBelum} belum selesai · {jumlahSelesai} selesai
      </Text>

      {/* Input tugas baru */}
      <View style={styles.baris}>
        <TextInput
          style={styles.input}
          value={teks}
          onChangeText={setTeks}
          placeholder="Tulis tugas baru"
          placeholderTextColor="#C79AAE"
          onSubmitEditing={tambah}
        />
        <TouchableOpacity style={styles.tombolTambah} onPress={tambah}>
          <Text style={styles.teksTambah}>Tambah</Text>
        </TouchableOpacity>
      </View>

      {/* Input tenggat */}
      <View style={styles.barisTenggat}>
        <TextInput
          style={[styles.input, styles.inputTenggat, galat !== '' && styles.inputGalat]}
          value={tenggat}
          onChangeText={ubahTenggat}
          placeholder="Tenggat (DD/MM/YYYY)"
          placeholderTextColor="#C79AAE"
          keyboardType="number-pad"
          maxLength={10}
        />
        <TouchableOpacity style={styles.pintasan} onPress={() => ubahTenggat(keInput(tambahHari(0)))}>
          <Text style={styles.teksPintasan}>Hari ini</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pintasan} onPress={() => ubahTenggat(keInput(tambahHari(1)))}>
          <Text style={styles.teksPintasan}>Besok</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pintasan} onPress={() => ubahTenggat(keInput(tambahHari(7)))}>
          <Text style={styles.teksPintasan}>+7 hari</Text>
        </TouchableOpacity>
      </View>
      {galat !== '' && <Text style={styles.teksGalat}>{galat}</Text>}

      {/* Pilih matkul untuk tugas baru */}
      <Text style={styles.label}>Mata kuliah untuk tugas baru</Text>
      <View style={styles.wadahChip}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {MATKUL.map((m) => {
            const aktif = m === matkulPilih;
            return (
              <TouchableOpacity
                key={m}
                style={[styles.chip, aktif && styles.chipAktif]}
                onPress={() => setMatkulPilih(m)}
              >
                <Text style={[styles.teksChip, aktif && styles.teksChipAktif]}>{m}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Tab Belum selesai / Selesai */}
      <View style={styles.tabBaris}>
        <TouchableOpacity
          style={[styles.tab, tab === 'belum' && styles.tabAktif]}
          onPress={() => setTab('belum')}
        >
          <Text style={[styles.teksTab, tab === 'belum' && styles.teksTabAktif]}>
            Belum selesai ({jumlahBelum})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'selesai' && styles.tabAktif]}
          onPress={() => setTab('selesai')}
        >
          <Text style={[styles.teksTab, tab === 'selesai' && styles.teksTabAktif]}>
            Selesai ({jumlahSelesai})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filter berdasarkan matkul */}
      <Text style={styles.label}>Lihat berdasarkan mata kuliah</Text>
      <View style={styles.wadahChip}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['Semua', ...MATKUL].map((m) => {
            const aktif = m === filter;
            const n = m === 'Semua' ? jumlahBelum : hitungMatkul(m);
            return (
              <TouchableOpacity
                key={m}
                style={[styles.chip, aktif && styles.chipAktif]}
                onPress={() => setFilter(m)}
              >
                <Text style={[styles.teksChip, aktif && styles.teksChipAktif]}>
                  {m}
                  {n > 0 ? `  ${n}` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={tampil}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListEmptyComponent={
          <Text style={styles.kosong}>
            {tab === 'selesai'
              ? 'Belum ada tugas yang selesai. Centang tugas untuk memindahkannya ke sini.'
              : 'Tidak ada tugas di sini. Tambahkan tugas baru di atas.'}
          </Text>
        }
        renderItem={({ item }) => {
          const tg = item.tenggat ? infoTenggat(item.tenggat, item.selesai) : null;
          return (
            <View style={[styles.item, item.selesai && styles.itemSelesai]}>
              <TouchableOpacity style={styles.itemTeks} onPress={() => centang(item.id)}>
                <Text style={styles.matkulItem}>{item.matkul || 'Tanpa matkul'}</Text>
                <Text style={[styles.judulItem, item.selesai && styles.selesai]}>
                  {item.selesai ? '✓ ' : '○ '}
                  {item.judul}
                </Text>
                {tg && (
                  <View
                    style={[
                      styles.badge,
                      tg.status === 'telat' && styles.badgeTelat,
                      tg.status === 'dekat' && styles.badgeDekat,
                    ]}
                  >
                    <Text
                      style={[
                        styles.teksBadge,
                        tg.status === 'telat' && styles.teksBadgeTelat,
                        tg.status === 'dekat' && styles.teksBadgeDekat,
                      ]}
                    >
                      {tg.teks}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => hapus(item.id)}>
                <Text style={styles.hapus}>Hapus</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

// Palet soft pink
const WARNA = {
  latar: '#FFF5F8',
  kartu: '#FFFFFF',
  pink: '#F8C8DC',
  pinkTua: '#E58FB0',
  pinkGelap: '#B8527A',
  garis: '#F5D5E2',
  teks: '#5C3A4B',
  teksSoft: '#A07A8E',
  selesaiBg: '#FDEAF1',
  telatBg: '#FFE0E8',
  telatTeks: '#C23B64',
  dekatBg: '#FFF0D9',
  dekatTeks: '#A8641C',
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WARNA.latar, padding: 24, paddingTop: 72 },
  judul: { fontSize: 30, fontWeight: '700', color: WARNA.pinkGelap },
  info: { fontSize: 14, color: WARNA.teksSoft, marginTop: 4, marginBottom: 20 },
  baris: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: WARNA.garis,
    borderRadius: 14,
    backgroundColor: WARNA.kartu,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: WARNA.teks,
  },
  tombolTambah: {
    backgroundColor: WARNA.pinkTua,
    borderRadius: 14,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  teksTambah: { color: '#FFFFFF', fontWeight: '600' },

  barisTenggat: { flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 6 },
  inputTenggat: { flex: 1, fontSize: 14, paddingVertical: 10 },
  inputGalat: { borderColor: WARNA.telatTeks },
  teksGalat: { color: WARNA.telatTeks, fontSize: 12, marginBottom: 8 },
  pintasan: {
    backgroundColor: WARNA.selesaiBg,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  teksPintasan: { fontSize: 12, color: WARNA.pinkGelap, fontWeight: '600' },

  label: { fontSize: 13, color: WARNA.teksSoft, marginTop: 8, marginBottom: 8 },
  wadahChip: { marginBottom: 12, flexGrow: 0 },
  chip: {
    backgroundColor: WARNA.kartu,
    borderWidth: 1,
    borderColor: WARNA.garis,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipAktif: { backgroundColor: WARNA.pink, borderColor: WARNA.pinkTua },
  teksChip: { fontSize: 13, color: WARNA.teks },
  teksChipAktif: { color: WARNA.pinkGelap, fontWeight: '600' },

  tabBaris: {
    flexDirection: 'row',
    backgroundColor: WARNA.selesaiBg,
    borderRadius: 14,
    padding: 4,
    marginBottom: 8,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  tabAktif: { backgroundColor: WARNA.kartu },
  teksTab: { fontSize: 14, color: WARNA.teksSoft },
  teksTabAktif: { color: WARNA.pinkGelap, fontWeight: '700' },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WARNA.kartu,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: WARNA.garis,
    padding: 14,
    marginBottom: 8,
  },
  itemSelesai: { backgroundColor: WARNA.selesaiBg },
  itemTeks: { flex: 1 },
  matkulItem: { fontSize: 12, color: WARNA.pinkTua, fontWeight: '600', marginBottom: 4 },
  judulItem: { fontSize: 16, color: WARNA.teks },
  selesai: { textDecorationLine: 'line-through', color: '#C9AEBB' },
  hapus: { color: WARNA.pinkGelap, fontWeight: '600', marginLeft: 12 },
  kosong: { color: WARNA.teksSoft, textAlign: 'center', marginTop: 32, lineHeight: 20 },

  badge: {
    alignSelf: 'flex-start',
    backgroundColor: WARNA.selesaiBg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  badgeTelat: { backgroundColor: WARNA.telatBg },
  badgeDekat: { backgroundColor: WARNA.dekatBg },
  teksBadge: { fontSize: 12, color: WARNA.teksSoft },
  teksBadgeTelat: { color: WARNA.telatTeks, fontWeight: '600' },
  teksBadgeDekat: { color: WARNA.dekatTeks, fontWeight: '600' },
});