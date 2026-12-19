/**
 * Data SSCASN tidak punya kolom kota/provinsi: "lokasi formasi" hanya nama unit kerja
 * (mis. "Kementerian Agama | UIN Alauddin Makassar | Fakultas ..."). Berkas ini menebak
 * provinsi dari nama kota/kabupaten/kampus/rumah sakit yang tertulis di nama unit.
 * Hasilnya perkiraan; unit yang tidak menyebut tempat dikelompokkan sebagai "Tidak tercantum".
 */
export const TIDAK_TERCANTUM = 'Tidak tercantum (instansi pusat, umumnya Jakarta)';

// [provinsi, kata kunci...] — huruf kecil, dicocokkan sebagai kata utuh.
const DAFTAR: [string, ...string[]][] = [
  ['Aceh', 'aceh', 'banda aceh', 'lhokseumawe', 'langsa', 'sabang', 'meulaboh', 'syiah kuala', 'malikussaleh', 'teuku umar', 'ar-raniry', 'gayo', 'leuser', 'subulussalam', 'takengon', 'gunung leuser', 'simeulue', 'nagan raya', 'bireuen', 'pidie', 'pidie jaya', 'bener meriah'],
  ['Sumatera Utara', 'sumatera utara', 'sumut', 'medan', 'pematangsiantar', 'pematang siantar', 'binjai', 'tebing tinggi', 'padangsidimpuan', 'padang sidempuan', 'sibolga', 'tanjung balai', 'deli serdang', 'labuhanbatu', 'toba', 'nias', 'mandailing', 'karo', 'simalungun', 'asahan', 'langkat', 'batusangkar sumut', 'gunung sitoli', 'tapanuli', 'serdang bedagai', 'samosir', 'dairi', 'humbang hasundutan', 'pakpak bharat', 'gunungsitoli'],
  ['Sumatera Barat', 'sumatera barat', 'sumbar', 'padang', 'bukittinggi', 'payakumbuh', 'solok', 'pariaman', 'batusangkar', 'agam', 'pesisir selatan', 'sawahlunto', 'padang panjang', 'andalas', 'imam bonjol', 'mentawai', 'dharmasraya', 'pasaman', 'limapuluh kota', 'padangpanjang', 'siberut', 'tanah datar', 'sijunjung', 'lima puluh kota'],
  ['Riau', 'riau', 'pekanbaru', 'dumai', 'siak', 'kampar', 'rokan', 'indragiri', 'bengkalis', 'pelalawan', 'kuantan singingi', 'meranti', 'tesso nilo', 'bukit tigapuluh'],
  ['Kepulauan Riau', 'kepulauan riau', 'kepri', 'batam', 'tanjungpinang', 'tanjung pinang', 'bintan', 'karimun', 'natuna', 'lingga', 'anambas', 'raja ali haji'],
  ['Kepulauan Riau', 'institut teknologi batam'],
  ['Jambi', 'jambi', 'kerinci', 'muaro jambi', 'batanghari', 'sarolangun', 'merangin', 'bungo', 'tebo', 'tanjung jabung', 'berbak', 'kerinci seblat', 'sungai penuh'],
  ['Sumatera Selatan', 'sumatera selatan', 'sumsel', 'palembang', 'sriwijaya', 'indralaya', 'prabumulih', 'lubuklinggau', 'pagar alam', 'ogan', 'muara enim', 'musi', 'banyuasin', 'lahat', 'empat lawang', 'raden fatah', 'hoesin', 'sembilang', 'lubuk linggau'],
  ['Kepulauan Bangka Belitung', 'bangka', 'belitung', 'pangkalpinang', 'pangkal pinang', 'tanjung pandan'],
  ['Bengkulu', 'bengkulu', 'rejang lebong', 'curup', 'kepahiang', 'seluma', 'mukomuko', 'lebong', 'kaur', 'muko muko'],
  ['Lampung', 'lampung', 'bandar lampung', 'metro', 'pringsewu', 'pesawaran', 'tulang bawang', 'way kanan', 'way kambas', 'radin inten', 'raden intan', 'tanggamus', 'kotabumi', 'mesuji', 'institut teknologi sumatera', 'bukit barisan selatan', 'pesisir barat'],
  ['DKI Jakarta', 'dki jakarta', 'jakarta', 'dki', 'kepulauan seribu', 'daerah khusus jakarta'],
  ['Banten', 'banten', 'serang', 'tangerang', 'tangerang selatan', 'cilegon', 'pandeglang', 'lebak', 'sultan ageng tirtayasa', 'universitas terbuka', 'ujung kulon', 'serpong'],
  ['Jawa Barat', 'jawa barat', 'jabar', 'bandung', 'bogor', 'bekasi', 'depok', 'cirebon', 'sukabumi', 'tasikmalaya', 'cimahi', 'banjar', 'garut', 'cianjur', 'karawang', 'purwakarta', 'subang', 'indramayu', 'majalengka', 'kuningan', 'ciamis', 'sumedang', 'pangandaran', 'padjadjaran', 'sunan gunung djati', 'siliwangi', 'institut teknologi bandung', 'pendidikan indonesia', 'jatinangor', 'institut pertanian bogor', 'universitas indonesia', 'gunung gede', 'halimun', 'ciremai'],
  ['Jawa Tengah', 'jawa tengah', 'jateng', 'semarang', 'surakarta', 'solo', 'salatiga', 'magelang', 'pekalongan', 'tegal', 'purwokerto', 'banyumas', 'cilacap', 'kudus', 'jepara', 'pati', 'klaten', 'boyolali', 'sukoharjo', 'karanganyar', 'sragen', 'wonogiri', 'kebumen', 'purworejo', 'wonosobo', 'banjarnegara', 'purbalingga', 'temanggung', 'kendal', 'batang', 'pemalang', 'brebes', 'demak', 'grobogan', 'blora', 'rembang', 'diponegoro', 'sebelas maret', 'jenderal soedirman', 'walisongo', 'negeri semarang', 'merapi merbabu', 'karimunjawa', 'universitas tidar'],
  ['DI Yogyakarta', 'yogyakarta', 'jogja', 'sleman', 'bantul', 'kulon progo', 'gunungkidul', 'gadjah mada', 'sunan kalijaga', 'diy'],
  ['Jawa Timur', 'jawa timur', 'jatim', 'surabaya', 'malang', 'sidoarjo', 'gresik', 'kediri', 'blitar', 'madiun', 'mojokerto', 'pasuruan', 'probolinggo', 'jember', 'banyuwangi', 'lamongan', 'tuban', 'bojonegoro', 'ngawi', 'magetan', 'ponorogo', 'pacitan', 'trenggalek', 'tulungagung', 'nganjuk', 'jombang', 'lumajang', 'situbondo', 'bondowoso', 'sampang', 'pamekasan', 'sumenep', 'bangkalan', 'batu', 'airlangga', 'brawijaya', 'sepuluh nopember', 'trunojoyo', 'bromo', 'meru betiri', 'baluran', 'alas purwo', 'madura', 'ampel'],
  ['Bali', 'bali', 'denpasar', 'badung', 'gianyar', 'tabanan', 'klungkung', 'bangli', 'karangasem', 'buleleng', 'jembrana', 'singaraja', 'udayana', 'ganesha'],
  ['Nusa Tenggara Barat', 'nusa tenggara barat', 'ntb', 'mataram', 'lombok', 'sumbawa', 'bima', 'dompu', 'sengkol', 'rinjani'],
  ['Nusa Tenggara Timur', 'nusa tenggara timur', 'ntt', 'kupang', 'nusa cendana', 'ende', 'maumere', 'sikka', 'flores', 'manggarai', 'labuan bajo', 'sumba', 'belu', 'atambua', 'alor', 'rote', 'lembata', 'waingapu', 'timor tengah', 'ngada', 'bajawa', 'komodo', 'kelimutu', 'malaka', 'sabu raijua', 'nagekeo'],
  ['Kalimantan Barat', 'kalimantan barat', 'kalbar', 'pontianak', 'singkawang', 'sambas', 'ketapang', 'sintang', 'sanggau', 'sekadau', 'melawi', 'kapuas hulu', 'gunung palung', 'landak', 'mempawah', 'bengkayang', 'tanjungpura', 'betung kerihun', 'danau sentarum', 'kubu raya', 'kayong utara'],
  ['Kalimantan Tengah', 'kalimantan tengah', 'kalteng', 'palangka raya', 'palangkaraya', 'sampit', 'kotawaringin', 'katingan', 'gunung mas', 'barito', 'kapuas', 'pulang pisau', 'lamandau', 'sukamara', 'seruyan', 'murung raya', 'tanjung puting', 'sebangau'],
  ['Kalimantan Selatan', 'kalimantan selatan', 'kalsel', 'banjarmasin', 'banjarbaru', 'banjar', 'martapura', 'barabai', 'kandangan', 'rantau', 'tanah laut', 'tanah bumbu', 'kotabaru', 'balangan', 'tabalong', 'lambung mangkurat', 'antasari', 'hulu sungai', 'tapin', 'batola', 'barito kuala'],
  ['Kalimantan Timur', 'institut teknologi kalimantan'],
  ['Kalimantan Timur', 'kalimantan timur', 'kaltim', 'samarinda', 'balikpapan', 'bontang', 'kutai', 'berau', 'paser', 'penajam', 'mahakam', 'mulawarman', 'nusantara', 'ikn', 'tenggarong', 'sangatta'],
  ['Kalimantan Utara', 'kalimantan utara', 'kaltara', 'tarakan', 'nunukan', 'malinau', 'bulungan', 'tana tidung', 'tanjung selor', 'borneo tarakan'],
  ['Sulawesi Utara', 'sulawesi utara', 'sulut', 'manado', 'bitung', 'tomohon', 'kotamobagu', 'minahasa', 'sangihe', 'talaud', 'bolaang mongondow', 'sam ratulangi', 'bunaken', 'bogani'],
  ['Gorontalo', 'gorontalo', 'boalemo', 'pohuwato', 'bone bolango', 'pahuwato'],
  ['Sulawesi Tengah', 'sulawesi tengah', 'sulteng', 'palu', 'poso', 'luwuk', 'banggai', 'donggala', 'parigi', 'tolitoli', 'toli-toli', 'morowali', 'buol', 'sigi', 'tadulako', 'lore lindu', 'togean', 'tojo una una', 'toli toli'],
  ['Sulawesi Barat', 'sulawesi barat', 'sulbar', 'mamuju', 'majene', 'polewali', 'mamasa', 'pasangkayu'],
  ['Sulawesi Selatan', 'sulawesi selatan', 'sulsel', 'makassar', 'parepare', 'palopo', 'gowa', 'maros', 'pangkep', 'bone', 'bulukumba', 'bantaeng', 'jeneponto', 'takalar', 'sinjai', 'soppeng', 'wajo', 'sidrap', 'sidenreng', 'pinrang', 'enrekang', 'tana toraja', 'toraja', 'luwu', 'selayar', 'barru', 'hasanuddin', 'alauddin', 'bawakaraeng', 'bantimurung', 'ujung pandang', 'taka bonerate', 'pangkajene', 'pangkajene kepulauan'],
  ['Sulawesi Tenggara', 'sulawesi tenggara', 'sultra', 'kendari', 'baubau', 'bau-bau', 'kolaka', 'konawe', 'buton', 'muna', 'wakatobi', 'bombana', 'halu oleo', 'rawa aopa'],
  ['Maluku', 'maluku', 'ambon', 'tual', 'seram', 'buru', 'pattimura', 'saumlaki', 'aru', 'banda neira', 'kepulauan tanimbar', 'tanimbar'],
  ['Maluku Utara', 'maluku utara', 'malut', 'ternate', 'tidore', 'halmahera', 'sofifi', 'morotai', 'khairun', 'taliabu', 'sanana', 'kepulauan sula', 'sula'],
  ['Papua Barat', 'papua barat', 'manokwari', 'fakfak', 'fak fak', 'kaimana', 'teluk bintuni', 'wondama', 'teluk wondama', 'pegunungan arfak', 'arfak', 'manokwari selatan'],
  ['Papua Barat Daya', 'papua barat daya', 'sorong', 'raja ampat', 'maybrat', 'tambrauw', 'sorong selatan'],
  ['Papua', 'papua', 'jayapura', 'cenderawasih', 'biak', 'sentani', 'yapen', 'sarmi', 'waropen', 'mamberamo raya', 'keerom', 'supiori', 'teluk cenderawasih', 'universitas cenderawasih'],
  ['Papua Selatan', 'papua selatan', 'merauke', 'musamus', 'asmat', 'mappi', 'boven digoel', 'wasur'],
  ['Papua Tengah', 'papua tengah', 'nabire', 'mimika', 'timika', 'paniai', 'dogiyai', 'deiyai', 'intan jaya', 'puncak jaya', 'lorentz'],
  ['Papua Pegunungan', 'papua pegunungan', 'wamena', 'jayawijaya', 'lanny jaya', 'tolikara', 'yahukimo', 'pegunungan bintang', 'nduga', 'yalimo', 'mamberamo tengah'],
];

