import { Component, inject, ChangeDetectionStrategy } from '@angular/core';

import { GameService } from '../../services/game.service';
import { Player } from '../../models/game.model';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [],
  templateUrl: './board.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './board.component.css'
})
export class BoardComponent {
  gameService = inject(GameService);
  Player = Player; // Expose enum to template

  onCellClick(row: number, col: number): void {
    if (this.gameService.isComputerTurn()) return;
    this.gameService.makeMove(row, col);
  }

  getCellClass(row: number, col: number): string {
    const player = this.gameService.board()[row][col];
    const classes: string[] = ['cell'];

    if (player === Player.Black) {
      classes.push('black');
    } else if (player === Player.White) {
      classes.push('white');
    }

    if (!this.gameService.isComputerTurn() && this.gameService.isValidMoveAt(row, col)) {
      classes.push('valid-move');
    }

    const lastMove = this.gameService.lastMove();
    if (lastMove && lastMove.row === row && lastMove.col === col) {
      classes.push('last-move');
    }

    return classes.join(' ');
  }
}
