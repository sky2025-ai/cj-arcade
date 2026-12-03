/** Visual effects only; never modifies game scores. */
const palettes={correct:['#f9d67b','#a5edcc','#fff5cd'],combo:['#f6d681','#c8a9ff','#9de9df'],clear:['#f8ce70','#f3a9b8','#a5e8ca','#c2a9f4'],reward:['#ffd875','#fff4d4','#b5e6cb']};
const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
export function createEffects({root=document.body,motion=true}={}){
 if(!root?.appendChild)throw new TypeError('효과 영역이 필요합니다.');
 let nodes=new Set(), destroyed=false;
 function add(text,x,y,style,frames,duration){if(destroyed)return; if(nodes.size>=120)return;const el=document.createElement('span');el.textContent=text;el.setAttribute('aria-hidden','true');Object.assign(el.style,{position:'fixed',left:x+'px',top:y+'px',pointerEvents:'none',zIndex:'9999',whiteSpace:'nowrap',...style});root.appendChild(el);nodes.add(el);const remove=()=>{el.remove();nodes.delete(el);};const a=el.animate?.(frames,{duration,easing:'ease-out',fill:'forwards'});if(a){a.onfinish=remove;a.oncancel=remove;}else setTimeout(remove,duration);}
 function point(target){const r=target?.getBoundingClientRect?.()??root.getBoundingClientRect();return [Math.max(24,Math.min(innerWidth-24,r.left+r.width/2)),Math.max(24,Math.min(innerHeight-24,r.top+r.height/2))];}
 function burst(target,{type='correct',count=24}={}){if(!motion||reduced()||destroyed)return;const [x,y]=point(target),colors=palettes[type]??palettes.correct;for(let i=0;i<Math.min(72,Math.max(0,Number(count)||0));i++){const angle=Math.random()*Math.PI*2,r=40+Math.random()*115;add(i%4===0?'✦':'●',x,y,{color:colors[i%colors.length],fontSize:8+Math.random()*12+'px',textShadow:'0 0 8px #fff7'},[{transform:'translate(-50%,-50%) scale(.3)',opacity:1},{transform:`translate(${Math.cos(angle)*r}px,${Math.sin(angle)*r}px) rotate(160deg) scale(.6)`,opacity:0}],650+Math.random()*350);}}
 function label(target,text,{color='#ffe5a0'}={}){const [x,y]=point(target);const still=!motion||reduced();add(String(text),x,Math.max(35,y-22),{font:'900 clamp(16px, 3vw, 25px) system-ui',color,background:'#263733',padding:'7px 13px',borderRadius:'14px',boxShadow:'0 3px 12px #0003'},still?[{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(-50%,-50%)',opacity:1}]:[{transform:'translate(-50%,-30%) scale(.85)',opacity:1},{transform:'translate(-50%,-80px) scale(1)',opacity:0}],still?1100:1050);}
 function correct(target,points){burst(target);label(target,typeof points==='number'?`정답! +${points}점`:'정답!');}
 function combo(target,count){if(!Number.isInteger(count)||count<2)return;burst(target,{type:'combo',count:42});label(target,`${count} COMBO!`);}
 function clear(target){burst(target,{type:'clear',count:70});label(target,'MISSION CLEAR!');}
 function reward(target,name){burst(target,{type:'reward',count:45});label(target,`${name} 획득!`);}
 function wrong(target){label(target,'다시 도전!',{color:'#fff1d5'});}
 function destroy(){destroyed=true;for(const el of nodes){el.getAnimations?.().forEach(a=>a.cancel());el.remove();}nodes.clear();}
 return {burst,label,correct,combo,clear,reward,wrong,destroy};
}
export function createCombo(){let count=0,best=0;return {success(){count++;best=Math.max(best,count);return count;},miss(){count=0;return count;},reset(){count=best=0;},get count(){return count;},get best(){return best;}};}