type Entri = { prov: string; kunci: string };
const entri: Entri[] = DAFTAR.flatMap(([prov, ...ks]) => ks.map((kunci) => ({ prov, kunci })));
// Kata kunci terpanjang didahulukan agar "banda aceh" menang atas "aceh", "kepulauan riau" atas "riau".
entri.sort((a, b) => b.kunci.length - a.kunci.length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const peta = new Map(entri.map((e) => [e.kunci, e.prov]));
const RE = new RegExp(`(?<![\\p{L}\\d])(${entri.map((e) => esc(e.kunci)).join('|')})(?![\\p{L}\\d])`, 'giu');

/**
 * Unit yang namanya tidak memuat kota, tapi lokasinya diketahui (dari SK/peraturan Kementerian Kehutanan 2025,
 * dokumen Kementerian, atau nama tempat yang dikenal). Nomor wilayah dicocokkan utuh (I tidak sama dengan II).
 */
const KHUSUS: [RegExp, string, string][] = [
  [/teluk cendrawasih/i, 'Papua Barat', 'Manokwari'],
  [/radjiman wediodiningrat/i, 'Jawa Timur', 'Lawang'],
  [/aketajawe/i, 'Maluku Utara', 'Aketajawe'],
  [/\bmanusela\b/i, 'Maluku', 'Manusela'],
  [/manupeu tanah daru/i, 'Nusa Tenggara Timur', 'Manupeu'],
  [/kayan mentarang/i, 'Kalimantan Utara', 'Kayan Mentarang'],
  [/bukit baka/i, 'Kalimantan Barat', 'Bukit Baka'],
  [/bukit tiga puluh/i, 'Riau', 'Bukit Tigapuluh'],
  [/bukit dua belas/i, 'Jambi', 'Bukit Duabelas'],
  [/gunung merbabu/i, 'Jawa Tengah', 'Merbabu'],
  [/gunung merapi/i, 'DI Yogyakarta', 'Merapi'],
  [/\btambora\b/i, 'Nusa Tenggara Barat', 'Tambora'],
  [/singosari/i, 'Jawa Timur', 'Singosari'],
  [/baturraden/i, 'Jawa Tengah', 'Baturraden'],
  [/pelaihari/i, 'Kalimantan Selatan', 'Pelaihari'],
  [/siborongborong/i, 'Sumatera Utara', 'Siborongborong'],
  [/\bsembawa\b/i, 'Sumatera Selatan', 'Sembawa'],
  [/cinagara/i, 'Jawa Barat', 'Bogor'],
  [/veteriner wates/i, 'DI Yogyakarta', 'Wates'],
  [/\bbinuang\b/i, 'Kalimantan Selatan', 'Binuang'],
  [/lampulo/i, 'Aceh', 'Banda Aceh'],
  [/pengawasan sumber daya kelautan dan perikanan benoa/i, 'Bali', 'Benoa'],
  [/\btahuna\b/i, 'Sulawesi Utara', 'Tahuna'],
  [/\bbelawan\b/i, 'Sumatera Utara', 'Belawan'],
  [/aliran sungai tondano/i, 'Sulawesi Utara', 'Tondano'],
  [/jeneberang saddang/i, 'Sulawesi Selatan', 'Jeneberang'],
  [/ake malamo/i, 'Maluku Utara', 'Tidore'],
  [/aliran sungai memberamo/i, 'Papua', 'Jayapura'],
  [/aliran sungai kahayan/i, 'Kalimantan Tengah', 'Palangka Raya'],
  [/aliran sungai ketahun/i, 'Bengkulu', 'Bengkulu'],
  [/remu ransiki/i, 'Papua Barat Daya', 'Sorong'],
  [/duriangkang/i, 'Kepulauan Riau', 'Batam'],
  [/politeknik enjiniring pertanian/i, 'Banten', 'Serpong'],
  [/pusdokkes polri|puslabfor|stik lemdiklat polri/i, 'DKI Jakarta', 'Jakarta'],
  // Balai kehutanan bernomor wilayah (kedudukan menurut SK/dokumen Kementerian Kehutanan 2025)
  [/pemantapan kawasan hutan wilayah v(?![iv])/i, 'Kalimantan Selatan', 'Banjarbaru'],
  [/pemantapan kawasan hutan wilayah xviii/i, 'Aceh', 'Banda Aceh'],
  [/pemantapan kawasan hutan wilayah xx(?![iv])/i, 'Lampung', 'Bandar Lampung'],
  [/pemantapan kawasan hutan wilayah xxi(?![iv])/i, 'Kalimantan Tengah', 'Palangka Raya'],
  [/pemantapan kawasan hutan wilayah xxii/i, 'Sulawesi Tenggara', 'Kendari'],
  [/pengelolaan hutan lestari wilayah i(?![ivx])/i, 'Aceh', 'Banda Aceh'],
  [/pengelolaan hutan lestari wilayah iii(?![ivx])/i, 'Riau', 'Pekanbaru'],
  [/pengelolaan hutan lestari wilayah iv(?![ivx])/i, 'Jambi', 'Jambi'],
  [/pengelolaan hutan lestari wilayah viii(?![ivx])/i, 'Kalimantan Barat', 'Pontianak'],
  [/pengembangan sumber daya manusia wilayah vi(?![ivx])/i, 'Sulawesi Selatan', 'Makassar'],
  [/pengembangan sumber daya manusia wilayah iv(?![ivx])/i, 'Jawa Barat', 'Kadipaten'],
];

/** Cari tempat pertama yang disebut dalam teks lokasi. null jika tidak ada. */
export function tebakWilayah(teks: string): { prov: string; tempat: string } | null {
  for (const [re, prov, tempat] of KHUSUS) if (re.test(teks)) return { prov, tempat };
  RE.lastIndex = 0;
  const m = RE.exec(teks);
  if (!m) return null;
  const tempat = m[1].toLowerCase();
  const prov = peta.get(tempat);
  return prov ? { prov, tempat: m[1] } : null;
}

export type InfoLokasi = { prov: string; teks: string }; // teks = bahan pencarian tambahan
export function infoLokasi(lokasi: string[]): InfoLokasi[] {
  return lokasi.map((l) => {
    const w = /^Prov\. /.test(l) ? { prov: l.replace(/^Prov\. /, ''), tempat: l.replace(/^Prov\. /, '') } : tebakWilayah(l);
    return w ? { prov: w.prov, teks: `${w.prov} ${w.tempat}`.toLowerCase() } : { prov: TIDAK_TERCANTUM, teks: '' };
  });
}
