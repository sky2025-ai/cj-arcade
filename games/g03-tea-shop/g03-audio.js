import {getSettings} from '../../js/storage.js';
const ROOT=new URL('../../',import.meta.url);
const KEY='cheongjagol_g03_sfx_v1';
const fallbackNames={customer_enter:'click',customer_happy:'serve',water_boiling:null,tea_pour:'serve',correct:'correct',coin:'reward',chest_open:'reward',game_clear:'clear'};
export function createG03Audio(){
 const cues={click:[523],correct:[523,659,784],wrong:[330,262],combo:[523,659,784,1047],clear:[523,659,784,1047,784,1047],reward:[659,880,1047,1319],serve:[392,523,659]};
 let ctx=null,bus=null;const notes=new Set();
 const settings={master:.9,sfx:.9,muted:getSettings().sound===false};
 try{const stored=JSON.parse(localStorage.getItem(KEY)||'null');if(stored){if(!stored.v25Migrated&&stored.master===.7&&stored.sfx===.6){stored.master=.9;stored.sfx=.9;}for(const k of ['master','sfx'])if(Number.isFinite(stored[k]))settings[k]=Math.max(0,Math.min(1,stored[k]));if(typeof stored.muted==='boolean')settings.muted=stored.muted;}}catch{}
 const tracks=new Map(),active=new Map(),last=new Map();let generation=0;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...settings,v25Migrated:true}));}catch{}};
 save();
 const enabled=()=>!settings.muted&&!document.hidden&&settings.master*settings.sfx>0;
 async function init(){try{const r=await fetch(new URL('data/g03/audio-manifest.json?v=2.5',ROOT));if(!r.ok)throw Error('audio manifest');const m=await r.json();for(const t of m.sfx||[]){const el=new Audio(new URL(t.path+'?v=2.5',ROOT).href);el.preload='auto';tracks.set(t.id,{...t,el});}}catch(e){console.warn('G03 audio: using synthesized fallback',e);}}
 function stop(id){const a=active.get(id);if(!a)return;active.delete(id);a.el.pause();try{a.el.currentTime=0}catch{};}
 function stopLoops(){for(const [id,a] of active)if(a.el.loop)stop(id);}
 function fadeStop(id,ms=300){const a=active.get(id);if(!a)return;const start=performance.now();const v=a.el.volume;function tick(){if(active.get(id)!==a)return;const f=Math.min(1,(performance.now()-start)/ms);a.el.volume=v*(1-f);if(f<1)requestAnimationFrame(tick);else stop(id);}requestAnimationFrame(tick);}
 function stopAll(){generation++;for(const o of notes){try{o.stop();}catch{}}notes.clear();for(const id of [...active.keys()])stop(id);}
 function synth(id){if(!enabled())return;const cue=Object.hasOwn(fallbackNames,id)?fallbackNames[id]:id,seq=cues[cue];if(!seq)return;try{const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;if(!ctx){ctx=new C();bus=ctx.createGain();bus.connect(ctx.destination);}bus.gain.value=settings.master*settings.sfx*.182;const g=generation;const run=()=>{if(g!==generation||!enabled())return;seq.forEach((freq,i)=>{const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+.015+i*.095;o.frequency.value=freq;v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.18,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(v);v.connect(bus);notes.add(o);o.onended=()=>{notes.delete(o);o.disconnect();v.disconnect();};o.start(t);o.stop(t+.14);});};if(ctx.state==='suspended')ctx.resume().then(run).catch(()=>{});else run();}catch{}}
 function play(id,{loop=false,gain=1}={}){if(!enabled())return false;const now=performance.now(),t=tracks.get(id);if(now-(last.get(id)??-Infinity)<(t?.cooldownMs??120))return false;last.set(id,now);if(!t){synth(id);return false;}if(active.has(id)){if(!loop)return false;stop(id);}const el=t.el;el.loop=Boolean(loop&&t.loop);el.volume=Math.max(0,Math.min(1,settings.master*settings.sfx*t.volume*gain));try{el.currentTime=0}catch{};const token={el,gain,t};active.set(id,token);const g=generation;el.onended=()=>{if(active.get(id)===token)active.delete(id);};try{Promise.resolve(el.play()).catch(()=>{if(g===generation&&active.get(id)===token){stop(id);synth(id);}});}catch{stop(id);synth(id);}return true;}
 function setVolume(key,value){if(!['master','sfx'].includes(key)||!Number.isFinite(value))return;settings[key]=Math.max(0,Math.min(1,value));if(bus)bus.gain.value=settings.master*settings.sfx*.182;for(const a of active.values())a.el.volume=Math.min(1,settings.master*settings.sfx*a.t.volume*a.gain);if(!enabled())stopAll();save();}
 function setMuted(v){settings.muted=Boolean(v);if(settings.muted)stopAll();save();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();});globalThis.addEventListener?.('pagehide',stopAll);
 return {init,play,stop,stopAll,stopLoops,fadeStop,setVolume,setMuted,isMuted:()=>settings.muted,settings};
}
