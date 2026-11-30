// Vérifie automatiquement (en CI) les promesses de confidentialité affichées
// dans le README : aucune permission, aucun accès réseau, aucun stockage,
// aucun code chargé ou évalué dynamiquement. Échoue si l'une est rompue.
import { readFileSync } from 'node:fs';

const errors = [];
const fail = (msg) => errors.push(msg);

// --- manifest.json -------------------------------------------------------
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));

for (const key of [
  'permissions', 'optional_permissions', 'host_permissions', 'optional_host_permissions',
  'background', 'externally_connectable', 'web_accessible_resources',
  'content_security_policy', 'chrome_url_overrides', 'devtools_page', 'oauth2', 'key', 'update_url',
]) {
  if (key in manifest) fail(`manifest.json : la clé "${key}" n'est pas autorisée`);
}
if (manifest.manifest_version !== 3) fail('manifest.json : Manifest V3 attendu');

// Déclaration Firefox : aucune donnée collectée, rien d'optionnel.
const dataCollection = manifest.browser_specific_settings?.gecko?.data_collection_permissions;
if (JSON.stringify(dataCollection?.required) !== '["none"]' || dataCollection?.optional?.length) {
  fail('manifest.json : data_collection_permissions doit déclarer { "required": ["none"] }');
}

const scripts = (manifest.content_scripts || []).flatMap((cs) => [...(cs.js || []), ...(cs.css || [])]);
if (scripts.length !== 1 || scripts[0] !== 'mask.js') {
  fail(`manifest.json : seul mask.js doit être injecté (trouvé : ${scripts.join(', ') || 'rien'})`);
}

// --- mask.js -------------------------------------------------------------
// Commentaires retirés pour ne pas déclencher sur les URL de l'en-tête.
const code = readFileSync('mask.js', 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|\s)\/\/[^\n]*/g, '$1');

const forbidden = [
  [/\bfetch\s*\(/, 'requête réseau (fetch)'],
  [/XMLHttpRequest/, 'requête réseau (XMLHttpRequest)'],
  [/WebSocket|EventSource|RTCPeerConnection/, 'connexion réseau'],
  [/sendBeacon/, 'envoi de données (sendBeacon)'],
  [/https?:\/\//, 'URL externe'],
  [/\bimport\s*\(|importScripts/, 'chargement de code'],
  [/\beval\s*\(|new\s+Function|setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/, 'évaluation de code'],
  [/innerHTML|outerHTML|insertAdjacentHTML|document\.write/, 'injection de HTML'],
  [/\b(chrome|browser)\s*\./, 'API d\'extension (stockage, messages…)'],
  [/localStorage|sessionStorage|indexedDB|document\.cookie|caches\./, 'stockage de données'],
  [/postMessage/, 'communication avec d\'autres pages'],
  [/\.src\s*=|\.href\s*=|new\s+Image\b/, 'chargement de ressource externe'],
];
for (const [re, what] of forbidden) {
  if (re.test(code)) fail(`mask.js : ${what} interdit (${re})`);
}

for (const [, tag] of code.matchAll(/createElement\(\s*['"`]([\w-]+)['"`]\s*\)/g)) {
  if (!['div', 'span'].includes(tag)) fail(`mask.js : création d'un élément <${tag}> interdite`);
}

if (errors.length) {
  console.error('Vérification de confidentialité : ÉCHEC\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('Vérification de confidentialité : OK');
console.log('- aucune permission, aucun script d\'arrière-plan, seul mask.js est injecté');
console.log('- aucun accès réseau, aucun stockage, aucun code ou HTML dynamique');
