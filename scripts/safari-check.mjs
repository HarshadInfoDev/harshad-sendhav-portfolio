/** Temporary: real Safari on Apple's iPhone simulator, driven by the page itself (no WebDriver). */
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const site = await serve(4310);
const udid = process.env.UDID;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let job;
let waiting;
const results = new Map();
let id = 0;
const agent = `(()=>{const E=(e)=>fetch('/__log',{method:'POST',body:String(e)});addEventListener('error',e=>E('ERROR '+e.message+' '+(e.filename||'')));addEventListener('unhandledrejection',e=>E('REJECT '+e.reason));
const loop=async()=>{for(;;){let j;try{j=await(await fetch('/__next',{cache:'no-store'})).json()}catch{await new Promise(r=>setTimeout(r,500));continue}
if(!j.id)continue;let v;try{v=await(new Function('return (async()=>{'+j.code+'})()'))()}catch(e){v='THROW '+e}
await fetch('/__done?id='+j.id,{method:'POST',body:JSON.stringify(v===undefined?null:v)})}};loop()})();`;
const proxy = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__next') {
    const give = (j) => res.end(JSON.stringify(j));
    if (job) {
      give(job);
      job = undefined;
      return;
    }
    waiting?.({});
    waiting = give;
    setTimeout(() => waiting === give && ((waiting = undefined), give({})), 8000);
    return;
  }
  if (url.pathname.startsWith('/__')) {
    let body = '';
    for await (const c of req) body += c;
    if (url.pathname === '/__log') console.log('PAGE', body);
    else results.get(+url.searchParams.get('id'))?.(JSON.parse(body));
    res.end();
    return;
  }
  const r = await fetch('http://localhost:4310' + req.url);
  let body = Buffer.from(await r.arrayBuffer());
  const type = r.headers.get('content-type') ?? '';
  if (type === 'text/html') body = body.toString().replace('<head>', `<head><script>${agent}</script>`);
  res.writeHead(r.status, { 'content-type': type });
  res.end(body);
});
await new Promise((r) => proxy.listen(4320, r));
const base = 'http://localhost:4320/harshad-sendhav-portfolio/';
const js = (code, limit = 60000) =>
  new Promise((done, fail) => {
    const n = ++id;
    const t = setTimeout(() => fail(new Error('no answer: ' + code.slice(0, 80))), limit);
    results.set(n, (v) => (clearTimeout(t), done(v)));
    const j = { id: n, code };
    if (waiting) {
      const w = waiting;
      waiting = undefined;
      w(j);
    } else job = j;
  });
const open = (q = '') => {
  job = undefined;
  execSync(`xcrun simctl openurl ${udid} "${base}${q}"`, { timeout: 90000 });
};
let n = 0;
const shot = (name) => {
  const tag = `ios-${String(n++).padStart(2, '0')}-${name}`;
  try {
    execSync(`xcrun simctl io ${udid} screenshot /tmp/o.png`, { stdio: 'ignore', timeout: 40000 });
    execSync('sips -Z 844 -s format jpeg -s formatOptions 62 /tmp/o.png --out /tmp/s.jpg', { stdio: 'ignore' });
    const data = readFileSync('/tmp/s.jpg').toString('base64');
    for (let i = 0; i < data.length; i += 3000) console.log(`IMG ${tag} ${data.slice(i, i + 3000)}`);
  } catch (e) {
    console.log('NOSHOT', tag, String(e).slice(0, 160));
  }
};
const STATE = `const r=document.documentElement;const g=document.createElement('canvas').getContext('webgl2');const i=g&&g.getExtension('WEBGL_debug_renderer_info');
return {cls:r.className,scene:r.dataset.scene,theme:r.dataset.theme,fallback:r.dataset.fallback,gpu:i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):String(g),w:innerWidth,h:innerHeight,dpr:devicePixelRatio,overflow:r.scrollWidth-innerWidth,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,bar:document.querySelector('meta[name=theme-color]').content,ua:navigator.userAgent}`;
const state = async (label) => console.log('STATE', label, JSON.stringify(await js(STATE, 90000)));
const go = async (sel, off, name) => {
  await js(`const e=document.querySelector(${JSON.stringify(sel)});scrollTo({top:e.getBoundingClientRect().top+scrollY+${off}*innerHeight,behavior:'instant'})`);
  await wait(3500);
  shot(name);
};
let code = 0;
try {
  open();
  await state('first load');
  // A second load is warm, so the entrance can be filmed.
  await js('setTimeout(()=>location.reload(),50)');
  await wait(1500);
  await js(`return new Promise(d=>{const t=setInterval(()=>{if(document.documentElement.classList.contains('stage-live')){clearInterval(t);d(1)}},30)})`, 120000);
  for (let i = 0; i < 4; i++) shot('entrance');
  await wait(5000);
  await state('hero');
  shot('hero');
  console.log(
    'SCROLL',
    JSON.stringify(
      await js(`return new Promise(done=>{const f=[];let last=performance.now(),y=0;const end=document.querySelector('#skills').getBoundingClientRect().top+scrollY;
      const step=(now)=>{f.push(now-last);last=now;y+=innerHeight/45;scrollTo({top:y,behavior:'instant'});if(y<end)requestAnimationFrame(step);else{f.sort((a,b)=>a-b);done({frames:f.length,mean:f.reduce((a,b)=>a+b)/f.length,p95:f[Math.floor(f.length*.95)],worst:f.at(-1)})}};requestAnimationFrame(step)})`, 180000),
    ),
  );
  await go('#about', -0.45, 'hero-to-about');
  await go('#about', 0, 'about');
  await go('[data-layer]:nth-child(2)', -0.5, 'stack');
  await go('app-loom', -0.12, 'skills');
  await go('#experience', 0.1, 'experience');
  await go('#projects article', -0.08, 'project-1');
  await go('#projects article:has(app-demo-game), #projects', -0.08, 'project');
  await go('#contact', 0.5, 'contact');
  await state('contact');
  await js(`scrollTo({top:0,behavior:'instant'})`);
  await wait(1500);
  await js(`document.querySelector('.theme').click()`);
  await wait(2500);
  shot('light');
  await state('light');
  await js(`setTimeout(()=>{localStorage.setItem('theme','dark');location.href='${base}?stage=off'},50)`);
  await wait(9000);
  await state('fallback');
  shot('fallback');
  await go('[data-layer]:nth-child(2)', -0.5, 'fallback-stack');
} catch (e) {
  console.log('FAILED', e);
  shot('failure');
  code = 1;
}
proxy.close();
site.close();
process.exit(code);
