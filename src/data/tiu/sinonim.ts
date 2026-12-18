import { buatPG, type RawPG } from '../types';

// [kata, jawaban benar, 4 pengecoh]; posisi benar diputar agar bervariasi.
const S: [string, string, string[]][] = [
  ['Absurd', 'Tidak masuk akal', ['Menarik', 'Penting', 'Jelas', 'Mudah']],
  ['Adaptif', 'Mudah menyesuaikan diri', ['Keras kepala', 'Pemalu', 'Lamban', 'Rajin']],
  ['Afirmasi', 'Penegasan', ['Penolakan', 'Pertanyaan', 'Perubahan', 'Penundaan']],
  ['Akurat', 'Tepat dan teliti', ['Cepat', 'Samar', 'Lambat', 'Berlebihan']],
  ['Ambigu', 'Bermakna ganda', ['Sangat jelas', 'Mudah', 'Berlebihan', 'Tegas']],
  ['Anomali', 'Penyimpangan', ['Kesesuaian', 'Keteraturan', 'Kebiasaan', 'Kepatuhan']],
  ['Apatis', 'Acuh tak acuh', ['Bersemangat', 'Peduli', 'Marah', 'Takut']],
  ['Arogan', 'Sombong', ['Rendah hati', 'Ramah', 'Pemalu', 'Bijak']],
  ['Bonafid', 'Dapat dipercaya', ['Mencurigakan', 'Palsu', 'Asing', 'Baru']],
  ['Destruktif', 'Merusak', ['Membangun', 'Memperbaiki', 'Menolong', 'Menyusun']],
  ['Eksis', 'Ada', ['Hilang', 'Tersembunyi', 'Mati', 'Pergi']],
  ['Eksklusif', 'Khusus', ['Umum', 'Murah', 'Sederhana', 'Terbuka']],
  ['Fleksibel', 'Luwes', ['Kaku', 'Keras', 'Tegang', 'Berat']],
  ['Frustrasi', 'Putus asa', ['Gembira', 'Semangat', 'Tenang', 'Bangga']],
  ['Hipotesis', 'Dugaan sementara', ['Kesimpulan akhir', 'Fakta', 'Teori mutlak', 'Hukum']],
  ['Ilusi', 'Khayalan', ['Kenyataan', 'Kebenaran', 'Fakta', 'Pengalaman']],
  ['Inisiatif', 'Prakarsa', ['Paksaan', 'Ikut-ikutan', 'Larangan', 'Hambatan']],
  ['Intensif', 'Sungguh-sungguh', ['Santai', 'Sebentar', 'Sesekali', 'Sepintas']],
  ['Kolaborasi', 'Kerja sama', ['Persaingan', 'Perselisihan', 'Pemisahan', 'Penolakan']],
  ['Kompeten', 'Cakap', ['Lalai', 'Bodoh', 'Malas', 'Ragu']],
  ['Konsisten', 'Taat asas', ['Berubah-ubah', 'Ragu-ragu', 'Mudah goyah', 'Asal-asalan']],
  ['Kredibel', 'Dapat dipercaya', ['Lemah', 'Berlebihan', 'Meragukan', 'Palsu']],
  ['Legal', 'Sah', ['Ilegal', 'Terlarang', 'Palsu', 'Rahasia']],
  ['Mediasi', 'Penengahan', ['Pemisahan', 'Penghukuman', 'Pembatalan', 'Penolakan']],
  ['Migrasi', 'Perpindahan penduduk', ['Pertumbuhan', 'Kelahiran', 'Perdagangan', 'Pendidikan']],
  ['Nominal', 'Jumlah dalam angka', ['Kata benda', 'Kualitas', 'Cita-cita', 'Perintah']],
  ['Obyektif', 'Sesuai kenyataan', ['Memihak', 'Berprasangka', 'Fanatik', 'Subyektif']],
  ['Optimal', 'Terbaik', ['Terburuk', 'Sedang', 'Biasa', 'Kurang']],
  ['Prioritas', 'Hal yang diutamakan', ['Hal sampingan', 'Hal terakhir', 'Hal rutin', 'Hal biasa']],
  ['Progresif', 'Maju', ['Mundur', 'Statis', 'Lamban', 'Konservatif']],
  ['Rasional', 'Masuk akal', ['Emosional', 'Mistis', 'Takhayul', 'Aneh']],
  ['Relevan', 'Berkaitan', ['Terpisah', 'Asing', 'Berlawanan', 'Usang']],
  ['Resolusi', 'Keputusan', ['Keraguan', 'Penundaan', 'Penyesalan', 'Pelarian']],
  ['Sporadis', 'Kadang-kadang', ['Selalu', 'Teratur', 'Terus-menerus', 'Setiap hari']],
  ['Stagnan', 'Tidak berkembang', ['Berkembang', 'Cepat', 'Berubah', 'Maju']],
  ['Substansi', 'Inti', ['Kulit', 'Hiasan', 'Tambahan', 'Cabang']],
  ['Transparan', 'Terbuka', ['Tertutup', 'Rahasia', 'Gelap', 'Kabur']],
  ['Urgen', 'Mendesak', ['Santai', 'Luang', 'Lambat', 'Tak penting']],
  ['Validitas', 'Keabsahan', ['Kepalsuan', 'Kelemahan', 'Kebimbangan', 'Keraguan']],
  ['Verbal', 'Lisan', ['Tulisan', 'Gerakan', 'Gambar', 'Isyarat']],
  ['Vital', 'Sangat penting', ['Tidak perlu', 'Sia-sia', 'Sepele', 'Tambahan']],
  ['Zenit', 'Puncak', ['Dasar', 'Tengah', 'Tepi', 'Lembah']],
  ['Gamblang', 'Jelas', ['Samar', 'Rumit', 'Gelap', 'Remang']],
  ['Lugas', 'Apa adanya, langsung', ['Berbelit-belit', 'Berlebihan', 'Tersirat', 'Samar']],
  ['Hakiki', 'Sebenarnya', ['Semu', 'Palsu', 'Sementara', 'Kiasan']],
  ['Cermat', 'Teliti', ['Ceroboh', 'Lalai', 'Santai', 'Asal']],
  ['Gigih', 'Tekun', ['Malas', 'Mudah menyerah', 'Ragu', 'Lamban']],
  ['Mafhum', 'Paham', ['Bingung', 'Heran', 'Lupa', 'Asing']],
  ['Lazim', 'Biasa', ['Aneh', 'Langka', 'Asing', 'Ganjil']],
  ['Arif', 'Bijaksana', ['Bodoh', 'Pelit', 'Angkuh', 'Keras']],
];

const rows: RawPG[] = S.map(([kata, benar, pengecoh], i) => {
  const opsi = [...pengecoh];
  const pos = i % 5;
  opsi.splice(pos, 0, benar);
  return [`Sinonim kata "${kata}" adalah...`, opsi as RawPG[1], pos, `Sinonim ${kata} = ${benar}.`];
});

export default buatPG('TIU', 'Sinonim', 'tiu-sin', rows);
