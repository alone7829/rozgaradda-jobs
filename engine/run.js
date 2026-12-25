// RozgarAdda GitHub engine: Code.js ko Node me Apps Script shims ke saath chalata hai
const fs = require('fs'), vm = require('vm'), cp = require('child_process'), os = require('os'), path = require('path');
const KEYS = ['GEMINI_KEY','GROQ_KEY','MISTRAL_KEY','OR_KEY','CF_TOKEN','CF_URL','JINA_KEY','SERPER_KEY','EXA_KEY','TAVILY_KEY','GH_TOKEN','TG_TOKEN','TG_CHAT','FB_TOKEN','FB_PAGE','IG_ID','QSHEET','CEREBRAS_KEY','SAMBA_KEY','SERPAPI_KEY','SF_KEY','DEEPSEEK_KEY','NV_KEY','POLL_KEY','COHERE_KEY','GEMINI_KEY2','GEMINI_KEY3','GEMINI_KEY4','GEMINI_KEY5'];
String(process.env.GEMINI_MORE || '').split(/[\s,]+/).filter(x => x.length > 30).slice(0, 15).forEach((k, i) => { process.env['GEMINI_KEY' + (6 + i)] = k; }); for (let i = 6; i <= 20; i++) KEYS.push('GEMINI_KEY' + i); console.log('GEMINI KEY GINTI ' + KEYS.filter(k => /^GEMINI_KEY/.test(k) && process.env[k]).length);
const T0 = Date.now(), LIMIT = +(process.env.RUN_MIN || 24) * 60000;
let state = {}; const S8 = b => Array.from(b, x => x > 127 ? x - 256 : x), U8 = a => Buffer.from(a.map(x => x & 255));
const toBuf = x => Buffer.isBuffer(x) ? x : Array.isArray(x) ? U8(x) : Buffer.from(String(x));
function blob(buf, ct) { return { getBytes: () => S8(buf), getDataAsString: () => buf.toString('utf8'), getContentType: () => ct || '', setContentType(c) { ct = c; return this; }, copyBlob() { return blob(buf, ct); } }; }
global.Logger = { log: (...a) => console.log(...a.map(String)) };
global.Utilities = {
  Charset: { UTF_8: 'utf8' }, DigestAlgorithm: { MD5: 'md5', SHA_256: 'sha256', SHA_1: 'sha1' },
  base64Encode: x => toBuf(x).toString('base64'), base64EncodeWebSafe: x => toBuf(x).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
  base64Decode: s => S8(Buffer.from(s, 'base64')), base64DecodeWebSafe: s => S8(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')),
  computeDigest: (a, s) => S8(require('crypto').createHash(a).update(toBuf(s)).digest()),
  newBlob: (d, ct) => blob(toBuf(d), ct), getUuid: () => require('crypto').randomUUID(), sleep: ms => cp.execSync('sleep ' + ms / 1000),
  formatDate: (d, tz, f) => { const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d).forEach(x => p[x.type] = x.value); const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+p.month - 1];
    return f.replace(/yyyy|MMMM|MMM|MM|dd|HH|mm|ss|d/g, t => ({ yyyy: p.year, MMMM: new Intl.DateTimeFormat('en', { month: 'long', timeZone: tz }).format(d), MMM: M, MM: p.month, dd: p.day, HH: p.hour == '24' ? '00' : p.hour, mm: p.minute, ss: p.second, d: String(+p.day) })[t]); } };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'f'));
