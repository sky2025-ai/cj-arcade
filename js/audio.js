import {getSettings,updateSettings} from './storage.js';
// Original synthesized cues, no external audio files.
const cues={click:[523],correct:[523,659,784],wrong:[330,262],combo:[523,659,784,1047],clear:[523,659,784,1047,784,1047],reward:[659,880,1047,1319],serve:[392,523,659],jump:[440,660]};
const melody=[523,0,659,784,659,0,587,523,440,0,523,659,587,0,523,0];
export function createAudio({volume=.22}={}){
 let ctx=null,master=null,musicTimer=null,musicRequested=false,step=0,disposed=false;const active=new Set();
 const enabled=()=>!disposed&&getSettings().sound!==false;
 const level=Number.isFinite(volume)?Math.max(0,Math.min(.5,volume)):.22;
 async function unlock(){if(!enabled())return false;try{const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return false;if(!ctx){ctx=new C();master=ctx.createGain();master.gain.value=level;master.connect(ctx.destination);}if(ctx.state==='suspended')await ctx.resume();return ctx.state==='running';}catch{return false;}}
 function note(freq,time,length=.12,amp=.18){if(!freq||!ctx||!master||!enabled())return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(amp,time+.012);gain.gain.exponentialRampToValueAtTime(.001,time+length);osc.connect(gain);gain.connect(master);active.add(osc);osc.onended=()=>{active.delete(osc);osc.disconnect();gain.disconnect();};osc.start(time);osc.stop(time+length+.02);}
 function silence(){for(const osc of active){try{osc.stop();}catch{}}active.clear();}
 async function play(name){const seq=cues[name];if(!seq||!await unlock())return false;seq.forEach((f,i)=>note(f,ctx.currentTime+.015+i*.095));return true;}
 function stopMusic(){musicRequested=false;if(musicTimer!==null)clearInterval(musicTimer);musicTimer=null;}
 function pauseMusic(){if(musicTimer!==null)clearInterval(musicTimer);musicTimer=null;silence();}
 function resumeMusic(){if(!musicRequested||!enabled()||document.hidden||musicTimer!==null||ctx?.state!=='running')return;const tick=()=>{if(!enabled()||document.hidden){pauseMusic();return;}note(melody[step++%melody.length],ctx.currentTime+.02,.23,.07);};tick();musicTimer=setInterval(tick,330);}
 async function startMusic(){if(!await unlock())return false;musicRequested=true;resumeMusic();return true;}
 function setMuted(muted){const result=updateSettings({sound:!muted});if(muted)pauseMusic();else resumeMusic();return result;}
 function visibility(){if(document.hidden)pauseMusic();else resumeMusic();}
 function sync(){if(!enabled())pauseMusic();else resumeMusic();}
 globalThis.document?.addEventListener('visibilitychange',visibility);globalThis.addEventListener?.('storage',sync);
 async function destroy(){stopMusic();silence();disposed=true;globalThis.document?.removeEventListener('visibilitychange',visibility);globalThis.removeEventListener?.('storage',sync);if(ctx&&ctx.state!=='closed')await ctx.close().catch(()=>{});}
 return {unlock,play,startMusic,stopMusic,setMuted,isMuted:()=>!enabled(),destroy};
}
