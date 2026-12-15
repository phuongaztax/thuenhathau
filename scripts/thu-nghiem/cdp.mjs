// Mở trang trong Edge headless (thời gian thật), chờ, in document.title
import { spawn } from 'node:child_process';
const [,, url, waitMs = '25000', prof] = process.argv;
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const p = spawn(edge, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 50; i++) { try { const l = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const t = l.find(x => x.type === 'page'); if (t) { ws = t.webSocketDebuggerUrl; break } } catch {} await sleep(200) }
const sock = new WebSocket(ws); let id = 0; const pend = {};
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; sock.send(JSON.stringify({ id: i, method, params })) });
sock.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m.result) };
await new Promise(r => sock.onopen = r);
await send('Page.navigate', { url });
const end = Date.now() + +waitMs; let title = '';
while (Date.now() < end) { await sleep(1000); const r = await send('Runtime.evaluate', { expression: 'document.title' }); title = r?.result?.value || ''; if (/^RESULT/.test(title)) break }
console.log(title);
sock.close(); p.kill();
process.exit(0);
