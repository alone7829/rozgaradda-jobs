// Drafts saaf: expired (title Last Date nikal gayi) + kachchi news (links section nahi) -> delete
const B = 'https://www.googleapis.com/blogger/v3/blogs/7915330405418473519/posts';
(async () => {
  const t = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: process.env.G_CLIENT_ID, client_secret: process.env.G_CLIENT_SECRET, refresh_token: process.env.G_REFRESH, grant_type: 'refresh_token' }) })).json();
  const H = { Authorization: 'Bearer ' + t.access_token };
  const d = (await (await fetch(B + '?status=draft&view=ADMIN&maxResults=500&fetchBodies=true&fields=items(id,title,content)', { headers: H })).json()).items || [];
  const MO = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 }, now = new Date(), T = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let n = 0; const keep = [];
  for (const x of d) {
    const m = x.title.match(/Last Date (\d{1,2}) (\w{3})\w*(?: (\d{4}))?/i); let exp = false;
    if (m && MO[m[2].toLowerCase()] != null) { let dd = new Date(m[3] ? +m[3] : 2026, MO[m[2].toLowerCase()], +m[1]); if (!m[3] && dd < new Date(2026, 9, 1)) dd.setFullYear(2027); exp = dd < T; }
    const raw = !/<h3>(Important Links|Download Links)/.test(x.content || '');
    if (exp || raw) { const r = await fetch(B + '/' + x.id, { method: 'DELETE', headers: H }); if (r.status == 204) n++; console.log('DEL', r.status, exp ? 'EXP' : 'RAW', x.title.slice(0, 60)); }
    else keep.push(x.title.slice(0, 70));
  }
  console.log('DELETED', n, 'KEEP', keep.length); keep.forEach(k => console.log('KEEP', k));
})();
