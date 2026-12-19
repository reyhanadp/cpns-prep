import { NAMA_LEVEL, levelSoal } from '../data/level';
import type { Soal } from '../data/types';
import { nilaiSoal } from '../lib/scoring';

const HURUF = ['A', 'B', 'C', 'D', 'E'];
const isSvg = (s: string) => s.trimStart().startsWith('<svg');

type Props = {
  soal: Soal;
  nomor: number;
  dipilih?: number;
  onPilih?: (i: number) => void;
  /** Tampilkan kunci jawaban + pembahasan. */
  reveal: boolean;
  ragu?: boolean;
  onRagu?: () => void;
};

export function SoalCard({ soal, nomor, dipilih, onPilih, reveal, ragu, onRagu }: Props) {
  const tkp = soal.kategori === 'TKP';
  const benarIdx = tkp ? soal.skor!.indexOf(5) : soal.jawaban!;
  const skor = dipilih === undefined ? 0 : nilaiSoal(soal, dipilih);
  return (
    <article className="card soal">
      <header className="soal-head">
        <span className={`badge ${soal.kategori}`}>{soal.kategori}</span>
        <span className="muted">{soal.subtes}</span>
        <span className={`badge lv lv${levelSoal[soal.id]}`} title="Perkiraan tingkat kesulitan relatif dalam subtes">{NAMA_LEVEL[levelSoal[soal.id]]}</span>
        <span className="spacer" />
        {onRagu && (
          <button className={`ragu ${ragu ? 'on' : ''}`} onClick={onRagu} type="button">
            {ragu ? '★ Ragu-ragu' : '☆ Ragu-ragu'}
          </button>
        )}
      </header>
      <p className="pertanyaan">
        <b>{nomor}.</b> {soal.pertanyaan}
      </p>
      {soal.gambar && <div className="fig" dangerouslySetInnerHTML={{ __html: soal.gambar }} />}
      <ul className="opsi">
        {soal.opsi.map((o, i) => {
          const pilih = dipilih === i;
          let cls = 'opsi-item';
          if (pilih) cls += ' pilih';
          if (reveal) {
            if (tkp) cls += i === benarIdx ? ' benar' : pilih ? ' salah' : '';
            else if (i === benarIdx) cls += ' benar';
            else if (pilih) cls += ' salah';
          }
          return (
            <li key={i}>
              <button type="button" className={cls} disabled={reveal && !onPilih} onClick={() => onPilih?.(i)}>
                <span className="huruf">{HURUF[i]}</span>
                {isSvg(o) ? <span className="opsi-svg" dangerouslySetInnerHTML={{ __html: o }} /> : <span>{o}</span>}
                {reveal && tkp && <span className="skor-tkp">{soal.skor![i]} poin</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {reveal && (
        <div className="pembahasan">
          <b>
            {tkp
              ? `Skor Anda: ${dipilih === undefined ? 0 : skor}/5 · Jawaban terbaik: ${HURUF[benarIdx]}`
              : dipilih === undefined
                ? `Tidak dijawab · Kunci: ${HURUF[benarIdx]}`
                : dipilih === benarIdx
                  ? '✓ Benar'
                  : `✗ Salah · Kunci: ${HURUF[benarIdx]}`}
          </b>
          <p>{soal.pembahasan}</p>
          {soal.kategori === 'TWK' && <a className="link small" href="#/hafalan">📇 Soal hafalan? Latih dengan kartu hafalan</a>}
        </div>
      )}
    </article>
  );
}
