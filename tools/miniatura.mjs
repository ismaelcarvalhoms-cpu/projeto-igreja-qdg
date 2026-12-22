// Gera public/miniatura.png (1200 x 630) a partir do desenho atual do painel.
// Roda no GitHub Actions antes de publicar, então a miniatura sempre acompanha o site.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const pagina = pathToFileURL(path.resolve('public/index.html')).href;
const saida = path.resolve('public/miniatura.png');

const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light' });
await pg.goto(pagina, { waitUntil: 'networkidle' });
await pg.waitForTimeout(500);
await pg.evaluate(() => {
  document.querySelectorAll('#devs > text').forEach(t => (t.style.display = 'none'));
  const s = document.getElementById('pn');
  const p1 = !document.getElementById('st2');
  s.setAttribute('viewBox', p1 ? '70 20 332 332' : '70 20 332 490');
  s.style.width = '332px';
  s.style.height = p1 ? '332px' : '490px';
});
const painel = (await pg.locator('#pn').screenshot({ omitBackground: true })).toString('base64');

const fases = [['L1 · som', '#2C2C2C'], ['L2', '#E24B4A'], ['L3', '#7B2FBE']]
  .map(([t, c]) => `<span style="background:${c};border-radius:999px;padding:8px 16px;font-size:18px;font-weight:800">${t}</span>`).join('');
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;500;800&display=swap" rel="stylesheet"></head>
<body style="margin:0"><div style="width:1200px;height:630px;display:flex;background:linear-gradient(135deg,#123456,#1F4E79 60%,#2B6CA8);font-family:'Libre Franklin',Arial,sans-serif;color:#fff;overflow:hidden">
<div style="flex:1;padding:64px 40px 56px 64px;display:flex;flex-direction:column;justify-content:center">
<div style="font-size:20px;letter-spacing:.14em;text-transform:uppercase;opacity:.8;font-weight:700">Projeto elétrico</div>
<div style="font-size:64px;font-weight:800;line-height:1.05;margin:16px 0 22px">Quadro Geral<br>Igreja Ágape</div>
<div style="font-size:24px;line-height:1.4;opacity:.92">Painel 400 × 400 com barramento espinha de peixe · 380/220 V · geral 80 A</div>
<div style="display:flex;gap:10px;margin-top:28px">${fases}</div>
<div style="margin-top:auto;font-size:17px;opacity:.75">Memória de cálculo · lista de materiais · balanceamento de cargas</div></div>
<div style="width:520px;display:flex;align-items:center;justify-content:center;background:#F6F7F9;clip-path:polygon(9% 0,100% 0,100% 100%,0 100%)">
<img src="data:image/png;base64,${painel}" style="max-height:560px;max-width:440px;margin-left:50px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))"></div>
</div></body></html>`;
const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(html, { waitUntil: 'networkidle' });
await og.waitForTimeout(300);
await og.screenshot({ path: saida });
await browser.close();
console.log('Miniatura gerada:', saida);
