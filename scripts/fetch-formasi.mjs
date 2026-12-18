// Unduh data formasi dari API publik SSCASN BKN lalu padatkan ke public/formasi.json.
// Jalankan ulang untuk memperbarui: node scripts/fetch-formasi.mjs
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const API = 'https://api-rekrutmen.bkn.go.id/portal/api';
const get = async (u) => (await fetch(u)).json();
const events = (await get(`${API}/event`)).data;
const dir = mkdtempSync(join(tmpdir(), 'formasi-'));
for (const e of events) {
  const d = await get(`${API}/spf/${encodeURIComponent(e.event_id)}`);
  if (d.error !== false) throw new Error(`gagal: ${e.nama_event}`);
  writeFileSync(join(dir, `spf-${e.event_id}.json`), JSON.stringify(d));
  console.log(e.nama_event, d.data.length);
}
execFileSync('node', ['scripts/build-formasi.mjs', dir], { stdio: 'inherit' });
