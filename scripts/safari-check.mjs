/** Temporary: drives real Safari (Mac, and iPhone in Apple's simulator) and prints small screenshots to the log. */
import { spawn, execSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const site = await serve(4310);
const ios = process.argv[2] === 'ios';
const driver = spawn('safaridriver', ['-p', '4444'], { stdio: 'inherit' });
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 1000));
  if (
    await fetch('http://localhost:4444/status').then(
      (r) => r.ok,
      () => false,
    )
  )
    break;
}
const call = async (method, path, body) => {
  const r = await fetch(`http://localhost:4444${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    ...(body && { body: JSON.stringify(body) }),
  });
  const j = await r.json();
  if (j.value?.error) throw new Error(`${path}: ${j.value.error} ${j.value.message}`);
  return j.value;
};
const caps = ios
  ? {
      browserName: 'safari',
      platformName: 'iOS',
      'safari:useSimulator': true,
      'safari:deviceUDID': process.env.UDID,
    }
  : { browserName: 'safari' };
const { sessionId, capabilities } = await call('POST', '/session', {
  capabilities: { alwaysMatch: caps },
});
console.log('SESSION', JSON.stringify(capabilities));
const at = (p) => `/session/${sessionId}${p}`;
const js = (script, ...args) => call('POST', at('/execute/sync'), { script, args });
const later = (script, ...args) => call('POST', at('/execute/async'), { script, args });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0;
const emit = (file, id) => {
  execSync(
    `sips -Z ${ios ? 844 : 900} -s format jpeg -s formatOptions 60 ${file} --out /tmp/s.jpg`,
    { stdio: 'ignore' },
  );
  const data = readFileSync('/tmp/s.jpg').toString('base64');
  for (let i = 0; i < data.length; i += 3000) console.log(`IMG ${id} ${data.slice(i, i + 3000)}`);
};
/** The screen as the operating system sees it. */
const shot = async (name) => {
  const id = `${ios ? 'ios' : 'mac'}-${String(n++).padStart(2, '0')}-${name}`;
  try {
    execSync(
      ios
        ? `xcrun simctl io ${process.env.UDID} screenshot /tmp/o.png`
        : 'screencapture -x /tmp/o.png',
      { stdio: 'ignore' },
    );
    emit('/tmp/o.png', id);
  } catch (e) {
    console.log('NOSHOT', id, String(e).slice(0, 200));
  }
};
const driverShot = async (name) => {
  writeFileSync('/tmp/s.png', Buffer.from(await call('GET', at('/screenshot')), 'base64'));
  emit('/tmp/s.png', `${ios ? 'ios' : 'mac'}-driver-${name}`);
};
const state = () =>
  js(`const g=document.createElement('canvas').getContext('webgl2');const i=g&&g.getExtension('WEBGL_debug_renderer_info');
  return {cls:document.documentElement.className,stage:document.documentElement.dataset.stage,theme:document.documentElement.dataset.theme,gpu:i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):String(g),w:innerWidth,h:innerHeight,dpr:devicePixelRatio,overflow:document.documentElement.scrollWidth-innerWidth,fallback:document.documentElement.dataset.fallback,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,ua:navigator.userAgent}`);
try {
  await call('POST', at('/timeouts'), { script: 60000, pageLoad: 60000 });
  if (!ios) await call('POST', at('/window/rect'), { width: 1440, height: 900 });
  // Control: does this machine's capture show plain text at all?
  await call('POST', at('/url'), {
    url: 'data:text/html,<body style="background:navy;color:white;font:60px sans-serif">Plain text<p style="will-change:transform">Own layer',
  });
  await wait(1500);
  await driverShot('control');
  await shot('control');
  // Theory: closing a throwaway page context also closes the worker's.
  for (const close of [true, false])
    console.log(
      'LOSE',
      close,
      JSON.stringify(
        await later(
          `const done=arguments[arguments.length-1];const g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});if(arguments[0])g.getExtension('WEBGL_lose_context').loseContext();
      const w=new Worker(URL.createObjectURL(new Blob(['const g=new OffscreenCanvas(300,300).getContext("webgl2");const o=[g.isContextLost()];setTimeout(()=>o.push(g.isContextLost()),300);setTimeout(()=>{o.push(g.isContextLost(),!!g.createShader(g.VERTEX_SHADER));postMessage(o)},1500)'])));w.onmessage=e=>done(e.data);setTimeout(()=>done('timeout'),9000)`,
          close,
        ),
      ),
    );
  await call('POST', at('/url'), { url: `${site.url}` });
  for (const t of [250, 500, 500, 500, 700]) {
    await wait(t);
    await shot('entrance');
  }
  await wait(6000);
  console.log(
    'PROBE',
    JSON.stringify(
      await later(`const done=arguments[arguments.length-1];const o={};
    for(const f of [true,false]){const g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:f});o['page caveat='+f]=!!g}
    const w=new Worker(URL.createObjectURL(new Blob(['const o={};for(const f of [undefined,true,false]){try{const c=new OffscreenCanvas(8,8);const g=c.getContext("webgl2",f===undefined?{}:{failIfMajorPerformanceCaveat:f});o["worker caveat="+f]=!!g}catch(e){o["worker caveat="+f]=String(e)}}try{const g=new OffscreenCanvas(8,8).getContext("webgl");o.webgl1=!!g}catch(e){o.webgl1=String(e)}o.raf=typeof requestAnimationFrame;postMessage(o)'])));
    w.onmessage=e=>done({...o,...e.data});w.onerror=e=>done({...o,err:e.message});setTimeout(()=>done({...o,timeout:true}),8000)`),
    ),
  );
  console.log('STATE', JSON.stringify(await state()));
  await shot('hero');
  await driverShot('hero');
  // Real scrolling, with the page's own frame rate and the errors it meets.
  const ride =
    await later(`const done=arguments[arguments.length-1];const f=[];let last=performance.now(),y=0;
    const end=document.querySelector('#skills').getBoundingClientRect().top+scrollY;
    const step=(now)=>{f.push(now-last);last=now;y+=innerHeight/45;scrollTo({top:y,behavior:'instant'});if(y<end)requestAnimationFrame(step);else{f.sort((a,b)=>a-b);done({frames:f.length,mean:f.reduce((a,b)=>a+b)/f.length,p95:f[Math.floor(f.length*.95)],worst:f.at(-1)})}};requestAnimationFrame(step);`);
  console.log('SCROLL', JSON.stringify(ride));
  const go = async (sel, off, name) => {
    await js(
      `const e=document.querySelector(arguments[0]);scrollTo({top:e.getBoundingClientRect().top+scrollY+arguments[1]*innerHeight,behavior:'instant'})`,
      sel,
      off,
    );
    await wait(ios ? 3500 : 1600);
    await shot(name);
  };
  await go('#about', ios ? -0.45 : -0.5, 'hero-to-about');
  await go('#about', 0, 'about');
  await go('#stack', ios ? -0.5 : -0.4, 'about-to-stack');
  await go('[data-layer]:nth-child(2)', ios ? -0.5 : 0, 'stack');
  await go('app-loom', -0.12, 'skills');
  await go('#experience', 0.1, 'experience');
  await go('article:has(app-demo-allocate)', -0.08, 'project-ar');
  await go('article:has(app-demo-clauses)', -0.08, 'project-tax');
  await go('article:has(app-demo-game)', -0.08, 'project-game');
  await go('#contact', ios ? 0.5 : 0, 'contact');
  await js('scrollTo({top:0,behavior:"instant"})');
  await wait(1500);
  await js('document.querySelector(".theme").click()');
  await wait(300);
  await shot('lamp');
  await wait(1700);
  await shot('light');
  console.log('STATE', JSON.stringify(await state()));
} finally {
  await call('DELETE', at('')).catch(() => {});
  driver.kill();
  site.close();
}
process.exit(0);
