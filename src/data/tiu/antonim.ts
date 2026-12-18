import { buatPG, type RawPG } from '../types';

const S: [string, string, string[]][] = [
  ['Abadi', 'Fana', ['Kekal', 'Lama', 'Tetap', 'Utuh']],
  ['Akurat', 'Meleset', ['Tepat', 'Cermat', 'Rapi', 'Pasti']],
  ['Altruis', 'Egois', ['Dermawan', 'Peduli', 'Sosial', 'Ramah']],
  ['Aktual', 'Usang', ['Terkini', 'Baru', 'Hangat', 'Terbaru']],
  ['Arogan', 'Rendah hati', ['Sombong', 'Angkuh', 'Congkak', 'Pongah']],
  ['Bimbang', 'Mantap', ['Ragu', 'Cemas', 'Gundah', 'Waswas']],
  ['Candala', 'Mulia', ['Hina', 'Nista', 'Rendah', 'Jahat']],
  ['Defisit', 'Surplus', ['Rugi', 'Kurang', 'Minus', 'Hutang']],
  ['Dinamis', 'Statis', ['Aktif', 'Bergerak', 'Giat', 'Cepat']],
  ['Eksplisit', 'Implisit', ['Jelas', 'Terang', 'Nyata', 'Terbuka']],
  ['Fiktif', 'Nyata', ['Khayal', 'Rekaan', 'Palsu', 'Bohong']],
  ['Formal', 'Informal', ['Resmi', 'Baku', 'Sah', 'Tertib']],
  ['Hemat', 'Boros', ['Cermat', 'Irit', 'Sederhana', 'Ekonomis']],
  ['Inferior', 'Superior', ['Rendah', 'Lemah', 'Kecil', 'Kurang']],
  ['Integrasi', 'Disintegrasi', ['Penyatuan', 'Pengesahan', 'Perpaduan', 'Pembauran']],
  ['Kolektif', 'Individual', ['Bersama', 'Kelompok', 'Gabungan', 'Umum']],
  ['Konkret', 'Abstrak', ['Nyata', 'Pasti', 'Jelas', 'Terlihat']],
  ['Lancar', 'Tersendat', ['Mulus', 'Lancung', 'Cepat', 'Licin']],
  ['Maju', 'Mundur', ['Kemajuan', 'Berkembang', 'Pesat', 'Unggul']],
  ['Mayoritas', 'Minoritas', ['Terbanyak', 'Sebagian besar', 'Umum', 'Dominan']],
  ['Mutlak', 'Relatif', ['Pasti', 'Absolut', 'Tegas', 'Penuh']],
  ['Naif', 'Berpengalaman', ['Polos', 'Lugu', 'Awam', 'Sederhana']],
  ['Obyektif', 'Subyektif', ['Nyata', 'Jujur', 'Adil', 'Netral']],
  ['Optimis', 'Pesimis', ['Yakin', 'Berharap', 'Semangat', 'Percaya']],
  ['Pasif', 'Aktif', ['Diam', 'Tenang', 'Menunggu', 'Santai']],
  ['Progresif', 'Regresif', ['Maju', 'Berkembang', 'Pesat', 'Dinamis']],
  ['Rutin', 'Insidental', ['Teratur', 'Berkala', 'Biasa', 'Tetap']],
  ['Sentral', 'Perifer', ['Pusat', 'Utama', 'Inti', 'Tengah']],
  ['Spesifik', 'Umum', ['Khusus', 'Tertentu', 'Rinci', 'Tepat']],
  ['Superior', 'Inferior', ['Unggul', 'Utama', 'Hebat', 'Tinggi']],
  ['Transparan', 'Tertutup', ['Terbuka', 'Jernih', 'Jelas', 'Bening']],
  ['Vertikal', 'Horizontal', ['Tegak', 'Lurus', 'Tinggi', 'Menjulang']],
  ['Konservatif', 'Progresif', ['Kolot', 'Tradisional', 'Kuno', 'Tetap']],
  ['Kuantitas', 'Kualitas', ['Jumlah', 'Banyak', 'Ukuran', 'Volume']],
  ['Hulu', 'Hilir', ['Sumber', 'Awal', 'Atas', 'Pangkal']],
  ['Intensif', 'Ekstensif', ['Sungguh-sungguh', 'Mendalam', 'Giat', 'Serius']],
  ['Kontra', 'Pro', ['Menentang', 'Melawan', 'Menolak', 'Bantah']],
  ['Lenyap', 'Muncul', ['Hilang', 'Habis', 'Sirna', 'Raib']],
  ['Pelit', 'Dermawan', ['Kikir', 'Bakhil', 'Medit', 'Irit']],
  ['Rajin', 'Malas', ['Tekun', 'Giat', 'Ulet', 'Gigih']],
  ['Sunyi', 'Ramai', ['Senyap', 'Hening', 'Lengang', 'Tenang']],
  ['Unggul', 'Tertinggal', ['Menang', 'Hebat', 'Utama', 'Terbaik']],
  ['Vokal', 'Konsonan', ['Suara', 'Lantang', 'Bunyi', 'Huruf']],
  ['Yakin', 'Ragu', ['Pasti', 'Percaya', 'Mantap', 'Teguh']],
];

const rows: RawPG[] = S.map(([kata, benar, pengecoh], i) => {
  const opsi = [...pengecoh];
  const pos = (i * 3 + 1) % 5;
  opsi.splice(pos, 0, benar);
  return [`Antonim kata "${kata}" adalah...`, opsi as RawPG[1], pos, `Lawan kata ${kata} adalah ${benar}.`];
});

export default buatPG('TIU', 'Antonim', 'tiu-ant', rows);
