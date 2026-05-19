import Cell from './Cell';
import { BOARD } from '../data/boardData';

export default function Board({ chips, validCells, seqCells, onCellClick }) {
  const validSet = new Set(validCells.map(([r, c]) => `${r},${c}`));
  const seqSet = new Set(seqCells.map(([r, c]) => `${r},${c}`));

  return (
    <div className="board">
      {BOARD.map((row, r) =>
        row.map((card, c) => (
          <Cell
            key={`${r}-${c}`}
            row={r}
            col={c}
            card={card}
            chip={chips[r][c]}
            isValid={validSet.has(`${r},${c}`)}
            isSeqHighlight={seqSet.has(`${r},${c}`)}
            onClick={() => onCellClick(r, c)}
          />
        ))
      )}
    </div>
  );
}
