const topics={
 '오프닝':['opening','오프닝 전술'], '미들게임':['middlegame','미들게임 전술'],
 '엔드게임':['endgame','엔드게임'], '선택지가 좁은 상황':['long','긴 수순 계산'],
 '체크를 받은 상황':['defensiveMove','방어 수'], '퀸이 둘 다 있는 상황':['middlegame','미들게임 전술'],
 '퀸이 모두 사라진 상황':['endgame','엔드게임'], '룩 엔드게임':['rookEndgame','룩 엔드게임'],
 '킹·폰 엔드게임':['pawnEndgame','폰 엔드게임'], '고립폰이 있는 상황':['middlegame','관련 미들게임 전술'],
 '내 통과폰이 있는 상황':['advancedPawn','전진 폰 전술'], '상대 통과폰이 있는 상황':['defensiveMove','방어 수'],
 '내 비숍 쌍이 있는 상황':['middlegame','관련 미들게임 전술'], '퀸이 있고 킹이 중앙인 상황':['exposedKing','노출된 킹'],
 '시간이 10% 미만인 상황':['defensiveMove','방어 수 정확히 찾기'], '2초 이내에 둔 수':['hangingPiece','공짜 기물 찾기'],
 '기물·폰 잡기':['hangingPiece','공짜 기물 찾기'], '포크':['fork','포크'], '체크':['mate','체크메이트'],
 '메이트':['mate','체크메이트'], '승진':['promotion','승진']
};
export function trainingDestinations(name){const t=topics[name]||['middlegame','미들게임 전술'];const endgame=['엔드게임','룩 엔드게임','킹·폰 엔드게임','퀸이 모두 사라진 상황'].includes(name);return [{label:'리체스 · '+t[1],url:'https://lichess.org/training/'+t[0]},{label:endgame?'체스닷컴 · 엔드게임 연습':'체스닷컴 · 퍼즐 열기',url:endgame?'https://www.chess.com/endgames':'https://www.chess.com/puzzles'}];}
export function trainingLinks(name){return '<div class="training-links">'+trainingDestinations(name).map(x=>`<a href="${x.url}" target="_blank" rel="noopener noreferrer">${x.label}</a>`).join('')+'</div>';}
