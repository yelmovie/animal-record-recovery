import { mkdir, copyFile, readFile, writeFile, stat, unlink } from 'node:fs/promises';
import { SCAN_3D } from '../src/expedition.js';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ASSETS } from '../src/assets.js';
import { STORIES } from '../src/story-player.js';
import { CONCEPTS } from '../src/concepts.js';
import { VOICE_LINES } from '../src/voice-lines.js';
import { RUN_ART, PART_ART } from '../src/link-course.js';
import { ENCOUNTER_SOUNDS, REWARD_SOUNDS, MUSIC_FILES } from '../src/audio.js';
import { REWARD_CARDS } from '../src/village-rewards.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=['index.html',...['korean.js','choice-order.js','research-report.js','motion-video.js','tablet.css','campaign.js','campaign-views.js','campaign.css','inquiry.js','inquiry-views.js','inquiry.css','adventure-app.js','expedition.js','model.js','navigation.js','audio.js','drag.js','assets.js','presentation.js','settings-content.js','mission-views.js','shell-views.js','trail-map.js','village.js','adventure.css','view3d.js','stage3d.js','scanner3d.js','dome3d.js',...['three.module.min.js','three.core.min.js','GLTFLoader.js','BufferGeometryUtils.js','LICENSE.txt'].map(f=>`vendor/three/${f}`)].map(f=>`src/${f}`),
  'assets/og/animal-record-recovery-pond-v2.jpg','assets/generated/reed-web.webp','assets/generated/lotus_leaf-web.webp',
  ...['raccoon-web','biomes-web','investigation'].map(f=>`assets/${f}.webp`),
  ...Object.entries(ASSETS).filter(([id])=>id!=='case').map(([,a])=>`assets/generated/${a.src}.webp`),
  ...['dome-ground-web','nature-materials-web','workshop-atlas','terrain-atlas-web','museum-opening','trail-map','explorer','duck','butterfly','goldfish','bee','snail','bat','hen','field-kit','field-desk-web','sparrow','spider','ant','penguin','ostrich','dolphin','mole'].map(f=>`assets/adventure/${f}.webp`),
  ...['tap','correct','wrong','star','stamp','fanfare','talk','step','door','page','unlock','unlock-sparkle','jump',...ENCOUNTER_SOUNDS].map(f=>`assets/sfx/${f}.mp3`),
  ...MUSIC_FILES,'assets/adventure/swim-shoe-v2.webp','assets/adventure/swim-blade-v2.webp',...['compare','sorting','verify','link','experiment','showcase','letter-paper','museum-wall','request-hall','exhibit-plaque'].map(f=>`assets/scenes/${f}.webp`),
  'assets/videos/motion/swimmer-web.mp4','assets/videos/motion/swimmer.webp',
  ...['frog','crab','duck','rabbit','butterfly','marine','camel','penguin'].flatMap(id=>[`assets/videos/motion/${id}-web.mp4`,`assets/videos/motion/${id}.webp`]),
  // The scanner loads models/scan/ (40k, 1024px) and the dome models/dome/; full models stay out of the deploy.
  ...SCAN_3D.map(f=>`assets/models/scan/${f}.glb`),
  ...['frog','crab','duck','rabbit','butterfly','marine','camel','penguin'].map(f=>`assets/models/dome/${f}.glb`),
  ...['village.json',...['1','2','3','4','5','core','gallery'].map(id=>`restore-${id}.webp`),...['haru','mori','researcher','ranger','engineer'].map(id=>`${id}.webp`),...['talk','enter','lock','unlock','sparkle'].map(id=>`marker-${id}.webp`)].map(f=>`assets/village/${f}`),
  ...['NanumSquareNeoTTF-bRg.woff2','NanumSquareNeoTTF-cBd.woff2','NanumSquareNeo-OFL.txt','NanumSquareNeo-SOURCE.json','ui-regular.woff2','ui-bold.woff2'].map(f=>`assets/fonts/${f}`)];
