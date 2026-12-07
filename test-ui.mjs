import {JSDOM} from 'jsdom';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dom=new JSDOM(readFileSync('./dist/index.html','utf8'),{url:'https://example.test'});
globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;globalThis.matchMedia=()=>({matches:false});
const {renderDetails}=await import('./dist/details-ui.js');
const {prepare}=await import('./dist/core.js');
const games=Array.from({length:3},(_,i)=>{const g=prepare({url:`https://www.chess.com/game/live/${123+i}`,time_control:'600',end_time:1796600000,white:{username:'test',result:'win'},black:{username:'opponent',result:'resigned'},pgn:'1. e4 e5 2. Nf3 Nc6 1-0'},'test');g.rows=Array.from({length:20},(_,j)=>({gameUrl:g.url,fen:g.moves[0].before,ply:j*2,move:'e4',best:'d4',bestUci:'d2d4',depth:8,before:0,loss:j<10?300:0,phase:j<10?'엔드게임':'오프닝',enemyPassed:j<10,spent:null}));return g;});
renderDetails(games);
assert.equal(document.querySelectorAll('#advice .board').length,3);
assert.ok(document.querySelectorAll('#training .board').length>=6);
assert.ok(document.querySelector('#training').textContent.includes('통과폰'));
assert.ok([...document.querySelectorAll('#training .mistake a')].every(a=>a.href.includes('/analysis?move=')));
renderDetails([]);assert.equal(document.querySelectorAll('#training .board').length,0);
console.log('PASS: rendered training/advice boards, topic matching, links and empty training state');

// Board-image regression: equal tracks independent of intrinsic piece size.
for(const n of [4,8]){const xml=new JSDOM(readFileSync(`dist/pieces/board-${n}.svg`,'utf8'),{contentType:'image/svg+xml'}).window.document;assert.equal(xml.documentElement.getAttribute('viewBox'),`0 0 ${n} ${n}`);assert.equal(xml.querySelectorAll('rect').length,n*n/2);}
for(const file of ['style.css','workbench.css']){const css=readFileSync(`dist/${file}`,'utf8');assert.ok(css.includes("url('pieces/board-8.svg')"));assert.ok(css.includes('grid-template-rows:repeat(8,minmax(0,1fr))'));}
console.log('PASS: board SVG dimensions and fixed equal ranks');
