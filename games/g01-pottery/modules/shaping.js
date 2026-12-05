// G01 V0.2: normalized radii, top to bottom. No external dependencies.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const PRESETS={
 P01:{height:180,max:130,initial:[.63,.64,.62,.56,.48,.40,.36,.36],target:[.80,.79,.75,.65,.54,.43,.35,.35]},
 P02:{height:155,max:175,initial:[.80,.79,.73,.65,.54,.40,.34,.34],target:[.96,.94,.86,.74,.58,.40,.32,.32]},
 P03:{height:280,max:150,initial:[.57,.60,.76,.83,.79,.66,.48,.45],target:[.48,.53,.85,.98,.94,.72,.46,.45]},
 P04:{height:330,max:110,initial:[.42,.40,.40,.46,.64,.71,.47,.39],target:[.34,.25,.26,.39,.74,.85,.43,.36]},
 P05:{height:235,max:145,initial:[.58,.60,.73,.82,.82,.72,.48,.46],target:[.48,.50,.78,.96,.98,.80,.48,.45]},
 P07:{height:78,max:205,initial:[.85,.84,.78,.69,.59,.51,.47,.47],target:[.98,.97,.92,.81,.67,.52,.44,.44]},
 P06:{height:345,max:155,initial:[.36,.35,.66,.77,.69,.52,.38,.36],target:[.23,.25,.84,.98,.78,.52,.35,.35]}
};
// Shape-preserving cubic Hermite interpolation: monotone within each interval.
export function sample(r,t){const x=clamp(t,0,1)*(r.length-1),i=Math.min(r.length-2,Math.floor(x)),u=x-i;const d=j=>r[j+1]-r[j];const slope=j=>{if(j===0)return d(0);if(j===r.length-1)return d(j-1);let a=d(j-1),b=d(j);return a*b<=0?0:2*a*b/(a+b)};return (2*u**3-3*u*u+1)*r[i]+(u**3-2*u*u+u)*slope(i)+(-2*u**3+3*u*u)*r[i+1]+(u**3-u*u)*slope(i+1)}
export const createProfile=(id,kind='target')=>Array.from({length:32},(_,i)=>sample(PRESETS[id][kind],i/31));
// V0.8 new-work targets only; V0.7 and older retain the exact previous targets.
export const ART_TARGETS={P07:[.98,.97,.92,.81,.67,.52,.44,.44],P01:[.79,.80,.76,.68,.55,.42,.36,.35],P02:[.96,.94,.88,.77,.62,.45,.34,.33],P03:[.46,.58,.86,.98,.96,.76,.48,.43],P04:[.33,.26,.25,.40,.72,.84,.48,.35],P05:[.48,.54,.80,.97,.98,.81,.51,.45],P06:[.24,.27,.86,.98,.80,.54,.38,.35]};
export const workTarget=w=>w.artVersion===8?Array.from({length:32},(_,i)=>sample(ART_TARGETS[w.potteryId],i/31)):createProfile(w.potteryId);

export function smoothProfile(r,passes=2,strength=.22){let a=[...r];for(let p=0;p<passes;p++)a=a.map((v,i)=>i===0||i===31?v:v*(1-strength)+(a[i-1]+a[i+1])*strength/2);return a}
// Smooth the deviation from the intended profile, preserving legitimate shoulders and foot.
export function constrainProfile(w,r){const t=workTarget(w),advanced=w.difficulty==='advanced',freedom=advanced?.28:.20,limit=advanced?.052:.035;let d=r.map((v,i)=>clamp(v-t[i],-freedom,freedom));for(let pass=0;pass<3;pass++){for(let i=1;i<32;i++)d[i]=clamp(d[i],d[i-1]-limit,d[i-1]+limit);for(let i=30;i>=0;i--)d[i]=clamp(d[i],d[i+1]-limit,d[i+1]+limit);d=smoothProfile(d,1,.40)}return d.map((v,i)=>clamp(t[i]+v,.14,1.06))}
export function magneticAssist(w,r){const t=workTarget(w),threshold=w.difficulty==='advanced'?.018:.035;return r.map((v,i)=>Math.abs(t[i]-v)<threshold?v+(t[i]-v)*.18:v)}
export function applyGaussianBrush(w,index,desired){const i=clamp(Math.round(index),0,31),advanced=w.difficulty==='advanced',t=workTarget(w),sigma=advanced?2.8:4.2;const delta=clamp(desired-w.radii[i],-.12,.12)*(advanced?.4:.35);let r=w.radii.map((v,j)=>v+delta*Math.exp(-((j-i)**2)/(2*sigma*sigma)));let residual=r.map((v,j)=>v-t[j]);r=smoothProfile(residual,advanced?1:2,advanced?.12:.22).map((v,j)=>v+t[j]);r=constrainProfile(w,r);if(w.assist!==false)r=constrainProfile(w,magneticAssist(w,r));w.radii=r;return r}
export function polish(w){const t=workTarget(w);w.radii=constrainProfile(w,smoothProfile(w.radii.map((v,i)=>v-t[i]),4,.45).map((v,i)=>v+t[i]))}
export function metrics(w){const t=workTarget(w),r=w.radii,d=r.map((v,i)=>v-t[i]);const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;const match=clamp(100-260*mean(d.map(Math.abs)),0,100);const rough=mean(d.slice(1,-1).map((v,i)=>Math.abs(d[i]-2*v+d[i+2])));const smooth=clamp(100-1200*rough,0,100);const instability=mean(d.slice(1).map((v,i)=>Math.max(0,Math.abs(v-d[i])-.018)))+mean(d.map(v=>Math.max(0,Math.abs(v)-.16)));const stable=clamp(100-900*instability,0,100);return {match:Math.round(match),smooth:Math.round(smooth),stable:Math.round(stable),total:Math.round(.7*match+.2*smooth+.1*stable)}}
export function getShapingHint(w){const t=workTarget(w),r=w.radii;const groups=[[0,10,'上 윗부분'],[11,21,'中 가운데'],[22,31,'下 아랫부분']];const errors=groups.map(([a,b,name])=>({name,error:t.slice(a,b+1).reduce((s,v,i)=>s+v-r[a+i],0)/(b-a+1)})).sort((a,b)=>Math.abs(b.error)-Math.abs(a.error));const best=errors[0];if(Math.abs(best.error)<.025)return metrics(w).smooth<90?'표면을 부드럽게 다듬어 보세요.':'목표에 가까운 아름다운 곡선입니다.';return `${best.name}을 ${best.error>0?'바깥으로 넓혀':'안쪽으로 좁혀'} 보세요.`}
