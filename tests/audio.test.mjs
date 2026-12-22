import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {soundName,encounterSound,ENCOUNTER_SOUNDS} from '../src/audio.js';
import {withParticle} from '../src/korean.js';

test('synth-only sounds keep their own voice instead of falling back to tap', () => {
  assert.equal(soundName('drop'), 'drop');
  assert.equal(soundName('star'), 'star');
  assert.equal(soundName(true), 'correct');
  assert.equal(soundName(false), 'tap');
  assert.equal(soundName('nope'), 'tap');
  assert.equal(soundName(undefined), 'tap');
});

test('dynamic place names get the right particle', () => {
  assert.equal(withParticle('안전모'), '안전모를');
  assert.equal(withParticle('생태의 물가','으로/로'), '생태의 물가로');
  assert.equal(withParticle('관찰의 숲','이야/야'), '관찰의 숲이야');
  assert.equal(withParticle('‘물갈퀴’','은/는'), '‘물갈퀴’는');
});

test('map villain events map to their own sounds and every file ships', () => {
  assert.equal(encounterSound('swing',1), 'encounter-swing');
  assert.equal(encounterSound('hit',1), 'encounter-one');
  assert.equal(encounterSound('hit',2), 'encounter-two');
  assert.equal(encounterSound('finish',3), 'encounter-heavy');
  assert.equal(encounterSound('exit',3), 'encounter-exit');
  assert.equal(encounterSound('appear',0), 'encounter-appear');
  assert.equal(encounterSound('contact',0), 'encounter-contact');
  assert.equal(encounterSound('victory',0), 'encounter-victory');
  assert.equal(encounterSound('unknown',0), null);
  for(const name of ENCOUNTER_SOUNDS){
    assert.equal(soundName(name), name);
    assert.ok(existsSync(new URL(`../assets/sfx/${name}.mp3`, import.meta.url)), `${name}.mp3 is missing`);
  }
});

test('music ducks by label: it comes back only when every voice has let go, and a volume sync does not undo it', async () => {
  const {duckMusic,setMusicVolume,musicLevel,MUSIC_DUCK,MUSIC_FILES}=await import('../src/audio.js');
  setMusicVolume(.5);assert.equal(musicLevel(), .5);
  const popup=duckMusic('popup'),npc=duckMusic('npc');
  assert.equal(MUSIC_DUCK, .75);assert.equal(musicLevel(), .375);
  setMusicVolume(.5);assert.equal(musicLevel(), .375, 'a redraw-time volume sync keeps the duck');
  setMusicVolume(.8);assert.ok(Math.abs(musicLevel()-.6)<1e-9, 'the slider moves the ducked level too');
  popup();assert.ok(Math.abs(musicLevel()-.6)<1e-9, 'one voice ending does not release another voice');
  popup();npc();assert.equal(musicLevel(), .8);
  const again=duckMusic('npc');duckMusic('npc');again();assert.equal(musicLevel(), .8, 'one label is one hold, however often it is taken');
  // Activity screens keep the music a little lower, on top of any duck (2026-12-05 mix standard).
  const {setMusicCalm,MUSIC_CALM}=await import('../src/audio.js');
  setMusicCalm(true);assert.equal(MUSIC_CALM,.88);assert.ok(Math.abs(musicLevel()-.8*.88)<1e-9);
  const held=duckMusic('popup');assert.ok(Math.abs(musicLevel()-.8*.88*.75)<1e-9);held();setMusicCalm(false);assert.equal(musicLevel(),.8);
  setMusicVolume(.5);
  // Both songs ship: the village theme and the finale song (map finale dialog, certificate screen).
  assert.deepEqual(MUSIC_FILES, ['assets/music/village-theme.mp3','assets/music/finale-theme.mp3']);
  for(const file of MUSIC_FILES)assert.ok(existsSync(new URL('../'+file, import.meta.url)), `${file} is missing`);
});

test('the stage-open chime and the relay hop have their own files, shipped with the build', async () => {
  const {readFileSync}=await import('node:fs');const build=readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
  for (const name of ['unlock','unlock-sparkle','jump']) {
    assert.equal(soundName(name), name);
    assert.ok(existsSync(new URL(`../assets/sfx/${name}.mp3`, import.meta.url)), name);
    assert.match(build, new RegExp(`'${name}'`));
  }
});

