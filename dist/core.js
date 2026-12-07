import {Chess} from './vendor/chess.js';
export const avg=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length:0;
export const score=r=>r==='win'?1:['agreed','repetition','stalemate','insufficient','50move','timevsinsufficient'].includes(r)?.5:0;
export function prepare(game,username){
 const color=game.white.username.toLowerCase()===username.toLowerCase()?'w':'b';
 const mine=game[color==='w'?'white':'black'],opponent=game[color==='w'?'black':'white'];
 const chess=new Chess();chess.loadPgn(game.pgn);const headers=chess.getHeaders();const moves=chess.history({verbose:true});
 const value=score(mine.result);const opening=(headers.ECOUrl||'').split('/').pop()?.replace(/-/g,' ')||headers.ECO||'분류 없음';
 const clocks=new Map(chess.getComments().map(x=>{const m=x.comment.match(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/);return [x.fen,m?+m[1]*3600 + +m[2]*60 + +m[3]:null];}));
 const tc=String(game.time_control||'').match(/^(\d+)(?:\+(\d+))?$/);const initial=tc?+tc[1]:null,increment=tc?+(tc[2]||0):0;const lastClock={w:initial,b:initial};
 for(const move of moves){move.clock=clocks.get(move.after)??null;move.spent=move.clock!==null&&lastClock[move.color]!==null?Math.max(0,lastClock[move.color]+increment-move.clock):null;move.clockBefore=lastClock[move.color];lastClock[move.color]=move.clock;}
 return {url:game.url,date:game.end_time,color,mine,opponent,value,result:value===1?'win':value===.5?'draw':'loss',opening,moves,initial,increment,rows:[],evaluations:[],done:false};
}
export function phase(fen,ply){if(ply<24)return '오프닝';const material=[...fen.split(' ')[0]].reduce((s,p)=>s+({q:9,r:5,b:3,n:3}[p.toLowerCase()]||0),0);return material<=26?'엔드게임':'미들게임';}
export function loss(before,after,color){return Math.min(1000,Math.max(0,(before-after)*(color==='w'?1:-1)));}
export function terminal(fen){const c=new Chess(fen);if(c.isCheckmate())return c.turn()==='w'?-10000:10000;if(c.isStalemate()||c.isInsufficientMaterial())return 0;return null;}
export function aggregate(games){const rows=games.flatMap(g=>g.rows).filter(r=>Math.abs(r.before)<=500);return {rows,mean:avg(rows.map(r=>r.loss))/100,blunders:rows.filter(r=>r.loss>=200).length,wins:games.filter(g=>g.value===1).length,draws:games.filter(g=>g.value===.5).length,losses:games.filter(g=>g.value===0).length,points:games.reduce((s,g)=>s+g.value,0)};}
export function bestSan(fen,uci){try{const c=new Chess(fen);return c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]}).san;}catch{return uci||'—';}}
export class Engine{
 constructor(){this.worker=new Worker('vendor/stockfish-19-lite-single.js');this.pending=null;this.worker.onmessage=e=>this.line(String(e.data));this.worker.onerror=()=>this.fail(new Error('분석 엔진을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.'));}
 line(line){const p=this.pending;if(!p)return;if(p.until){if(line.includes(p.until)){clearTimeout(p.timer);this.pending=null;p.resolve();}return;}const m=line.match(/score (cp|mate) (-?\d+)/);if(m&&!line.includes('bound')){const index=+(line.match(/multipv (\d+)/)?.[1]||1),value=m[1]==='cp'?+m[2]:(+m[2]>0?10000:-10000),depth=+(line.match(/depth (\d+)/)?.[1]||0);if(index===1){p.score=value;p.depth=depth;p.pv=(line.match(/ pv (.+)$/)?.[1]||'').trim().split(/\s+/).filter(Boolean);}else if(index===2){p.second=value;p.secondDepth=depth;}}if(line.startsWith('bestmove')){clearTimeout(p.timer);this.pending=null;if(p.score===null)p.reject(new Error('엔진 평가값을 얻지 못했습니다.'));else p.resolve({value:p.score*p.sign,best:line.split(' ')[1],pv:p.pv||[],depth:p.depth,gap:p.secondDepth===p.depth?Math.max(0,p.score-p.second):null});}}
 wait(command,until){return new Promise((resolve,reject)=>{this.pending={resolve,reject,until,timer:setTimeout(()=>this.fail(new Error('분석 엔진 응답 시간이 초과되었습니다.')),30000)};this.worker.postMessage(command);});}
 async init(){await this.wait('uci','uciok');this.worker.postMessage('setoption name Hash value 32');this.worker.postMessage('setoption name MultiPV value 2');await this.wait('isready','readyok');}
 async evaluate(fen,depth){const end=terminal(fen);if(end!==null)return {value:end,best:null,depth:0};return new Promise((resolve,reject)=>{this.pending={resolve,reject,score:null,sign:fen.split(' ')[1]==='w'?1:-1,depth:0,timer:setTimeout(()=>this.fail(new Error('분석이 지연되었습니다. 다시 시도해 주세요.')),30000)};this.worker.postMessage('position fen '+fen);this.worker.postMessage('go depth '+depth+' movetime 3000');});}
 fail(error){if(this.pending){clearTimeout(this.pending.timer);this.pending.reject(error);this.pending=null;}}
 stop(){this.fail(new Error('분석을 중단했습니다. 완료된 대국까지만 표시합니다.'));this.worker.terminate();}
}
