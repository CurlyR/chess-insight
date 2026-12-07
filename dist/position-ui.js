import {pieceImage} from './pieces.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function analysisUrl(url,ply){
 try{const u=new URL(url);if(u.protocol!=='https:'||!['chess.com','www.chess.com'].includes(u.hostname)||u.username||u.password)return null;
 const m=u.pathname.match(/^\/game\/(live|daily)\/(\d+)\/?$/);if(!m||!Number.isInteger(ply)||ply<0)return null;
 return `https://www.chess.com/analysis/game/${m[1]}/${m[2]}/analysis?move=${ply}`;
 }catch{return null;}
}
function board(fen,uci,color){let cells=[];for(const rank of fen.split(' ')[0].split('/'))for(const p of rank){if(/\d/.test(p))cells.push(...Array(+p).fill(''));else cells.push(p);}let order=Array.from({length:64},(_,i)=>color==='b'?63-i:i);return `<div class="board" role="img" aria-label="실수 직전 포지션. 강조된 칸은 최선 수의 출발지와 도착지">${order.map(i=>{const p=cells[i],square='abcdefgh'[i%8]+(8-Math.floor(i/8));return `<span class="sq ${(Math.floor(i/8)+i%8)%2?'dark':''} ${p&&p===p.toUpperCase()?'white':'black'} ${uci&&(square===uci.slice(0,2)||square===uci.slice(2,4))?'mark':''}">${p?pieceImage(p.toLowerCase(),p===p.toUpperCase()?'w':'b'):''}</span>`;}).join('')}</div>`;}
export function positionCard(r,g){
 const url=analysisUrl(g.url,r.ply);
 const date=Number.isFinite(g.date)?new Date(g.date*1000).toLocaleDateString('ko-KR'):'';
 return `<article class="mistake"><h3>${Math.floor(r.ply/2)+1}${g.color==='w'?'.':'...'} ${esc(r.move)} · vs ${esc(g.opponent.username)}</h3><p class="muted">${date} · ${g.color==='w'?'백':'흑'}</p>${board(r.fen,r.bestUci,g.color)}<p>둔 수 <strong>${esc(r.move)}</strong> · <span class="loss">−${(r.loss/100).toFixed(2)}점</span></p><details><summary>최선 수 확인</summary><p>${esc(r.best)} · 탐색 깊이 ${esc(r.depth)}</p></details><p class="muted">${esc(r.phase)} · 두기 전 포지션 · 최선 수의 두 칸 강조</p><button type="button" class="quiet" data-review-key="${esc(g.url+'|'+r.ply)}">보드에서 복기 · 다시 풀기</button>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Chess.com에서 이 수 분석 ↗</a>`:'<p class="muted">대국 링크를 확인할 수 없습니다.</p>'}</article>`;
}
export function trainingPositions(rows,games,positive=false){
 const byUrl=new Map(games.map(g=>[g.url,g]));
 const selected=rows.filter(r=>byUrl.has(r.gameUrl)&&r.fen).slice().sort((a,b)=>positive?a.loss-b.loss:b.loss-a.loss).slice(0,3);
 return selected.length?`<div class="training-positions"><h4>${positive?'관련 실전 포지션':'이 주제의 복기 포지션'} · ${selected.length}개</h4><p class="muted">${positive?'손실이 적은 수부터':'손실이 큰 수부터'} 표시합니다. 최선 수를 펼치기 전에 후보 수를 찾아보세요.</p>${selected.map(r=>positionCard(r,byUrl.get(r.gameUrl))).join('')}</div>`:'';
}