function fetch(url, o = {}) { const a = ['-s', '-S', '--max-time', String(o.__t || (/googleapis|blogger|github/.test(url) ? 60 : 20)), '-o', TMP + '/b', '-D', TMP + '/h', '-w', '%{http_code}', '-X', (o.method || 'get').toUpperCase(), '-A', 'Mozilla/5.0 (compatible; Google-Apps-Script)'];
  if (o.followRedirects !== false) a.push('-L'); const h = Object.assign({}, o.headers || {}); let body = o.payload, ct = o.contentType;
  if (body != null && typeof body == 'object' && !Array.isArray(body) && !Buffer.isBuffer(body)) { body = new URLSearchParams(body).toString(); ct = ct || 'application/x-www-form-urlencoded'; }
  if (ct) h['Content-Type'] = ct; Object.keys(h).forEach(k => a.push('-H', k + ': ' + h[k])); if (body != null) a.push('--data-binary', '@-'); a.push(url);
  let code = 0; try { code = +cp.execFileSync('curl', a, { input: body != null ? toBuf(body) : undefined, maxBuffer: 1 << 26 }).toString(); } catch (e) { if (!o.muteHttpExceptions) throw new Error('fetch fail ' + url.slice(0, 80)); }
  const buf = fs.existsSync(TMP + '/b') ? fs.readFileSync(TMP + '/b') : Buffer.alloc(0), hd = {}; try { fs.readFileSync(TMP + '/h', 'latin1').split(/\r?\n/).forEach(l => { const m = l.match(/^([^:]+):\s*(.*)$/); if (m) hd[m[1].replace(/(^|-)([a-z])/g, (s, x, y) => x + y.toUpperCase())] = m[2]; }); } catch (e) { }
  try { fs.unlinkSync(TMP + '/b'); fs.unlinkSync(TMP + '/h'); } catch (e) { }
  if (code >= 400 && !o.muteHttpExceptions) throw new Error('Request failed for ' + url.slice(0, 80) + ' returned code ' + code + '. ' + buf.toString().slice(0, 200));
  return { getResponseCode: () => code, getContentText: () => buf.toString('utf8'), getHeaders: () => hd, getAllHeaders: () => hd, getBlob: () => blob(buf, hd['Content-Type']), getContent: () => S8(buf) }; }
