# Othello Game - Angular 22 & TypeScript

A fully functional Othello (Reversi) game built with Angular 22 and TypeScript, featuring reactive state management with Angular Signals.

## Features

- **Complete Othello Rules**: Full implementation of classic Othello/Reversi game rules
- **Angular 22**: Built with the latest Angular framework using standalone components
- **Reactive State Management**: Uses Angular Signals for efficient state updates
- **Visual Feedback**: 
  - Highlights valid moves with yellow indicators
  - Smooth piece placement animations
  - Gradient-styled game pieces
- **Game Logic**:
  - Automatic turn switching
  - Skip turn if player has no valid moves
  - Automatic game-over detection
  - Score tracking in real-time
- **Responsive Design**: Clean, modern UI with gradient background
- **New Game**: Reset functionality to start a new game anytime

## Project Structure

```
othello-game/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── board/
│   │   │   │   ├── board.component.ts
│   │   │   │   ├── board.component.html
│   │   │   │   └── board.component.css
│   │   │   └── game-info/
│   │   │       ├── game-info.component.ts
│   │   │       ├── game-info.component.html
│   │   │       └── game-info.component.css
│   │   ├── models/
│   │   │   └── game.model.ts
│   │   ├── services/
│   │   │   └── game.service.ts
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   └── app.component.css
│   ├── main.ts
│   ├── index.html
│   └── styles.css
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
└── package.json
```

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm start
   ```

3. **Open your browser**:
   Navigate to `http://localhost:4200/`

## How to Play

1. **Objective**: Have the majority of your colored pieces on the board at the end of the game

2. **Rules**:
   - Black always moves first
   - Players alternate turns, placing one piece per turn
   - A valid move must flip at least one opponent's piece
   - Pieces are flipped when they're surrounded by the current player's pieces in any direction (horizontal, vertical, or diagonal)
   - If a player has no valid moves, their turn is skipped
   - The game ends when neither player can make a valid move

3. **Playing**:
   - Valid moves are highlighted with yellow circles
   - Click on any highlighted cell to place your piece
   - The game automatically switches turns and detects the end

## Technical Highlights

### Angular 22 Features Used

- **Standalone Components**: All components are standalone (no NgModules)
- **Signals**: Reactive state management using Angular's new Signals API
- **Computed Signals**: Derived state for scores and valid moves
- **Control Flow Syntax**: Modern `@if` and `@for` template syntax
- **Dependency Injection**: Using the new `inject()` function

### Game Service Architecture

The `GameService` manages all game state and logic:

```typescript
// Reactive signals
private boardSignal = signal<Player[][]>(...);
private currentPlayerSignal = signal<Player>(...);
private gameOverSignal = signal<boolean>(...);

// Computed values
scores = computed(() => { ... });
validMoves = computed(() => { ... });
```

### Key Algorithms

1. **Move Validation**: Checks all 8 directions from a position to find valid flips
2. **Piece Flipping**: Immutable board updates with flipped pieces
3. **Turn Management**: Automatic turn switching with skip detection
4. **Game Over Detection**: Checks when neither player has valid moves

## Build

Run `npm run build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Development

- **TypeScript**: Strict mode enabled for type safety
- **ESLint Ready**: Configured for Angular best practices
- **Modern JavaScript**: ES2022 target

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements

Potential features to add:
- AI opponent with difficulty levels
- Move history and undo functionality
- Game timer
- Sound effects
- Multiplayer online mode
- Save/load game state
- Move hints

## License

MIT License - Feel free to use this project for learning or personal use.

## Author

Created with Angular 22 and TypeScript
