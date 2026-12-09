export const DT=1/60, W=960,H=540;
export const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
export class Engine{
 constructor(map){this.map=map;this.reset()}
 reset(){this.time=0;this.player={...this.map.spawn,width:42,height:64,vx:0,vy:0,ground:null,jumps:0,coyote:0,buffer:0,health:3,inv:0,facing:1};this.platforms=structuredClone(this.map.platforms);this.checkpoint={...this.map.spawn};this.cpIndex=-1;this.collected=new Set();this.counts={};this.coins=0;this.camera=0;this.status='playing';this.events=[];this.continues=0;this.paused=false}
 get score(){let n=Object.keys(this.counts).length;return Math.min(1000,n*100+(Object.values(this.counts).reduce((s,v)=>s+v,0)-n)*25+this.coins*10+(n===4?100:0)+(this.status==='clear'?100:0))}
 respawn(){Object.assign(this.player,this.checkpoint,{vx:0,vy:0,ground:null,jumps:0,coyote:0,buffer:0,inv:1.2});this.camera=clamp(this.player.x-W*.35,0,this.map.worldWidth-W)}
 hit(fall=false){let p=this.player;if(p.inv>0&&!fall)return; p.health--;this.events.push({type:'hurt'});if(p.health<=0){this.status='over';return}if(fall)this.respawn();else{p.inv=1.2;p.vy=-300;p.ground=null;p.vx=-p.facing*180}}
 continue(){if(this.status!=='over')return;this.continues++;this.player.health=3;this.status='playing';this.respawn()}
 step(input={}){if(this.status!=='playing'||this.paused)return;let p=this.player,dt=DT;this.time+=dt;p.inv=Math.max(0,p.inv-dt);if(input.jump)p.buffer=.12;else p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.ground? .1:Math.max(0,p.coyote-dt); // ground ID
 for(let s of this.platforms){if(s.type!=='moving')continue;let base=this.map.platforms.find(v=>v.id===s.id), axis=s.movement.axis, old=s[axis];s[axis]=base[axis]+Math.sin(this.time*2*Math.PI/(s.movement.periodMs/1000))*s.movement.distance;if(p.ground===s.id)p[axis]+=s[axis]-old}
 let dir=Number(!!input.right)-Number(!!input.left);if(dir)p.facing=dir;p.vx=approach(p.vx,dir*300,(dir?2400:2600)*dt);
 if(p.buffer>0&&(p.ground||p.coyote>0||p.jumps<2)){let ground=!!p.ground||p.coyote>0;if(!ground&&p.jumps===0)p.jumps=1;p.vy=ground?-650:-550;p.jumps=ground?1:p.jumps+1;p.ground=null;p.coyote=0;p.buffer=0;this.events.push({type:'jump',jumps:p.jumps})}
 let oldX=p.x;p.x=clamp(p.x+p.vx*dt,0,this.map.worldWidth-p.width);for(let s of this.platforms){if(s.type!=='solid'||!overlap(p,s))continue;if(oldX+p.width<=s.x+0.01)p.x=s.x-p.width;else if(oldX>=s.x+s.width-.01)p.x=s.x+s.width;else continue;p.vx=0}
 let oldY=p.y;p.vy=Math.min(900,p.vy+1800*dt);let nextY=p.y+p.vy*dt;p.ground=null;let landed=null,ceiling=null;
 for(let s of this.platforms){if(p.x+p.width<=s.x||p.x>=s.x+s.width)continue;if(p.vy>=0&&oldY+p.height<=s.y+.1&&nextY+p.height>=s.y){if(!landed||s.y<landed.y)landed=s}if(s.type==='solid'&&p.vy<0&&oldY>=s.y+s.height-.1&&nextY<=s.y+s.height){if(!ceiling||s.y+s.height>ceiling.y+ceiling.height)ceiling=s}}
 if(landed){p.y=landed.y-p.height;p.vy=0;p.ground=landed.id;p.jumps=0;p.coyote=.1}else if(ceiling){p.y=ceiling.y+ceiling.height;p.vy=0}else p.y=nextY;
 if(p.y>this.map.worldHeight+60){this.hit(true);return}
 for(let s of this.map.hazards)if(overlap(p,s))this.hit();if(this.status!=='playing')return;
 for(let [i,c] of this.map.checkpoints.entries())if(i>this.cpIndex&&Math.abs(p.x+p.width/2-c.x)<35&&Math.abs(p.y-c.y)<35){this.cpIndex=i;this.checkpoint={x:c.x,y:c.y};this.events.push({type:'checkpoint',id:c.id})}
 for(let c of this.map.collectibles){if(this.collected.has(c.id))continue;let x=clamp(c.x,p.x,p.x+p.width),y=clamp(c.y,p.y,p.y+p.height);if((x-c.x)**2+(y-c.y)**2>c.r**2)continue;this.collected.add(c.id);if(c.type==='hanja'){this.counts[c.hanjaId]=(this.counts[c.hanjaId]||0)+1;this.events.push({type:'hanja',id:c.hanjaId,count:this.counts[c.hanjaId]})}else{this.coins++;this.events.push({type:'coin'})}}
 if(overlap(p,this.map.goal)){this.status='clear';this.events.push({type:'clear'})}let screen=p.x-this.camera;if(screen>W*.55)this.camera=p.x-W*.55;if(screen<W*.35)this.camera=p.x-W*.35;this.camera=clamp(this.camera,0,this.map.worldWidth-W)
 }
}