global.UrlFetchApp = { fetch, fetchAll: rs => rs.map(r => fetch(typeof r == 'string' ? r : r.url, r)) };
const PROPS = { getProperty: k => KEYS.includes(k) ? (process.env[k] || null) : (state[k] != null ? state[k] : null), setProperty(k, v) { if (!KEYS.includes(k)) state[k] = String(v); return PROPS; }, deleteProperty(k) { delete state[k]; return PROPS; }, getProperties: () => Object.assign({}, state) };
global.PropertiesService = { getScriptProperties: () => PROPS, getUserProperties: () => PROPS };
let TOK = '', TEXP = 0; const tok = () => { if (Date.now() < TEXP) return TOK; const r = JSON.parse(fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: { client_id: process.env.G_CLIENT_ID, client_secret: process.env.G_CLIENT_SECRET, refresh_token: process.env.G_REFRESH, grant_type: 'refresh_token' }, muteHttpExceptions: true }).getContentText()); if (!r.access_token) throw new Error('OAuth fail: ' + (r.error || '?')); TOK = r.access_token; TEXP = Date.now() + (r.expires_in - 300) * 1000; return TOK; };
global.ScriptApp = { getOAuthToken: tok, getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() { } }), everyHours: () => ({ create() { } }), atHour: () => ({ everyDays: () => ({ create() { } }) }) }) }), deleteTrigger() { } };
global.CacheService = { getScriptCache: () => { const M = global.__CM || (global.__CM = {}); return { get: k => (k in M ? M[k] : null), put: (k, v) => { M[k] = String(v); }, remove: k => { delete M[k]; } }; } };
global.LockService = { getScriptLock: () => ({ tryLock: () => true, waitLock() { }, releaseLock() { } }) };
global.MailApp = { sendEmail() { } }; global.Session = { getEffectiveUser: () => ({ getEmail: () => 'rozgaradda.info@gmail.com' }) };
global.DriveApp = new Proxy({}, { get: () => () => { throw new Error('DriveApp n/a'); } });
// Code.js load + engine patches (sheet ke neeche se kaam, taaki Apps Script se takkar na ho)
let src = fs.readFileSync(__dirname + '/Code.js', 'utf8');
src = src.replace(".sort((a, b) => /news\\.google/.test(a.content) - /news\\.google/.test(b.content)).slice(0, 60)", ".sort((a, b) => (/news\\.google/.test(a.content) - /news\\.google/.test(b.content)) || (b.row - a.row)).slice(0, 60)").replace("range: 'Q!C' + f[0]", "range: 'Q!C' + RMAP(f[0])").replace("(JSON.parse(UrlFetchApp.fetch(A + '?status=draft&view=ADMIN&fetchBodies=true&maxResults=500&fields=items(id,title,labels,content)', { headers: H }).getContentText()).items || [])", "[]"); // ENGINE_NO_DRAFTS: drafts sirf Apps Script dekhe
global.ENG = 1; vm.runInThisContext(src, { filename: 'Code.js' });
// row number badal sakte hain (Apps Script bhi rows delete karta hai) -> title se dobara dhoondo
const RT = {}; const oqi = qItems; qItems = () => { const r = oqi(); r.forEach(x => RT[x.row] = x.title); return r; };
const cur = () => { const v = JSON.parse(fetch(SA + qId() + '/values/Q!B2:D3000', { headers: { Authorization: 'Bearer ' + tok() } }).getContentText()).values || [], m = {}, bl = {}; v.forEach((x, i) => { const k = !x[2] || x[2] == 'retry'; if (x[0] && (!m[x[0]] || (k && !bl[x[0]]))) { m[x[0]] = i + 2; if (k) bl[x[0]] = 1; } }); return m; };
let CM = null; global.RMAP = r => { CM = CM || cur(); return CM[RT[r]] || 0; };
const remap = rows => { const m = cur(); return rows.map(r => m[RT[r]]).filter(Boolean); };
const oDel = qDel, oMark = qMark; qDel = rows => oDel(remap(rows)); qMark = (rows, st) => oMark(remap(rows), st);
qClean = qDedup = qOld = digLeft = () => { };
// state load
const loadState = () => { try { const g = gh('get', GHR + '/contents/engine/state.json'); if (g.getResponseCode() == 200) state = JSON.parse(Buffer.from(JSON.parse(g.getContentText()).content, 'base64').toString()); } catch (e) { } };
loadState(); let runs = 0;
try { while (Date.now() - T0 < LIMIT) { if (capLeft() <= 0) { Logger.log('ENGINE: window closed'); break; } const before = qItems().length; if (!before) { Logger.log('ENGINE: sheet khali'); break; } CM = null; aiDrafts(); runs++; Logger.log('ENGINE round ' + runs + ' done, ' + Math.round((Date.now() - T0) / 60000) + ' min'); } }
catch (e) { Logger.log('ENGINE ERR ' + e.stack); process.exitCode = 1; }
finally { try { const sa = JSON.parse(process.env.GSA_JSON || 'null'); if (sa && sa.private_key) { const now = Math.floor(Date.now() / 1000), b = x => Buffer.from(JSON.stringify(x)).toString('base64url'), un = b({ alg: 'RS256', typ: 'JWT' }) + '.' + b({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/indexing', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }), sig = require('crypto').createSign('RSA-SHA256').update(un).sign(sa.private_key, 'base64url'); const at = JSON.parse(fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: un + '.' + sig }, muteHttpExceptions: true }).getContentText()).access_token; if (at) { const done = JSON.parse(state.IDX || '[]'), f = JSON.parse(fetch('https://www.rozgaradda.info/feeds/posts/summary?alt=json&max-results=50', { muteHttpExceptions: true }).getContentText()).feed.entry || []; let n = 0, bad = 0; f.filter(e => /Latest Jobs/.test(JSON.stringify(e.category || [])) && !/result|admit|answer key|cut.?off|merit/i.test(e.title.$t)).map(e => e.link.filter(l => l.rel == 'alternate')[0].href).filter(u => done.indexOf(u) < 0).slice(0, 40).forEach(u => { const c = fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + at }, payload: JSON.stringify({ url: u, type: 'URL_UPDATED' }), muteHttpExceptions: true }); if (c.getResponseCode() == 200) { done.push(u); n++; } else if (bad++ < 1) Logger.log('IDX ERR ' + c.getResponseCode() + ' ' + c.getContentText().slice(0, 150)); }); state.IDX = JSON.stringify(done.slice(-600)); Logger.log('IDX sent ' + n); } else Logger.log('IDX no token'); } } catch (e) { Logger.log('IDX ' + e.message); }
  try { delete state.AI_TRIED; ghPut('engine/state.json', JSON.stringify(state), 'engine state'); } catch (e) { Logger.log('STATE ' + e.message); } }
