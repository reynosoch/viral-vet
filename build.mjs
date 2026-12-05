import {cp, mkdir, access} from 'node:fs/promises';
for (const name of ['index.html','style.css','public.css','appearance.css','theme.js','panel.css','public.js','app.js','map.svg','companeros.webp','mascotas.webp','alpha-avatar.webp','.nojekyll']) {
  await access('site/'+name);
}
await mkdir('docs',{recursive:true});
await cp('site','docs',{recursive:true});
