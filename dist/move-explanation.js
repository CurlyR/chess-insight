import {Chess} from './vendor/chess.js';
const names={p:'폰',n:'나이트',b:'비숍',r:'룩',q:'퀸',k:'킹'},values={p:1,n:3,b:3,r:5,q:9,k:0};
const objectName=t=>names[t]+((names[t].charCodeAt(names[t].length-1)-44032)%28?'을':'를');
const subjectName=t=>names[t]+((names[t].charCodeAt(names[t].length-1)-44032)%28?'이':'가');
const opposite=c=>c==='w'?'b':'w';
const pieces=c=>c.board().flat().filter(Boolean);
const label=p=>`${p.square} ${names[p.type]}`;
export const material=(fen,color)=>pieces(new Chess(fen)).reduce((sum,p)=>sum+values[p.type]*(p.color===color?1:-1),0);
export function evaluationText(value,color){if(!Number.isFinite(value))return '평가 없음';const v=value*(color==='w'?1:-1);return Math.abs(v)>=10000?(v>0?'내 쪽 메이트 수순':'상대 메이트 수순'):`${v>=0?'+':''}${(v/100).toFixed(2)}점`;}
export function comparisonText(best,played,color){
 const a=best*(color==='w'?1:-1),b=played*(color==='w'?1:-1);
 if(!Number.isFinite(a)||!Number.isFinite(b))return '비교 평가를 얻지 못했습니다.';
 if(Math.abs(a)>=10000||Math.abs(b)>=10000)return a>=10000&&b<10000?'추천 수에서는 내 쪽 메이트 수순이 확인되지만, 내 수 이후에는 같은 결론이 확인되지 않습니다.':a>-10000&&b<=-10000?'내 수 이후에는 상대의 메이트 수순이 확인됩니다. 추천 수에서는 그 메이트가 확인되지 않습니다.':'메이트가 포함된 평가입니다. 일반 기물 점수 차이로 환산하지 않으며 수순에서 메이트 여부를 확인하세요.';
 const delta=(a-b)/100;
 return delta>.1?`내 수보다 추천 수의 평가가 ${delta.toFixed(2)}점 높습니다. 이 차이는 기물 점수뿐 아니라 킹 안전과 기물 배치도 포함합니다.`:delta<-.1?'이번 재탐색에서는 내 수의 평가가 더 높습니다. 이전 분석과 깊이·탐색 시간이 달라졌으므로 내 수를 나쁜 수로 단정하지 않습니다.':'이번 재탐색에서는 두 수의 평가 차이가 작습니다. 내 수가 명확히 나쁘다고 설명할 근거는 부족합니다.';
}
export function explainStep(beforeFen,afterFen){
 const before=new Chess(beforeFen),after=new Chess(afterFen);
 const move=before.moves({verbose:true}).find(m=>m.after===afterFen);
 if(!move)return null;
 const side=move.color==='w'?'백':'흑',enemy=opposite(move.color),facts=[],cautions=[],next=after.moves({verbose:true});
 if(move.captured)facts.push(`${move.to}에서 상대 ${names[move.captured]}(${values[move.captured]}점)를 잡습니다.${move.flags.includes('e')?' 앙파상으로 도착 칸 뒤의 폰을 제거합니다.':''} 이것은 당장의 획득이며 재포획까지 본 순이득과는 다릅니다.`);
 if(move.promotion)facts.push(`폰을 ${names[move.promotion]}으로 승진해 기물 가치가 ${values[move.promotion]-1}점 늘어납니다.`);
 if(move.flags.includes('k')||move.flags.includes('q'))facts.push(`캐슬링으로 킹과 룩을 동시에 옮깁니다. 룩을 연결하고 킹의 위치를 바꾸지만 안전 여부는 상대 공격을 함께 확인해야 합니다.`);
 if(after.isCheckmate())facts.push('체크메이트입니다. 상대는 체크에서 벗어날 합법 수가 없습니다.');
 else if(after.isCheck())facts.push(`체크를 걸어 상대가 킹 이동·잡기·막기로 대응하게 만듭니다. 현재 체크를 벗어나는 합법 수는 ${next.length}개입니다.`);
 if(before.isCheck())facts.push('직전의 체크를 해소합니다. 체크 상태에서는 다른 계획보다 킹을 보호하는 합법 응수가 먼저 필요합니다.');
 if(after.isStalemate())cautions.push('스테일메이트입니다. 상대에게 합법 수가 없지만 체크가 아니므로 무승부입니다.');
 else if(after.isInsufficientMaterial())cautions.push('체크메이트에 필요한 기물이 부족한 포지션입니다.');
 const targets=pieces(after).filter(p=>p.color===enemy&&p.type!=='k'&&after.attackers(p.square,move.color).includes(move.to));
 const fresh=targets.filter(p=>!before.attackers(p.square,move.color).includes(move.from));
 if(fresh.length)facts.push(`${move.to}의 ${subjectName(move.promotion||move.piece)} ${fresh.map(label).join(', ')} 쪽으로 새 공격선을 만듭니다.${fresh.length>1?' 여러 기물을 동시에 겨누지만 모두 잡을 수 있다는 뜻은 아닙니다.':''} 핀이나 상대의 방어 때문에 실제 포획 가능 여부는 후속 수순으로 확인합니다.`);
 const centers=['d4','e4','d5','e5'].filter(s=>after.attackers(s,move.color).includes(move.to)&&!before.attackers(s,move.color).includes(move.from));
 if(centers.length)facts.push(`${centers.join(', ')} 중앙 칸에 새 영향력을 더합니다. 상대 기물의 진입을 견제하는 배치상의 변화입니다.`);
 if(['n','b'].includes(move.piece)&&move.from[1]===(move.color==='w'?'1':'8')&&move.to[1]!==move.from[1])facts.push(`뒷줄의 ${objectName(move.piece)} ${move.to}로 전개합니다. 출발 위치를 떠나 활동에 참여하지만 전개 자체가 최선 수를 보장하지는 않습니다.`);
 if(move.piece==='r'){const pawns=pieces(after).filter(p=>p.type==='p'&&p.square[0]===move.to[0]);if(!pawns.some(p=>p.color===move.color))facts.push(`${move.to[0]}파일에 내 폰이 없어 룩 앞길을 막지 않습니다.${pawns.length?' 상대 폰은 남아 있는 반개방 파일입니다.':' 양쪽 폰이 없는 열린 파일입니다.'}`);}
 const captures=next.filter(m=>m.captured&&m.to===move.to);
 if(captures.length)cautions.push(`상대는 지금 ${[...new Set(captures.map(m=>m.san))].join(', ')}로 옮긴 기물을 잡을 수 있습니다. 교환이나 희생일 수 있으므로 이것만으로 실수라고 판단하지 않습니다.`);
 const exposed=pieces(after).filter(p=>p.color===move.color&&p.type!=='k'&&p.square!==move.to&&after.isAttacked(p.square,enemy)&&!before.isAttacked(p.square,enemy));
 if(exposed.length)cautions.push(`${exposed.map(label).join(', ')}에 상대의 공격선이 새로 닿습니다. 방어 기물과 실제 포획 가능성을 확인해야 합니다.`);
 if(before.isAttacked(move.from,enemy)&&!after.isAttacked(move.to,enemy))facts.push(`${objectName(move.piece)} 상대 공격이 닿던 ${move.from}에서 현재 상대 공격이 닿지 않는 ${move.to}로 옮깁니다.`);
 if(!facts.length)facts.push(`이 수는 ${names[move.piece]}의 위치를 ${move.from}에서 ${move.to}로 바꿉니다. 즉시 확인되는 잡기·체크·새 공격 목표는 없습니다. 장기적인 우열은 아래 엔진 비교와 이어지는 응수로 판단해야 합니다.`);
 return {title:`${side} ${move.san} · ${move.from} → ${move.to}`,facts,cautions,move};
}
export function lineOutcome(frames,from,color,limit=6){
 if(!frames[from])return null;let end=Math.min(frames.length-1,from+limit);const events=[];
 // Do not cut off a visible capture/recapture sequence at the display window.
 while(end<frames.length-1){const last=explainStep(frames[end-1].fen,frames[end].fen),next=explainStep(frames[end].fen,frames[end+1].fen);if(!(last?.move.captured||last?.move.promotion)||!next?.move.captured)break;end++;}
 for(let i=from+1;i<=end;i++){const s=explainStep(frames[i-1].fen,frames[i].fen);if(!s)break;if(s.move.captured||s.move.promotion||new Chess(frames[i].fen).isCheckmate())events.push({index:i,text:s.title+(s.move.captured?` · ${names[s.move.captured]} 포획`:'')+(s.move.promotion?` · ${names[s.move.promotion]} 승진`:'')+(new Chess(frames[i].fen).isCheckmate()?' · 체크메이트':'')});}
 return {end,plies:end-from,delta:material(frames[end].fen,color)-material(frames[from].fen,color),events};
}
