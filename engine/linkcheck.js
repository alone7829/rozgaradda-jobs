// Saari live post ke official link jaancho (sirf padhta hai). Nateeja: engine/links.json
const { spawn } = require('child_process');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const curl = (u, extra) => new Promise(r => { const a = ['-skL', '--compressed', '--max-redirs', '8', '-A', UA, '-H', 'Accept: text/html,application/pdf,*/*', '-H', 'Accept-Language: en-IN,en;q=0.9,hi;q=0.8', '-o', '/dev/null', '-w', '%{http_code}|%{content_type}|%{url_effective}|%{exitcode}', ...extra, '--', u]; let o = ''; const p = spawn('curl', a); p.stdout.on('data', d => o += d); p.on('close', () => r(o)); p.on('error', () => r('000|||99')); });
const links = h => [...new Set((h.match(/href=["']?(https?:\/\/[^"'\s>]+)/gi) || []).map(x => x.replace(/^href=["']?/i, '').replace(/&amp;/g, '&')).filter(z => !/rozgaradda|t\.me|facebook|instagram|blogger|whatsapp/i.test(z)))];
const pool = async (arr, n, f) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < arr.length) { const k = i++; await f(arr[k], k); } })); };
(async () => {
  const S = new Set();
  for (let s = 1; s < 5000; s += 150) { const j = await (await fetch('https://www.rozgaradda.info/feeds/posts/default?alt=json&max-results=150&start-index=' + s)).json(); const e = j.feed.entry || []; if (!e.length) break; e.forEach(x => links((x.content || {}).$t || '').forEach(l => S.add(l))); }
  const P = await (await fetch('https://jobs.rozgaradda.info/posts.json')).json();
  await pool(P, 15, async p => { try { const t = await (await fetch(p.u)).text(); links(t.slice(t.indexOf('<main>'), t.lastIndexOf('</main>'))).forEach(l => S.add(l)); } catch (e) { } });
  const U = [...S].sort(() => Math.random() - 0.5), R = {}; console.log('LINKS ' + U.length);
  await pool(U, 40, async u => { R[u] = await curl(u, ['-m', '25', '--connect-timeout', '12', '-r', '0-4095']); });
  const bad = U.filter(u => !/^2/.test(R[u])); console.log('R1 not ok ' + bad.length);
  await pool(bad, 15, async u => { const o = await curl(u, ['-m', '45', '--connect-timeout', '25', '--max-filesize', '30000000']); if (/^2/.test(o) || !/^2/.test(R[u])) R[u] = o; });
  const out = { at: new Date().toISOString(), n: U.length, r: R }, body = JSON.stringify(out);
  const api = 'https://api.github.com/repos/' + process.env.GITHUB_REPOSITORY + '/contents/engine/links.json', H = { Authorization: 'Bearer ' + process.env.TK, Accept: 'application/vnd.github+json' };
  for (let a = 0; a < 6; a++) { const g = await fetch(api, { headers: H }); const sha = g.status == 200 ? (await g.json()).sha : undefined; const w = await fetch(api, { method: 'PUT', headers: H, body: JSON.stringify({ message: 'link check', content: Buffer.from(body).toString('base64'), sha }) }); console.log('SAVE ' + w.status); if (w.status < 300) break; await new Promise(r => setTimeout(r, 1500)); }
})().catch(e => { console.log('ERR ' + e.stack); process.exitCode = 1; });
