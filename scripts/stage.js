// Copie dans dist/extension uniquement les fichiers publiés de l'extension.
// Le lint Mozilla et le zip des stores portent sur ce dossier : ce qui est
// vérifié est exactement ce qui est publié.
import { cpSync, rmSync } from 'node:fs';

export const FILES = ['manifest.json', 'mask.js', '_locales', 'icons', 'LICENSE'];

rmSync('dist/extension', { recursive: true, force: true });
for (const f of FILES) cpSync(f, `dist/extension/${f}`, { recursive: true });
