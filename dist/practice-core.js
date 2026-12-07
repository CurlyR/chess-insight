import {Chess} from './vendor/chess.js';
export const keyOf=(g,r)=>`${g.url}|${r.ply}`;
export function squareCenter(square,color='w'){const file=square.charCodeAt(0)-97,rank=Number(square[1]);return color==='b'?{x:7.5-file,y:rank-.5}:{x:file+.5,y:8.5-rank};}
export function markColor(modifier,square=false){return modifier==='alt'?'#4a90e2':modifier==='shift'?'#54ad57':modifier==='ctrl'?(square?'#edb53c':'#e85b50'):(square?'#e85b50':'#edb53c');}
export function toggleMark(marks,from,to,modifier=''){ const existing=marks.some(m=>m.from===from&&m.to===to&&(m.modifier||'')===modifier);return existing?marks.filter(m=>m.from!==from||m.to!==to):[...marks.filter(m=>m.from!==from||m.to!==to),{from,to,modifier}];}
export function playUci(chess,uci){return chess.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});}
export function lineFrames(fen,line=[]){const c=new Chess(fen),frames=[{fen,san:'시작'}];for(const uci of line){try{const m=playUci(c,uci);frames.push({fen:c.fen(),san:m.san,from:m.from,to:m.to});}catch{break;}}return frames;}
export function describeLine(fen,line=[]){const c=new Chess(fen),events=[],names={p:'폰',n:'나이트',b:'비숍',r:'룩',q:'퀸'};for(const uci of line){try{const m=playUci(c,uci),side=m.color==='w'?'백':'흑';if(m.captured)events.push(`${side} ${m.san}: ${names[m.captured]} 잡기`);if(m.promotion)events.push(`${side} ${m.san}: ${names[m.promotion]} 승진`);if(c.isCheckmate())events.push(`${side}의 체크메이트`);}catch{break;}}return events.length?'예시 수순에서 확인되는 변화: '+events.join(' → '):'이 예시 수순에는 즉각적인 기물 획득이나 메이트가 없습니다. 각 응수와 기물 배치를 비교해 보세요.';}
export function labels(r){const tags=[r.phase];if(r.check)tags.push('체크에 대응');if(r.enemyPassed)tags.push('상대 통과폰');if(r.ownPassed)tags.push('내 통과폰');if(r.rookEnding)tags.push('룩 엔드게임');if(r.pawnEnding)tags.push('킹·폰 엔드게임');if(r.tacticOpportunity&&!r.found)tags.push('전술 후보 놓침');if(Number.isFinite(r.spent)&&r.spent<=2&&r.ply>=16)tags.push('2초 이내 결정');if(r.initial&&Number.isFinite(r.clockBefore)&&r.clockBefore<r.initial*.1)tags.push('시간 10% 미만');return tags.filter(Boolean);}
export function evidence(games){return games.flatMap(g=>g.rows.filter(r=>Number.isFinite(r.loss)&&Math.abs(r.before)<=500).map(r=>({g,r,key:keyOf(g,r)})));}
export function trainingQueue(games,notes={},now=Date.now()){
 const all=evidence(games).filter(x=>x.r.loss>=100&&x.r.bestUci),due=all.filter(x=>!notes[x.key]?.due||notes[x.key].due<=now);
 due.sort((a,b)=>(notes[b.key]?.saved?1:0)-(notes[a.key]?.saved?1:0)||b.r.loss-a.r.loss);
 const seen=new Set(),first=[],rest=[];for(const x of due){if(seen.has(x.g.url))rest.push(x);else{seen.add(x.g.url);first.push(x);}}return [...first,...rest];
}
export function recordAttempt(old={},correct,hinted,now=Date.now()){
 const streak=correct&&!hinted?(old.streak||0)+1:0,days=streak?Math.min(30,2**streak):1;
 return {...old,saved:old.saved||!correct,attempts:(old.attempts||0)+1,correct:(old.correct||0)+(correct?1:0),streak,lastResult:correct?(hinted?'힌트 후 성공':'성공'):'다시 연습',firstAt:old.firstAt||now,lastAt:now,due:now+days*86400000};
}
export function trainingImpact(games,notes){const dates=Object.values(notes).map(n=>n.firstAt).filter(Number.isFinite);if(!dates.length)return null;const since=Math.min(...dates),sorted=[...games].sort((a,b)=>b.date-a.date);return {since,before:sorted.filter(g=>g.date*1000<since).slice(0,20),after:sorted.filter(g=>g.date*1000>=since).slice(0,20)};}
export function trend(games){
 const sorted=[...games].sort((a,b)=>b.date-a.date),current=sorted.slice(0,20),previous=sorted.slice(20,40);
 const stats=gs=>{const rows=evidence(gs);return {games:gs.length,moves:rows.length,mean:rows.length?rows.reduce((s,x)=>s+x.r.loss,0)/rows.length/100:null,rate:rows.length?rows.filter(x=>x.r.loss>=200).length/rows.length*100:null};};
 return {current:stats(current),previous:stats(previous),ready:current.length===20&&previous.length===20};
}
const storageKey='chess-insight-library-v2';
export function readLibrary(storage){try{storage||=globalThis.localStorage;const v=JSON.parse(storage.getItem(storageKey));return v?.schema===2&&v.accounts&&typeof v.accounts==='object'?v:{schema:2,accounts:{}};}catch{return {schema:2,accounts:{}};}}
export function persist(library,storage){try{storage||=globalThis.localStorage;storage.setItem(storageKey,JSON.stringify(library));return true;}catch{return false;}}
export function mergeGames(old=[],games=[]){const map=new Map(old.map(g=>[g.url,g]));for(const g of games)if(g.done)map.set(g.url,g);return [...map.values()].sort((a,b)=>b.date-a.date).slice(0,200);}
export function validateBackup(value){
 if(!value||value.schema!==2||!value.accounts||Array.isArray(value.accounts))throw new Error('지원하지 않는 백업 파일입니다.');
 for(const [name,a] of Object.entries(value.accounts)){
  if(!/^[a-z0-9_-]{2,50}$/.test(name)||!Array.isArray(a.games)||a.games.length>200||!a.notes||typeof a.notes!=='object')throw new Error('계정 자료가 올바르지 않습니다.');
  for(const n of Object.values(a.notes)){if(!n||typeof n!=='object'||Array.isArray(n)||(n.text!==undefined&&(typeof n.text!=='string'||n.text.length>1500)))throw new Error('메모 자료가 올바르지 않습니다.');for(const field of ['attempts','correct','streak','firstAt','lastAt','due'])if(n[field]!==undefined&&!Number.isFinite(n[field]))throw new Error('훈련 기록이 올바르지 않습니다.');}
  for(const g of a.games){if(!/^https:\/\/(www\.)?chess\.com\/game\/(live|daily)\/\d+$/.test(g.url)||!['w','b'].includes(g.color)||!g.mine||!g.opponent||!Array.isArray(g.rows)||!Array.isArray(g.moves)||!Array.isArray(g.evaluations)||!Number.isFinite(g.date)||!g.done||![0,.5,1].includes(g.value)||!['win','draw','loss'].includes(g.result)||g.rows.length>1000||g.moves.length>2000)throw new Error('대국 자료가 올바르지 않습니다.');
   for(const player of [g.mine,g.opponent])if(typeof player.username!=='string'||(player.rating!==undefined&&!Number.isFinite(player.rating)))throw new Error('선수 자료가 올바르지 않습니다.');
   if(!g.evaluations.every(Number.isFinite))throw new Error('평가 자료가 올바르지 않습니다.');
   for(const m of g.moves){new Chess(m.before);new Chess(m.after);if(typeof m.san!=='string')throw new Error('기보가 올바르지 않습니다.');}
   for(const r of g.rows){if(r.gameUrl!==g.url||!Number.isInteger(r.ply)||r.ply<0||r.ply>=g.moves.length||!Number.isFinite(r.loss)||!Number.isFinite(r.before)||typeof r.move!=='string')throw new Error('포지션 자료가 올바르지 않습니다.');new Chess(r.fen);}
  }
 }
 return value;
}
