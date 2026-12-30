import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
mkdirSync('frontend/public/images',{recursive:true});
for(const f of readdirSync('frontend/images-src')){
  if(!f.endsWith('.b64')) continue;
  const name=f.slice(0,-4);
  const dest=name.startsWith('og-')?`frontend/public/${name}`:`frontend/public/images/${name}`;
  writeFileSync(dest,Buffer.from(readFileSync(`frontend/images-src/${f}`,'utf8'),'base64'));
}
console.log('images decoded');