files.push('src/workspace.css',...['researcher','curator','ranger','detective','engineer'].map(id=>`assets/residents/${id}-v2.webp`),...['researcher','curator','ranger','detective','engineer'].map(id=>`assets/village/npc-${id}.webp`),...[1,2,3,4,5].flatMap(id=>[`assets/tools/${id}-v2.webp`,`assets/village/recovery-${id}-v2.webp`]),'src/landing.css','assets/adventure/museum-opening-light.webp','assets/adventure/title-logo-light.webp','assets/village/map-base-light.webp','assets/story/intro-poster-light.webp','src/story-player.js','src/story.css',...Object.values(STORIES).map(({video})=>`assets/videos/story/${video}.mp4`),...['intro','outro'].flatMap(kind=>[1,2,3,4].map(i=>`assets/story/${kind}-0${i}.webp`)));
files.push('sw.js','src/record-storage.js','src/build-info.js',...['map-villain-left','map-villain-right','map-hero-reaction','map-ally-reaction'].map(id=>`assets/village/${id}-v2.webp`));
files.push('src/broadcast.css','src/research-diary.css','src/flashlight.js','src/flashlight.css','src/responsive.css','src/museum-notes.css','src/request-sheet.css',...['observation-notebook','museum-placard','museum-pedestal'].map(f=>`assets/museum/${f}.webp`));
// Concept clips (rendered by tools/concept-clips): WebM, MP4 and the last-frame WebP poster for each id.
files.push('src/glass-ui.css');
files.push('src/korean-linebreak.css');
files.push('src/concept-focus.js','src/concept-focus.css','src/concepts.js','src/concept-video.js',...CONCEPTS.flatMap(c=>['webm','mp4','webp'].map(ext=>`assets/concepts/${c.id}.${ext}`)));
files.push('src/stage-map.css','src/layout.css','src/compact.css','src/gallery.css','src/motion-player.css','assets/scenes/museum-gallery-v2.webp','src/studio-brush.js','src/studio.js','src/studio-views.js','src/studio-runtime.js','src/studio.css','src/readability.css');
files.push(...['opening','rabbit','marine','duck','butterfly','camel','penguin','closing'].map(id=>`assets/audio/broadcast/${id}.mp3`));
const dialogueResidents=['researcher','curator','ranger','detective','engineer'];
files.push('src/npc-dialogue.css','assets/audio/npc-dialogue/mori-welcome.mp3',...['mori',...dialogueResidents].map(id=>`assets/residents/dialogue/${id}.webp`),...dialogueResidents.flatMap(id=>['before','after','after-expanded-v2','before-expanded-v2'].map(part=>`assets/audio/npc-dialogue/${id}-${part}.mp3`)),'assets/audio/npc-dialogue/curator-after-v2.mp3');
// Popup and concept-caption voices (2026-11-18), matched by exact on-screen text.
files.push(...Object.values(VOICE_LINES).map(clip=>`assets/audio/${clip}.mp3`));
// Screen 07 in 3D (stage 3 life path): its 3D module is imported on demand, so the walk below does not find it.
files.push('src/choice-lock.js','src/finger-taps.js','src/link-run.css','src/link-run3d.js','src/link-course.js','src/relay.css','src/relay3d.js','src/relay-course.js','src/relay.js','src/relay-views.js','src/map-controls.js',...RUN_ART.map(name=>`assets/relay/${name}.webp`),...PART_ART.map(name=>`assets/adventure/parts/part-${name}.webp`),'assets/adventure/pond-channel.webp','assets/adventure/sea-under.webp');
// Achievement cards for defeated map villains: styles, sounds, and the art and slot thumbnail of each card (the modules are found by the walk below).
files.push('src/print.css','src/certificate.css','assets/adventure/certificate-frame-20261122.webp','assets/ui/certificate-wax-seal-20261123.webp');
files.push('src/reward-cards.css',...REWARD_SOUNDS.map(f=>`assets/sfx/${f}.mp3`),...REWARD_CARDS.flatMap(({id},i)=>['card','thumb'].map(kind=>`assets/reward-cards/${kind}-${i+1}-${id}.webp`)));
// Ship the full runtime, but preload only the static dependencies of the landing screen.
async function walk(file,modules){
  if(modules.has(file))return;
  modules.add(file);
  const source=await readFile(path.join(root,file),'utf8');
  const imports=source.matchAll(/^\s*(?:(?:import|export)\s+[^'";]*?\bfrom\s*|import\s*)['"](\.\.?\/[^'"]+)['"]/gm);
  for(const [,specifier] of imports)await walk(path.posix.join(path.posix.dirname(file),specifier),modules);
}
const preload=new Set(),runtime=new Set();
await walk('src/frontdoor.js',preload);
for(const entry of ['src/adventure-app.js','src/story-player.js','src/village.js'])await walk(entry,runtime);
for(const file of new Set([...preload,...runtime]))if(!files.includes(file))files.push(file);
// Remove only previously generated files named in our own build manifest.
// Authoring assets / unknown files are never recursively removed.
let previous=[];
try{previous=JSON.parse(await readFile(path.join(root,'dist','build-manifest.json'),'utf8')).files||[];}catch{}
for(const item of previous){
  if(typeof item.file!=='string'||files.includes(item.file))continue;
  const target=path.resolve(root,'dist',item.file),relative=path.relative(path.join(root,'dist'),target);
  if(relative.startsWith('..')||path.isAbsolute(relative))throw new Error('Invalid old build path');
  await unlink(target).catch(error=>{if(error.code!=='ENOENT')throw error;});
}
const manifest=[];
const buildInfo={sha:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),builtAt:new Date().toISOString(),dirty:Boolean(execFileSync('git',['diff','HEAD','--','src','scripts','index.html'],{cwd:root,encoding:'utf8'}).trim())};
for(const file of files){
  const source=path.join(root,file),dest=path.join(root,'dist',file);
  await mkdir(path.dirname(dest),{recursive:true});
  if(file==='src/build-info.js')await writeFile(dest,'export const BUILD_INFO='+JSON.stringify(buildInfo)+';\n');
  else if(file==='sw.js')await writeFile(dest,(await readFile(source,'utf8')).replace("const VERSION='development'",`const VERSION='${buildInfo.sha.slice(0,12)}'`));
  else await copyFile(source,dest);
  manifest.push({file,bytes:(await stat(dest)).size,sha256:createHash('sha256').update(await readFile(dest)).digest('hex')});
}
// Check image paths in every stylesheet index.html links, so a newly added sheet can't ship a missing asset.
const sheets=[...(await readFile(path.join(root,'index.html'),'utf8')).matchAll(/<link[^>]+rel="stylesheet"[^>]+href="\.\/(src\/[^"]+\.css)"/g)].map(m=>m[1]);
for(const css of sheets){
  if(!files.includes(css))throw new Error(`Missing build stylesheet: ${css}`);
  for(const match of (await readFile(path.join(root,css),'utf8')).matchAll(/url\(['"]?(\.\.\/assets\/[^'"\)]+)['"]?\)/g)){
    const asset=path.posix.normalize(path.posix.join('src',match[1]));
    if(!files.includes(asset))throw new Error(`Missing build asset: ${asset}`);
  }
}
// One stylesheet instead of ~20: each separate request cost a round trip on classroom Wi-Fi before the first screen.
// Same cascade order as index.html; every sheet lives in src/, so relative url() paths stay valid.
const bundle=(await Promise.all(sheets.map(async css=>`/* ${css} */\n`+await readFile(path.join(root,css),'utf8')))).join('\n');
await writeFile(path.join(root,'dist','src','app.css'),bundle);
manifest.push({file:'src/app.css',bytes:Buffer.byteLength(bundle),sha256:createHash('sha256').update(bundle).digest('hex')});
const html=await readFile(path.join(root,'dist','index.html'),'utf8'),links=[...html.matchAll(/[ \t]*<link[^>]+rel="stylesheet"[^>]+href="\.\/src\/[^"]+\.css"[^>]*>\r?\n?/g)];
let built=html.replace(links[0][0],'<link rel="stylesheet" href="./src/app.css?v='+buildInfo.sha.slice(0,8)+'">\n');for(const m of links.slice(1))built=built.replace(m[0],'');
built=built.replace('</head>',[...preload].map(f=>`<link rel="modulepreload" href="./${f}">`).join('\n')+'\n</head>');
await writeFile(path.join(root,'dist','index.html'),built);
manifest.find(f=>f.file==='index.html').bytes=Buffer.byteLength(built);
await writeFile(path.join(root,'dist','build-manifest.json'),JSON.stringify({...buildInfo,version:JSON.parse(await readFile(path.join(root,'package.json'),'utf8')).version,files:manifest},null,2));
console.log(`Built ${files.length} runtime files, ${(manifest.reduce((n,f)=>n+f.bytes,0)/1024/1024).toFixed(2)} MiB → dist/`);
