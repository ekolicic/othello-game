# Othello Game - Quick Start Guide

## 🎮 What You Get

A complete, playable Othello (Reversi) game built with Angular 22 and TypeScript featuring:
- Full game logic with all Othello rules
- Visual indicators for valid moves
- Real-time score tracking
- Smooth animations
- Modern Angular architecture with Signals

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm (comes with Node.js)

### Installation Steps

1. **Navigate to the project folder**:
   ```bash
   cd othello-game
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```
   This will take a few minutes to download all required packages.

3. **Start the development server**:
   ```bash
   npm start
   ```
   or
   ```bash
   ng serve
   ```

4. **Open your browser**:
   Navigate to: `http://localhost:4200/`

That's it! The game should now be running.

## 🎯 How to Play

1. **Black starts first** (the game will show whose turn it is)
2. **Yellow circles** indicate valid moves
3. **Click** on any yellow circle to place your piece
4. **Flip opponent pieces** by sandwiching them between your pieces
5. **Win** by having the most pieces when the board is full or no moves remain

## 📁 Project Structure

```
othello-game/
├── src/app/
│   ├── components/        # UI components
│   │   ├── board/        # Game board
│   │   └── game-info/    # Scores and status
│   ├── models/           # TypeScript interfaces
│   ├── services/         # Game logic
│   └── app.component.*   # Root component
├── package.json          # Dependencies
└── README.md            # Full documentation
```

## 🔧 Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist/` folder.

## ⚙️ Key Technologies

- **Angular 22**: Latest framework with standalone components
- **TypeScript**: Type-safe development
- **Signals**: Reactive state management
- **Modern CSS**: Gradients, animations, and responsive design

## 🐛 Troubleshooting

**Port 4200 already in use?**
```bash
ng serve --port 4201
```

**Module not found errors?**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📖 Learn More

Check the full README.md in the project folder for:
- Detailed game rules
- Architecture explanation
- Code structure
- Future enhancement ideas

Enjoy your game! 🎲
