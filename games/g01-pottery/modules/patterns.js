// Original simple SVG line designs, sampled into points in the browser.
export const PATTERNS={cloud:{name:'雲 구름',paths:['M10 64 Q-2 43 21 36 Q25 12 48 24 Q66 0 82 26 Q109 12 116 39 Q144 42 137 64 Q125 83 102 65 Q84 89 66 69 Q42 88 29 68 Q14 82 10 64Z']},lotus:{name:'蓮 연꽃',paths:['M75 83 Q18 53 40 22 Q68 27 75 83 Q82 27 110 22 Q132 53 75 83Z','M75 83 Q0 82 7 48 Q43 46 75 83 Q107 46 143 48 Q150 82 75 83Z','M75 83 Q51 39 75 7 Q99 39 75 83']},wave:{name:'물결',paths:['M5 34 Q22 10 39 34 T73 34 T107 34 T141 34','M5 65 Q22 41 39 65 T73 65 T107 65 T141 65']},crane:{name:'鶴 학',paths:['M18 69 Q45 36 75 57 Q82 40 96 29 Q96 13 111 13 L138 23 L115 26 Q103 47 104 60 Q91 82 63 80 L40 95 L47 78 L18 69Z','M61 59 Q38 25 14 20 Q43 19 77 52','M75 79 L91 95 L115 95']}};
export function samplePattern(id){const pattern=PATTERNS[id];return pattern.paths.flatMap(d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const l=p.getTotalLength(),n=Math.max(12,Math.ceil(l/3));return Array.from({length:n+1},(_,i)=>{const a=p.getPointAtLength(l*i/n);return {x:a.x/150,y:a.y/100}})})}
// V0.3: independent strokes, original four patterns unchanged for saved works.
Object.assign(PATTERNS,{
 dragon:{name:'龍 용',paths:['M18 87 Q5 63 33 60 Q98 94 112 58 Q118 35 83 40 Q44 60 37 36 Q33 13 78 16 L100 27 L117 17 L111 38','M78 16 L72 3 M90 15 L99 3','M47 48 L24 31','M85 75 L77 97 M49 78 L31 96']},
 tiger:{name:'虎 호랑이',paths:['M35 39 Q19 8 43 14 L58 28 Q76 21 95 28 L110 14 Q135 8 117 40 Q132 77 94 89 Q75 99 54 89 Q17 77 35 39Z','M50 51 L61 54','M91 54 L103 51','M65 69 L75 62 L85 69 L75 76Z','M75 32 V49','M62 34 H88','M43 65 L56 70','M94 70 L109 65']},
 phoenix:{name:'鳳 봉황',paths:['M70 69 Q91 45 88 24 Q97 4 112 17 L132 25 L110 30 Q106 57 88 75 Q70 90 54 77Z','M70 62 Q28 6 10 18 Q21 58 70 70','M59 77 Q36 99 9 90','M64 82 Q62 100 34 97','M73 82 Q91 99 118 86','M92 18 L83 5','M100 14 L103 2']},
 plum:{name:'梅 매화',paths:['M16 97 Q56 57 128 13','M54 61 L25 35','M86 40 L103 8','M35 39 C0 14 35 4 42 24 C63 2 83 30 57 36 C79 56 53 71 42 49 C26 73 8 51 35 39Z','M104 28 C83 7 113 0 120 15 C137 1 148 22 130 30 C148 46 123 60 116 41 C97 59 83 40 104 28Z']},
 orchid:{name:'蘭 난초',paths:['M75 95 Q20 38 8 64','M75 95 Q32 8 23 18','M75 95 Q61 18 72 3','M75 95 Q109 8 135 30','M75 95 Q111 54 143 66','M75 75 Q80 40 110 40','M110 40 Q87 8 104 8 Q116 17 110 40 Q147 11 141 40 Q130 54 110 40 Q119 68 99 60Z']},
 chrysanthemum:{name:'菊 국화',paths:['M75 50 C29 0 13 30 60 44 C0 25 4 79 60 57 C19 100 71 100 72 64 C92 100 142 99 89 60 C150 83 150 28 90 46 C137 4 91 0 75 50Z','M75 39 A12 12 0 1 1 74.9 39','M75 66 V98','M75 86 Q51 67 39 87 Q59 99 75 86']},
 bamboo:{name:'竹 대나무',paths:['M62 98 L83 5','M71 98 L92 5','M67 72 L78 74','M74 45 L85 47','M80 20 L89 22','M78 44 Q42 8 14 26 Q43 47 78 44','M73 68 Q105 27 144 44 Q122 70 73 68','M68 84 Q37 56 10 76 Q34 96 68 84']},
 rain:{name:'雨 빗방울',paths:Array.from({length:12},(_,i)=>{let x=16+(i%4)*37,y=8+Math.floor(i/4)*30;return `M${x} ${y} l-9 18`})}
});
PATTERNS.wave.name='波 물결';
// New designs are opt-in via artVersion 8. Saved stroke indices for older works remain unchanged.
const ART_DETAILS={
 cloud:['M25 52 Q23 40 36 43 Q46 34 54 46 Q62 53 50 56','M89 48 Q100 35 110 49 Q117 58 105 60'],
 lotus:['M75 82 Q52 58 44 34','M75 82 Q98 58 106 34','M75 80 L75 24'],
 wave:['M5 43 Q22 19 39 43 T73 43 T107 43 T141 43'],
 crane:['M64 63 Q47 42 29 29','M59 68 Q42 51 34 48','M94 38 Q102 43 104 35'],
 dragon:['M48 36 Q58 23 69 30','M80 42 Q92 53 101 46','M54 68 Q61 60 69 70','M74 72 Q83 63 91 68'],
 tiger:['M43 34 L50 43','M107 34 L100 43','M33 57 L47 59','M117 57 L103 59'],
 phoenix:['M21 27 Q42 36 58 56','M28 45 Q44 54 61 63','M76 72 Q89 64 95 52'],
 plum:['M42 33 A7 7 0 1 1 41.9 33','M115 23 A6 6 0 1 1 114.9 23'],
 orchid:['M75 95 Q51 48 45 38','M75 95 Q98 67 123 53','M110 40 L113 33'],
 chrysanthemum:['M75 28 Q64 36 75 38','M96 48 Q89 38 87 48','M74 72 Q83 59 75 61','M54 49 Q61 59 63 50'],
 bamboo:['M78 44 L34 29','M73 68 L126 48','M68 84 L27 74'],
 rain:['M17 3 Q11 11 17 15 Q23 11 17 3Z','M91 3 Q85 11 91 15 Q97 11 91 3Z']
};
export const patternPaths=(id,artVersion)=>artVersion===8?[...PATTERNS[id].paths,...(ART_DETAILS[id]||[])]:PATTERNS[id].paths;
const cache=new Map();
export function craftPoints(id,layout='center',artVersion){
 const key=id+':'+layout+':'+(artVersion===8?8:0);if(cache.has(key))return cache.get(key);
 const placements=layout==='repeat'?[[.04,.06,.44,.42],[.52,.06,.44,.42],[.04,.52,.44,.42],[.52,.52,.44,.42]]:layout==='band'?[[.02,.25,.30,.5],[.35,.25,.30,.5],[.68,.25,.30,.5]]:[[0,0,1,1]];
 let out=[],stroke=0;
 // Split every subpath so disconnected SVG moves never become connecting lines.
 for(const [ox,oy,sx,sy] of placements)for(const d of patternPaths(id,artVersion).flatMap(d=>d.match(/[Mm][^Mm]*/g)||[])){
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);let len=p.getTotalLength(),n=Math.max(2,Math.ceil(len*Math.max(sx,sy)/3));
 for(let i=0;i<=n;i++){const a=p.getPointAtLength(len*i/n);out.push({x:ox+sx*a.x/150,y:oy+sy*a.y/100,stroke,first:i===0});}stroke++;
 }cache.set(key,out);return out;
}
