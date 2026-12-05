export const KEY='cheongjagol_g01_prototype_v1';
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.version===1&&Array.isArray(s.artworks))return s}catch{}return {version:1,active:null,artworks:[]}}
export function persist(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