test('tapping the same effect again fades the previous copy out instead of stacking it; another effect is left alone', async () => {
  const faded=[];
  class FakeContext{
    constructor(){this.currentTime=0;this.state='running';this.destination={};}
    createOscillator(){return {frequency:{},connect(){},disconnect(){},start(){},stop(){}};}
    createGain(){const gain={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){faded.push(node);}},node={gain,connect(){},disconnect(){}};return node;}
    decodeAudioData(){return Promise.reject();}
  }
  globalThis.window={AudioContext:FakeContext};
  try{
    const {playSound}=await import('../src/audio.js');
    playSound(true,'correct');await new Promise(r=>setTimeout(r,90));
    playSound(true,'tap');assert.equal(faded.length,0,'a different effect does not cut the first one');
    await new Promise(r=>setTimeout(r,90));
    playSound(true,'tap');assert.equal(faded.length,1,'the earlier tap fades out');
  }finally{delete globalThis.window;}
});

test('iPad Safari ignores el.volume: a same-origin element is wired once to a GainNode that carries its level', async () => {
  const wired=[];
  class FakeContext{
    constructor(){this.state='running';this.destination={};}
    createMediaElementSource(el){wired.push(el);return {connect(){}};}
    createGain(){return {gain:{value:1},connect(){}};}
    createAnalyser(){return {connect(){}};}
  }
  globalThis.window={AudioContext:FakeContext};globalThis.location={href:'https://app.test/',origin:'https://app.test'};
  try{
    const {setMediaVolume,mediaGain}=await import('../src/audio.js?media');
    const el={src:'https://app.test/assets/audio/a.mp3',volume:.3};
    setMediaVolume(el,.8);assert.equal(mediaGain(el).gain.value,.8);assert.equal(el.volume,1,'the element itself stays at full');
    setMediaVolume(el,1.41);assert.equal(mediaGain(el).gain.value,1.41,'a gain may lift above 1');
    assert.equal(wired.length,1,'one element is wired once');
    const tapped={src:'https://app.test/b.mp3',volume:1};let meter=null;
    setMediaVolume(tapped,.5,context=>meter=context.createAnalyser());assert.ok(meter,'the tap node is built on the shared context');
    const other={src:'https://cdn.other.test/c.mp3',volume:1};
    setMediaVolume(other,.4);assert.equal(mediaGain(other),null);assert.equal(other.volume,.4,'another origin keeps its own volume');
    assert.equal(wired.length,2);
  }finally{delete globalThis.window;delete globalThis.location;}
});

test('overlapping sounds leave through one soft ceiling: unchanged below -2 dBFS, never above -1 dBFS', async () => {
  const links=[];
  class FakeContext{
    constructor(){this.state='running';this.destination={name:'speakers'};}
    createMediaElementSource(){return {connect(){}};}
    createGain(){return {gain:{value:1},connect(to){links.push(to);}};}
    createWaveShaper(){const node={name:'ceiling',connect(to){links.push(['ceiling',to]);}};return node;}
  }
  globalThis.window={AudioContext:FakeContext};globalThis.location={href:'https://app.test/',origin:'https://app.test'};
  try{
    const {ceilingCurve,setMediaVolume}=await import('../src/audio.js?ceiling');
    const curve=ceilingCurve(2001),at=x=>curve[Math.round((x+1)/2*2000)];
    for(const x of [0,.1,.5,.79,-.5,-.79])assert.ok(Math.abs(at(x)-x)<1e-6,`${x} passes unchanged`);
    assert.ok(Math.abs(at(1)-.891)<1e-6&&Math.abs(at(-1)+.891)<1e-6,'full scale lands on -1 dBFS');
    for(let i=1;i<curve.length;i++)assert.ok(curve[i]>=curve[i-1]&&Math.abs(curve[i])<=.891+1e-6,'the curve only rises and stays under the top');
    assert.ok(at(.8)-at(.79)>.009,'no step at the knee');
    setMediaVolume({src:'https://app.test/a.mp3',volume:1},.8);setMediaVolume({src:'https://app.test/b.mp3',volume:1},.8);
    assert.equal(links.filter(l=>l?.name==='ceiling').length,2,'each voice reaches the speakers through the ceiling');
    assert.equal(links.filter(l=>Array.isArray(l)).length,1,'one ceiling is wired to the speakers once');
    assert.equal(links.filter(l=>l?.name==='speakers').length,0,'nothing skips it');
  }finally{delete globalThis.window;delete globalThis.location;}
});
