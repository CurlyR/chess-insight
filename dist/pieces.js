// Original vector artwork, shared by every board. No font or remote asset dependency.
export function pieceImage(type,color){
 if(!/^[pnbrqk]$/.test(type)||!['w','b'].includes(color))return '';
 return `<img class="chess-piece" src="pieces/${color}${type}.svg" alt="" draggable="false" width="64" height="64">`;
}
