// Test de l'extension installée dans un vrai Firefox (headless), piloté via
// geckodriver (WebDriver). Prérequis : `npm run build`, firefox et geckodriver.
// Usage : npm run test:firefox
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const { version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
const ZIP = `dist/hide-card-number-${version}.zip`;
const DRIVER = 'http://127.0.0.1:4471';
const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';

const children = [
  spawn('geckodriver', ['--port', '4471'], { stdio: 'ignore' }),
  spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { stdio: 'ignore' }),
  spawn('python3', ['-m', 'http.server', '8124', '--bind', '127.0.0.1'], { stdio: 'ignore' }),
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wd(method, path, body) {
  const res = await fetch(DRIVER + path, {
    method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${path} : ${json.value?.message || res.status}`);
  return json.value;
}

async function waitUntilUp(url) {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url)).ok) return; } catch { /* pas encore prêt */ }
    await sleep(100);
  }
  throw new Error(`${url} ne répond pas`);
}

let session;
let failed = false;
try {
  await Promise.all([waitUntilUp(`${DRIVER}/status`), waitUntilUp('http://127.0.0.1:8123/'), waitUntilUp('http://127.0.0.1:8124/')]);

  session = (await wd('POST', '/session', {
    capabilities: { alwaysMatch: { browserName: 'firefox', 'moz:firefoxOptions': { args: ['-headless'] } } },
  })).sessionId;
  const s = `/session/${session}`;

  const addon = await wd('POST', `${s}/moz/addon/install`, { addon: readFileSync(ZIP).toString('base64'), temporary: true });
  console.log(`Extension installée dans Firefox : ${addon}`);

  await wd('POST', `${s}/url`, { url: 'http://127.0.0.1:8123/tests/fixtures/shop.html' });
  const iframe = await wd('POST', `${s}/element`, { using: 'css selector', value: 'iframe' });
  await wd('POST', `${s}/frame`, { id: iframe });

  const type = async (selector, text) => {
    const el = await wd('POST', `${s}/element`, { using: 'css selector', value: selector });
    await wd('POST', `${s}/element/${el[ELEMENT]}/value`, { text });
    return el;
  };
  await type('#num', '5555 5555 5555 4444');
  await type('#cvc', '321');
  const name = await type('#name', 'Jane Doe');
  await wd('POST', `${s}/element/${name[ELEMENT]}/click`, {});

  const read = () => wd('POST', `${s}/execute/sync`, {
    args: [],
    script: `
      const shown = (id) => {
        const b = document.getElementById(id).getBoundingClientRect();
        const o = [...document.querySelectorAll('div[aria-hidden="true"]')].find((d) =>
          d.style.display !== 'none' && Math.abs(parseFloat(d.style.left) - b.left) < 1 && Math.abs(parseFloat(d.style.top) - b.top) < 1);
        return o ? o.textContent : null;
      };
      return { num: shown('num'), cvc: shown('cvc'), name: shown('name'), value: document.getElementById('num').value };`,
  });

  const expected = { num: '5555 •••• •••• 4444', cvc: '•••', name: null, value: '5555 5555 5555 4444' };
  let got;
  for (let i = 0; i < 30; i++) {
    got = await read();
    if (isDeepStrictEqual(got, expected)) break;
    await sleep(100);
  }
  if (!isDeepStrictEqual(got, expected)) {
    failed = true;
    console.error('Firefox : ÉCHEC\n attendu :', expected, '\n obtenu  :', got);
  } else {
    console.log('Firefox : OK — masquage dans un formulaire intégré depuis un autre site', got);
  }
} catch (e) {
  failed = true;
  console.error('Firefox : ERREUR', e.message);
} finally {
  if (session) await wd('DELETE', `/session/${session}`).catch(() => {});
  for (const c of children) c.kill();
}
process.exit(failed ? 1 : 0);
