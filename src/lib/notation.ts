import { Chess, type Square as ChessSquare } from 'chess.js';

/** Parse "Rd1", "d3d1", "d3-d1" or "Rd3-d1" into a legal move for `game`. */
export function parseMove(game: Chess, text: string) {
  const t = text.trim().replace(/[+#!?]/g, '').replace(/0/g, 'O');
  if (!t) return null;
  try {
    return game.move(t, { strict: false });
  } catch {
    /* fall through to coordinate form */
  }
  const m = t.toLowerCase().match(/([a-h][1-8])\s*[-x:]?\s*([a-h][1-8])(?:=?([qrbn]))?$/);
  if (!m) return null;
  try {
    return game.move({ from: m[1] as ChessSquare, to: m[2] as ChessSquare, promotion: (m[3] ?? 'q') as 'q' });
  } catch {
    return null;
  }
}

/** Side to move in a FEN. */
export function sideToMove(fen: string): 'w' | 'b' {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w';
}

/** "1.Qa6+ Kb8 2.Qb7#", or "1...Qa3+ 2.Kb1 Qb2#" when Black moved first. */
export function formatLine(moves: string[], first: 'w' | 'b'): string {
  const offset = first === 'w' ? 0 : 1;
  return moves
    .map((m, i) => {
      const ply = i + offset;
      const num = Math.floor(ply / 2) + 1;
      if (ply % 2 === 0) return `${num}.${m}`;
      return i === 0 ? `${num}...${m}` : m;
    })
    .join(' ');
}
