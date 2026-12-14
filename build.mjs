// Produce a standalone static site. Prefer a separate MP4 if one is supplied.
import { readFileSync, writeFileSync, copyFileSync, cpSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const video = 'media/recorrido.mp4';
if (!existsSync(video)) {
  const source = readFileSync('LUMEN-Prisma.html', 'utf8');
  const match = source.match(/"media\/recorrido\.mp4":\["video\/mp4","([A-Za-z0-9+/=]+)"\]/);
  if (!match) throw Error('No se encontró el recorrido en LUMEN-Prisma.html');
  const bytes = Buffer.from(match[1], 'base64');
  if (createHash('sha256').update(bytes).digest('hex') !== '94b79c6ea4bfeb042047c74c1c6c4b835c04aa1e8e9a95beca71e9b5b9078d66')
    throw Error('El video integrado cambió. Comprueba el original antes de publicar.');
  mkdirSync('media', {recursive:true});
  writeFileSync(video, bytes, {flag:'wx'});
}
mkdirSync('dist', {recursive:true});
for(const f of ['index.html','prism.js','site.js','site.css'])copyFileSync(f,'dist/'+f);
for(const dir of ['media','fonts'])cpSync(dir,'dist/'+dir,{recursive:true});
