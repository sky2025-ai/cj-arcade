export const ROWS=10,COLS=6;
export const empty=()=>Array.from({length:ROWS},()=>Array(COLS).fill(null));
export const match=(a,b)=>!!a&&!!b&&a.id===b.id&&a.type!==b.type;
export const offsets=[[0,1],[1,0],[0,-1],[-1,0]];
export function cells(p){const [dx,dy]=offsets[p.rot];return [[p.y,p.x],[p.y+dy,p.x+dx]]}
export function fits(b,p){return cells(p).every(([r,c])=>r>=0&&r<ROWS&&c>=0&&c<COLS&&!b[r][c])}
export function landing(b,p){let q={...p};while(fits(b,{...q,y:q.y+1}))q.y++;return q}
export function rotate(b,p){for(const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){let q={...p,rot:(p.rot+1)%4,x:p.x+dx,y:p.y+dy};if(fits(b,q))return q}return p}
export function gravity(b){for(let c=0;c<COLS;c++){let a=b.map(r=>r[c]).filter(Boolean);for(let r=0;r<ROWS;r++)b[r][c]=r<ROWS-a.length?null:a[r-ROWS+a.length]}return b}
export function pairs(b){let used=new Set(),out=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){let k=r*COLS+c;if(!b[r][c]||used.has(k))continue;for(let [dr,dc] of [[0,1],[1,0],[0,-1],[-1,0]]){let y=r+dr,x=c+dc,j=y*COLS+x;if(y<0||y>=ROWS||x<0||x>=COLS||used.has(j))continue;if(match(b[r][c],b[y][x])){used.add(k);used.add(j);out.push({id:b[r][c].id,cells:[[r,c],[y,x]]});break}}}return out}
export function resolve(b){let waves=[];gravity(b);for(let i=1;;i++){let ps=pairs(b);if(!ps.length)break;for(let p of ps)for(let [r,c] of p.cells)b[r][c]=null;gravity(b);waves.push({pairs:ps,score:ps.length*100*Math.min(i,5),board:b.map(r=>r.slice())})}return waves}
export function bag(ids,rng=Math.random){if(new Set(ids).size<2)throw Error('at least two IDs');let queue=[];function refill(){let a=ids.flatMap(id=>[{id,type:'hanja'},{id,type:'meaning'}]);for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<a.length;i+=2){if(match(a[i],a[i+1])){let j=i+2;if(j<a.length){[a[i+1],a[j]]=[a[j],a[i+1]]}else{[a[i],a[0]]=[a[0],a[i]]}}}queue=a}return ()=>{if(!queue.length)refill();return queue.splice(0,2)}}
export function label(h){return h.id==='H073'?'옷(의)':h.id==='H074'?'옷(복)':h.id==='H122'?'물건':h.meaning}
