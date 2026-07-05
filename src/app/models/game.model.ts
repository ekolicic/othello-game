export enum Player {
  None = 0,
  Black = 1,
  White = 2
}

export enum GameMode {
  PlayerVsPlayer = 'pvp',
  PlayerVsComputer = 'pvc'
}

export enum Difficulty {
  Easy = 'easy',
  Medium = 'medium',
  Hard = 'hard'
}

export interface Position {
  row: number;
  col: number;
}

export interface GameState {
  board: Player[][];
  currentPlayer: Player;
  blackScore: number;
  whiteScore: number;
  gameOver: boolean;
  winner: Player;
  validMoves: Position[];
}

export interface MoveResult {
  valid: boolean;
  flipped: Position[];
}
