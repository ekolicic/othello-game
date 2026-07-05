import { Component, inject, ChangeDetectionStrategy } from '@angular/core';

import { GameService } from '../../services/game.service';
import { Player, GameMode, Difficulty } from '../../models/game.model';

@Component({
  selector: 'app-game-info',
  standalone: true,
  imports: [],
  templateUrl: './game-info.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './game-info.component.css'
})
export class GameInfoComponent {
  gameService = inject(GameService);
  Player = Player;
  GameMode = GameMode;
  Difficulty = Difficulty;

  difficulties = [Difficulty.Easy, Difficulty.Medium, Difficulty.Hard];

  getPlayerName(player: Player): string {
    return player === Player.Black ? 'Black' : 'White';
  }

  humanColor(): Player {
    return this.gameService.computerPlayer() === Player.Black ? Player.White : Player.Black;
  }

  getDifficultyLabel(difficulty: Difficulty): string {
    switch (difficulty) {
      case Difficulty.Easy: return 'Easy';
      case Difficulty.Medium: return 'Medium';
      case Difficulty.Hard: return 'Hard';
    }
  }

  setGameMode(mode: GameMode): void {
    this.gameService.setGameMode(mode);
  }

  setHumanColor(color: Player): void {
    const computerColor = color === Player.Black ? Player.White : Player.Black;
    this.gameService.setComputerPlayer(computerColor);
  }

  setDifficulty(difficulty: Difficulty): void {
    this.gameService.setDifficulty(difficulty);
  }

  resetGame(): void {
    this.gameService.resetGame();
  }
}
