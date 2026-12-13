import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import production from '../src/content/passage.js';
import {references} from '../src/content/references.js';
import {gamePrototypes} from '../src/content/gamePrototypes.js';
import {check} from './productionSchema.js';
const root=fileURLToPath(new URL('../',import.meta.url));
try{
 const doc=process.argv.includes('--stdin')?JSON.parse(fs.readFileSync(0,'utf8')):production;
 check(doc);
 for(const {clip} of doc.radio)if(clip&&!fs.existsSync(path.join(root,'assets/audio/fog-passage',clip+'.mp3')))throw Error('Нет записи '+clip+'.mp3');
 if(references.some(r=>!(r.note||r.gameConnection)||!r.article||!r.url?.startsWith('https://')||(r.image&&!fs.existsSync(path.join(root,'assets/encyclopedia',r.image)))))throw Error('Проверьте статьи и ссылки атласа');
 for(const entry of references){
   const plates=entry.gallery||[];
   if(['Авиация','Корабли','Живопись'].includes(entry.category)&&!entry.image&&!plates.length)throw Error('Нет иллюстрации: '+entry.title);
   for(const plate of plates)if(!plate.caption||!plate.credit||!plate.license||!plate.source?.startsWith('https://')||
     (!(entry.category==='Чертежи'&&plate.file.startsWith('https://')&&new URL(plate.file).origin===new URL(plate.source).origin)&&!fs.existsSync(path.join(root,'assets/encyclopedia',plate.file))))throw Error('Проверьте иллюстрацию: '+entry.title);
 }
 for(const entry of gamePrototypes){
   if(entry.family && !entry.models?.length)throw Error('Нет игрового вида: '+entry.title);
   for(const plate of [...(entry.models||[]),...(entry.plans||[]),...(entry.modelViews||[])]){
     if(!plate.caption || !fs.existsSync(path.join(root,'assets/encyclopedia',plate.file)))
       throw Error('Проверьте игровые изображения: '+entry.title+' / '+plate.file);
   }
 }
 const linked=new Set(gamePrototypes.flatMap(entry=>entry.files));
 for(const file of linked)if(!fs.existsSync(path.join(root,file)))throw Error('Устаревшая привязка прототипа: '+file);
 for(const name of fs.readdirSync(path.join(root,'assets/benchmark/models'),{recursive:true})){
   if(/\.(gltf|glb)$/i.test(name)&&!linked.has('assets/benchmark/models/'+name))throw Error('Нет ориентира для модели '+name);
 }
 const families=['assets/aircraft','assets/buildings','assets/character','assets/workshop','assets/textures/nomad','assets/benchmark/textures','src/props'];
 for(const dir of families)for(const file of fs.readdirSync(path.join(root,dir),{recursive:true})){
   if(/\.(glb|gltf|js|png|jpe?g|webp)$/i.test(file)&&!linked.has(dir+'/'+file))throw Error('Добавьте исторический или художественный ориентир: '+dir+'/'+file);
 }
 console.log('Прототипы игры: '+gamePrototypes.length+' карточек, '+linked.size+' привязанных файлов.');
 console.log('Проверены главы, персонажи, сценарий, кадры, звук, эффекты и '+references.length+' записей атласа.');
}catch(e){console.error(e.message);process.exitCode=1;}
