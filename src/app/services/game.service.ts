import { Injectable, signal, computed, effect } from '@angular/core';
import { Player, Position, GameState, MoveResult, GameMode, Difficulty } from '../models/game.model';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private readonly BOARD_SIZE = 8;
  private readonly DIRECTIONS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  // Positional weights used by the computer player to value each square
  private readonly WEIGHTS = [
    [100, -20, 10, 5, 5, 10, -20, 100],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [10, -2, -1, -1, -1, -1, -2, 10],
    [5, -2, -1, -1, -1, -1, -2, 5],
    [5, -2, -1, -1, -1, -1, -2, 5],
    [10, -2, -1, -1, -1, -1, -2, 10],
    [-20, -50, -2, -2, -2, -2, -50, -20],
    [100, -20, 10, 5, 5, 10, -20, 100]
  ];

  private readonly SEARCH_DEPTH: Record<Difficulty, number> = {
    [Difficulty.Easy]: 1,
    [Difficulty.Medium]: 2,
    [Difficulty.Hard]: 5
  };

  // Signals for reactive state management
  private boardSignal = signal<Player[][]>(this.createEmptyBoard());
  private currentPlayerSignal = signal<Player>(Player.Black);
  private gameOverSignal = signal<boolean>(false);
  private winnerSignal = signal<Player>(Player.None);
  private gameModeSignal = signal<GameMode>(GameMode.PlayerVsPlayer);
  private computerPlayerSignal = signal<Player>(Player.White);
  private difficultySignal = signal<Difficulty>(Difficulty.Medium);
  private computerThinkingSignal = signal<boolean>(false);
  private lastMoveSignal = signal<Position | null>(null);

  // Computed signals
  board = this.boardSignal.asReadonly();
  currentPlayer = this.currentPlayerSignal.asReadonly();
  gameOver = this.gameOverSignal.asReadonly();
  winner = this.winnerSignal.asReadonly();
  gameMode = this.gameModeSignal.asReadonly();
  computerPlayer = this.computerPlayerSignal.asReadonly();
  difficulty = this.difficultySignal.asReadonly();
  lastMove = this.lastMoveSignal.asReadonly();
  computerThinking = this.computerThinkingSignal.asReadonly();

  scores = computed(() => {
    const board = this.boardSignal();
    let black = 0;
    let white = 0;

    for (let row = 0; row < this.BOARD_SIZE; row++) {
      for (let col = 0; col < this.BOARD_SIZE; col++) {
        if (board[row][col] === Player.Black) black++;
        if (board[row][col] === Player.White) white++;
      }
    }

    return { black, white };
  });

  validMoves = computed(() => {
    if (this.gameOverSignal()) return [];
    return this.getValidMovesForBoard(this.boardSignal(), this.currentPlayerSignal());
  });

  isComputerTurn = computed(() => {
    return this.gameModeSignal() === GameMode.PlayerVsComputer &&
      this.currentPlayerSignal() === this.computerPlayerSignal() &&
      !this.gameOverSignal();
  });

  constructor() {
    this.initializeGame();

    // Whenever it becomes the computer's turn (e.g. after a human move), kick off its move.
    effect(() => {
      if (this.isComputerTurn()) {
        this.scheduleComputerMove();
      }
    });
  }

  initializeGame(): void {
    const board = this.createEmptyBoard();

    // Set up initial pieces in the center
    board[3][3] = Player.White;
    board[3][4] = Player.Black;
    board[4][3] = Player.Black;
    board[4][4] = Player.White;

    this.boardSignal.set(board);
    this.currentPlayerSignal.set(Player.Black);
    this.gameOverSignal.set(false);
    this.winnerSignal.set(Player.None);
    this.computerThinkingSignal.set(false);
    this.lastMoveSignal.set(null);
  }

  setGameMode(mode: GameMode): void {
    this.gameModeSignal.set(mode);
    this.resetGame();
  }

  setComputerPlayer(player: Player): void {
    this.computerPlayerSignal.set(player);
    this.resetGame();
  }

  setDifficulty(difficulty: Difficulty): void {
    this.difficultySignal.set(difficulty);
  }

  makeMove(row: number, col: number): boolean {
    if (this.gameOverSignal()) return false;

    const board = this.boardSignal();
    const player = this.currentPlayerSignal();
    const moveResult = this.isValidMoveOnBoard(board, row, col, player);

    if (!moveResult.valid) return false;

    this.boardSignal.set(this.applyMoveToBoard(board, row, col, player));
    this.lastMoveSignal.set({ row, col });

    this.switchPlayer();
    this.checkGameOver();

    return true;
  }

  private scheduleComputerMove(): void {
    this.computerThinkingSignal.set(true);
    setTimeout(() => this.performComputerMove(), 500);
  }

  private performComputerMove(): void {
    if (!this.isComputerTurn()) {
      this.computerThinkingSignal.set(false);
      return;
    }

    const board = this.boardSignal();
    const player = this.currentPlayerSignal();
    const moves = this.getValidMovesForBoard(board, player);

    if (moves.length > 0) {
      const move = this.chooseComputerMove(board, moves, player);
      this.makeMove(move.row, move.col);
    }

    // If the computer still has the turn (e.g. the opponent had no valid moves), keep playing.
    if (this.isComputerTurn()) {
      this.scheduleComputerMove();
    } else {
      this.computerThinkingSignal.set(false);
    }
  }

  private chooseComputerMove(board: Player[][], moves: Position[], player: Player): Position {
    switch (this.difficultySignal()) {
      case Difficulty.Easy:
        return this.pickRandomMove(moves);
      case Difficulty.Medium:
        return this.pickGreedyMove(board, moves, player);
      case Difficulty.Hard:
      default:
        return this.pickMinimaxMove(board, moves, player);
    }
  }

  private pickRandomMove(moves: Position[]): Position {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  private pickGreedyMove(board: Player[][], moves: Position[], player: Player): Position {
    let bestScore = -Infinity;
    let bestMoves: Position[] = [];

    for (const move of moves) {
      const { flipped } = this.isValidMoveOnBoard(board, move.row, move.col, player);
      const score = this.WEIGHTS[move.row][move.col] + flipped.length;

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    }

    return this.pickRandomMove(bestMoves);
  }

  private pickMinimaxMove(board: Player[][], moves: Position[], player: Player): Position {
    const opponent = player === Player.Black ? Player.White : Player.Black;
    const depth = this.SEARCH_DEPTH[this.difficultySignal()];
    let bestScore = -Infinity;
    let bestMoves: Position[] = [];

    for (const move of moves) {
      const newBoard = this.applyMoveToBoard(board, move.row, move.col, player);
      const score = this.minimax(newBoard, opponent, player, depth - 1, -Infinity, Infinity);

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    }

    return this.pickRandomMove(bestMoves);
  }

  private minimax(
    board: Player[][],
    player: Player,
    computerPlayer: Player,
    depth: number,
    alpha: number,
    beta: number
  ): number {
    const opponent = player === Player.Black ? Player.White : Player.Black;
    const moves = this.getValidMovesForBoard(board, player);

    if (depth === 0) {
      return this.evaluateBoard(board, computerPlayer);
    }

    if (moves.length === 0) {
      const opponentMoves = this.getValidMovesForBoard(board, opponent);
      if (opponentMoves.length === 0) {
        return this.evaluateBoard(board, computerPlayer);
      }
      // Current player must pass their turn
      return this.minimax(board, opponent, computerPlayer, depth - 1, alpha, beta);
    }

    const isMaximizing = player === computerPlayer;
    let best = isMaximizing ? -Infinity : Infinity;

    for (const move of moves) {
      const newBoard = this.applyMoveToBoard(board, move.row, move.col, player);
      const score = this.minimax(newBoard, opponent, computerPlayer, depth - 1, alpha, beta);

      if (isMaximizing) {
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, score);
        beta = Math.min(beta, best);
      }

      if (beta <= alpha) break;
    }

    return best;
  }

  private evaluateBoard(board: Player[][], computerPlayer: Player): number {
    const opponent = computerPlayer === Player.Black ? Player.White : Player.Black;
    let positional = 0;
    let computerCount = 0;
    let opponentCount = 0;

    for (let row = 0; row < this.BOARD_SIZE; row++) {
      for (let col = 0; col < this.BOARD_SIZE; col++) {
        const cell = board[row][col];
        if (cell === computerPlayer) {
          positional += this.WEIGHTS[row][col];
          computerCount++;
        } else if (cell === opponent) {
          positional -= this.WEIGHTS[row][col];
          opponentCount++;
        }
      }
    }

    const mobility = this.getValidMovesForBoard(board, computerPlayer).length -
      this.getValidMovesForBoard(board, opponent).length;
    const coinDiff = computerCount - opponentCount;

    return positional * 10 + mobility * 5 + coinDiff;
  }

  private switchPlayer(): void {
    const board = this.boardSignal();
    const nextPlayer = this.currentPlayerSignal() === Player.Black
      ? Player.White
      : Player.Black;

    // Check if next player has valid moves
    const nextPlayerMoves = this.getValidMovesForBoard(board, nextPlayer);

    if (nextPlayerMoves.length > 0) {
      this.currentPlayerSignal.set(nextPlayer);
    } else {
      // If next player has no moves, check if current player can move
      const currentPlayerMoves = this.getValidMovesForBoard(board, this.currentPlayerSignal());

      if (currentPlayerMoves.length === 0) {
        // Neither player can move - game over
        this.endGame();
      }
      // Else current player keeps their turn
    }
  }

  private checkGameOver(): void {
    const board = this.boardSignal();
    const blackMoves = this.getValidMovesForBoard(board, Player.Black);
    const whiteMoves = this.getValidMovesForBoard(board, Player.White);

    if (blackMoves.length === 0 && whiteMoves.length === 0) {
      this.endGame();
    }
  }

  private endGame(): void {
    this.gameOverSignal.set(true);
    const scores = this.scores();

    if (scores.black > scores.white) {
      this.winnerSignal.set(Player.Black);
    } else if (scores.white > scores.black) {
      this.winnerSignal.set(Player.White);
    } else {
      this.winnerSignal.set(Player.None); // Tie
    }
  }

  private applyMoveToBoard(board: Player[][], row: number, col: number, player: Player): Player[][] {
    const { flipped } = this.isValidMoveOnBoard(board, row, col, player);
    const newBoard = board.map(r => [...r]);

    newBoard[row][col] = player;
    flipped.forEach(pos => {
      newBoard[pos.row][pos.col] = player;
    });

    return newBoard;
  }

  private isValidMoveOnBoard(board: Player[][], row: number, col: number, player: Player): MoveResult {
    // Check if position is on the board and empty
    if (row < 0 || row >= this.BOARD_SIZE ||
        col < 0 || col >= this.BOARD_SIZE ||
        board[row][col] !== Player.None) {
      return { valid: false, flipped: [] };
    }

    const opponent = player === Player.Black ? Player.White : Player.Black;
    const flipped: Position[] = [];

    // Check all 8 directions
    for (const [dr, dc] of this.DIRECTIONS) {
      const directionFlipped = this.checkDirection(board, row, col, dr, dc, player, opponent);
      flipped.push(...directionFlipped);
    }

    return {
      valid: flipped.length > 0,
      flipped
    };
  }

  private checkDirection(
    board: Player[][],
    row: number,
    col: number,
    dr: number,
    dc: number,
    player: Player,
    opponent: Player
  ): Position[] {
    const flipped: Position[] = [];
    let r = row + dr;
    let c = col + dc;

    // Must have at least one opponent piece
    while (r >= 0 && r < this.BOARD_SIZE &&
           c >= 0 && c < this.BOARD_SIZE &&
           board[r][c] === opponent) {
      flipped.push({ row: r, col: c });
      r += dr;
      c += dc;
    }

    // Must end with player's piece
    if (r >= 0 && r < this.BOARD_SIZE &&
        c >= 0 && c < this.BOARD_SIZE &&
        board[r][c] === player &&
        flipped.length > 0) {
      return flipped;
    }

    return [];
  }

  private getValidMovesForBoard(board: Player[][], player: Player): Position[] {
    const moves: Position[] = [];

    for (let row = 0; row < this.BOARD_SIZE; row++) {
      for (let col = 0; col < this.BOARD_SIZE; col++) {
        if (this.isValidMoveOnBoard(board, row, col, player).valid) {
          moves.push({ row, col });
        }
      }
    }

    return moves;
  }

  isValidMoveAt(row: number, col: number): boolean {
    return this.validMoves().some(move => move.row === row && move.col === col);
  }

  private createEmptyBoard(): Player[][] {
    return Array(this.BOARD_SIZE).fill(null).map(() =>
      Array(this.BOARD_SIZE).fill(Player.None)
    );
  }

  resetGame(): void {
    this.initializeGame();
  }
}
