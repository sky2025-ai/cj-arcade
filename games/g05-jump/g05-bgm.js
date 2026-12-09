// Original synthesized MP3 tracks, independent of the effects engine.
export function createBgm({AudioClass=globalThis.Audio,base='../../assets/g05/audio/',volume=25,mute=false}={}){
 let track=null,element=null,unlocked=false,paused=false,level=volume,silent=mute;
 function sync(){if(!element)return; element.volume=silent?0:Math.max(0,Math.min(1,level/100));if(!unlocked||paused||silent||!level){element.pause();return} if(element.ended&&!element.loop)return;try{element.play()?.catch(()=>{})}catch{}}
 function select(name){if(name===track)return; if(element){element.pause();element=null}track=name;if(!AudioClass||!['menu','play','clear'].includes(name))return;try{element=new AudioClass(base+'bgm_'+name+'.mp3');element.loop=name!=='clear';element.preload='auto';sync()}catch{element=null}}
 return {select,unlock(){unlocked=true;sync()},pause(value){if(paused===value)return;paused=value;sync()},update(s){level=s.bgm;silent=s.mute;sync()},stop(){select(null)},get track(){return track}};
}
