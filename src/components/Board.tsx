import { Chess } from 'chess.js';
import { useMemo } from 'react';
import { FILES, toXY } from '../lib/squares';

const GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

export interface BoardProps {
  /** Position to draw. Omit for an empty board. */
  fen?: string;
  /** "blind" draws every square the same colour, so colour questions cannot be read off the board. */
  variant?: 'normal' | 'blind';
  selected?: string[];
  /** Extra highlight (e.g. correct answers after submitting). */
  marked?: { square: string; tone: 'good' | 'bad' | 'hint' }[];
  lastMove?: { from: string; to: string } | null;
  onSquare?: (square: string) => void;
  size?: 'full' | 'small';
  label?: string;
  /** Which side sits at the bottom. "black" flips the board (h8 bottom-left). */
  orientation?: 'white' | 'black';
}

export function Board({
  fen,
  variant = 'normal',
  selected = [],
  marked = [],
  lastMove,
  onSquare,
  size = 'full',
  label,
  orientation = 'white',
}: BoardProps) {
  const flipped = orientation === 'black';
  /** Screen column and row (0..7, top-left origin) for board coordinates x (file) and y (rank), both 0..7. */
  const col = (x: number) => (flipped ? 7 - x : x);
  const row = (y: number) => (flipped ? y : 7 - y);
  const pieces = useMemo(() => {
    if (!fen) return [];
    return (new Chess(fen).board().flat().filter(Boolean) as { square: string; type: string; color: string }[]);
  }, [fen]);
  const sel = new Set(selected);
  const markMap = new Map(marked.map((m) => [m.square, m.tone]));
  const squares = [];
  for (let rank = 8; rank >= 1; rank--) {
    for (let f = 0; f < 8; f++) {
      const sq = `${FILES[f]}${rank}`;
      const [x, y] = toXY(sq);
      const dark = (x + y) % 2 === 0;
      const tone = markMap.get(sq);
      const sx = col(x);
      const sy = row(y);
      const fill =
        variant === 'blind' ? 'var(--sq-blind)' : dark ? 'var(--sq-dark)' : 'var(--sq-light)';
      squares.push(
        <g key={sq} onClick={onSquare ? () => onSquare(sq) : undefined} className={onSquare ? 'sq clickable' : 'sq'}>
          <rect x={sx} y={sy} width={1} height={1} fill={fill} stroke={variant === 'blind' ? 'var(--sq-blind-line)' : 'none'} strokeWidth={0.02} />
          {lastMove && (lastMove.from === sq || lastMove.to === sq) && (
            <rect x={sx} y={sy} width={1} height={1} fill="var(--sq-last)" />
          )}
          {sel.has(sq) && <rect x={sx + 0.04} y={sy + 0.04} width={0.92} height={0.92} fill="var(--sq-select)" rx={0.08} />}
          {tone && (
            <rect
              x={sx + 0.06}
              y={sy + 0.06}
              width={0.88}
              height={0.88}
              rx={0.1}
              fill="none"
              stroke={`var(--tone-${tone})`}
              strokeWidth={0.09}
            />
          )}
        </g>,
      );
    }
  }
  return (
    <figure className={`board board-${size}`}>
      <svg viewBox="-0.45 0 8.45 8.45" role="img" aria-label={label ?? 'Chess board'}>
        {squares}
        {pieces.map((p) => {
          const [x, y] = toXY(p.square);
          return (
            <text
              key={p.square}
              x={col(x) + 0.5}
              y={row(y) + 0.8}
              textAnchor="middle"
              fontSize={0.86}
              className={`piece piece-${p.color}`}
              pointerEvents="none"
            >
              {GLYPH[p.type]}
            </text>
          );
        })}
        {FILES.map((f, i) => (
          <text key={f} x={col(i) + 0.5} y={8.36} textAnchor="middle" fontSize={0.28} className="coord">
            {f}
          </text>
        ))}
        {[1, 2, 3, 4, 5, 6, 7, 8].map((r) => (
          <text key={r} x={-0.22} y={row(r - 1) + 0.6} textAnchor="middle" fontSize={0.28} className="coord">
            {r}
          </text>
        ))}
      </svg>
      {label && size === 'small' && <figcaption>{label}</figcaption>}
    </figure>
  );
}
