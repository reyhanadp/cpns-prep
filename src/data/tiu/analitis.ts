import { buatPG } from '../types';

export default buatPG('TIU', 'Penalaran Analitis', 'tiu-anl', [
  ['Lima orang A, B, C, D, E duduk berjajar. A di ujung kiri. B di samping A. C di antara B dan D. Siapa di posisi ke-4?', ['C', 'D', 'E', 'B', 'A'], 1, 'Urutan: A, B, C, D, E. Posisi ke-4 adalah D.'],
  ['Andi lebih tinggi dari Budi. Budi lebih tinggi dari Cici. Dedi lebih pendek dari Cici. Siapa yang terpendek?', ['Andi', 'Budi', 'Cici', 'Dedi', 'Tidak dapat ditentukan'], 3, 'Urutan tinggi: Andi > Budi > Cici > Dedi.'],
  ['Hari ini Rabu. Dua hari lagi adalah hari...', ['Jumat', 'Kamis', 'Sabtu', 'Minggu', 'Senin'], 0, 'Rabu + 2 = Jumat.'],
  ['Jika 3 hari sebelum kemarin adalah Selasa, maka hari ini adalah...', ['Jumat', 'Sabtu', 'Kamis', 'Rabu', 'Minggu'], 1, '3 hari sebelum kemarin = 4 hari yang lalu. Hari ini = Selasa + 4 hari = Sabtu.'],
  ['Empat orang finis balapan: P mendahului Q, Q mendahului R, S finis sebelum P. Urutan finis dari terdepan:', ['S, P, Q, R', 'P, S, Q, R', 'S, Q, P, R', 'P, Q, S, R', 'R, Q, P, S'], 0, 'S < P < Q < R pada urutan waktu: S pertama.'],
  ['Dalam kelompok 30 orang, 18 suka kopi, 15 suka teh, 5 tidak suka keduanya. Berapa orang suka keduanya?', ['5', '8', '10', '13', '18'], 1, '18 + 15 − x = 30 − 5 → 33 − x = 25 → x = 8.'],
  ['Pola: A, C, E, G, ... huruf berikutnya adalah...', ['H', 'I', 'J', 'K', 'F'], 1, 'Loncat satu huruf: A, C, E, G, I.'],
  ['Jika semua "bono" adalah "kaka" dan sebagian "kaka" adalah "dede", maka...', ['Semua bono adalah dede', 'Sebagian bono pasti dede', 'Tidak dapat disimpulkan bono adalah dede', 'Tidak ada bono yang dede', 'Semua dede adalah bono'], 2, 'Hubungan bono–dede tidak pasti.'],
  ['Ada 5 rumah berjajar. Rumah merah di sebelah kiri rumah biru. Rumah hijau di sebelah kanan rumah biru. Rumah mana di tengah antara merah dan hijau?', ['Merah', 'Biru', 'Hijau', 'Kuning', 'Putih'], 1, 'Merah – biru – hijau: biru di tengah.'],
  ['Seorang kurir mengantar paket ke 4 rumah A, B, C, D berurutan setiap 15 menit mulai pukul 08.00. Pukul berapa paket tiba di D?', ['08.30', '08.45', '09.00', '08.15', '09.15'], 1, 'A 08.00, B 08.15, C 08.30, D 08.45.'],
  ['Dalam suatu kode, KUDA = 1234 dan DAKU = 3412. Maka KADU = ...', ['1432', '1423', '1243', '1342', '1324'], 0, 'K=1, U=2, D=3, A=4. KADU = 1 4 3 2.'],
  ['Dalam suatu kode, ROTI = 5678 dan TIRO = 7856. Maka kode untuk "ORTI" adalah...', ['6578', '6587', '5687', '6758', '7658'], 0, 'R=5, O=6, T=7, I=8. ORTI = 6 5 7 8.'],
  ['Jika P > Q, Q > R, dan S < R, manakah yang pasti benar?', ['S > P', 'P > S', 'Q < S', 'R > P', 'S = Q'], 1, 'P > Q > R > S sehingga P > S.'],
  ['Tiga saudara kandung: kakak 3 tahun lebih tua dari tengah, tengah 2 tahun lebih tua dari adik. Jika adik 10 tahun, usia kakak:', ['13', '14', '15', '16', '12'], 2, 'Tengah 12, kakak 15.'],
  ['Pernyataan: "Semua pegawai disiplin hadir tepat waktu." Mana yang merupakan negasi pernyataan tersebut?', ['Ada pegawai disiplin yang tidak hadir tepat waktu', 'Semua pegawai tidak disiplin', 'Tidak ada pegawai yang hadir', 'Beberapa pegawai hadir tepat waktu', 'Semua pegawai terlambat'], 0, 'Negasi dari "semua" adalah "ada yang tidak".'],
  ['Sebuah jam menunjukkan pukul 03.00. Sudut terkecil antara jarum jam dan menit adalah...', ['60°', '75°', '90°', '120°', '180°'], 2, 'Pada pukul 3 sudutnya 90°.'],
  ['Jika sebuah pita 12 m dipotong menjadi bagian sama panjang 1,5 m, jumlah potongan adalah...', ['6', '8', '10', '12', '9'], 1, '12 / 1,5 = 8.'],
  ['Dalam suatu turnamen setiap tim bertemu semua tim lain satu kali. Jika ada 6 tim, jumlah pertandingan adalah...', ['12', '15', '18', '30', '36'], 1, 'C(6,2) = 15.'],
  ['Untuk membuat 3 kue dibutuhkan 6 butir telur. Berapa telur untuk 7 kue?', ['12', '14', '16', '18', '21'], 1, '2 butir per kue → 14 butir.'],
]);
