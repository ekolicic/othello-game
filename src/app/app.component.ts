import { Component, ChangeDetectionStrategy } from '@angular/core';
import { BoardComponent } from './components/board/board.component';
import { GameInfoComponent } from './components/game-info/game-info.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BoardComponent, GameInfoComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Othello Game';
}
