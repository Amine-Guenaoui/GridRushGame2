# Retro Reflex Grid

A retro 8-bit style grid-based puzzle and reflex game built with React. Navigate through dynamically generated levels using a rotating arrow mechanic while avoiding enemies, traps, and fire beams.

## 🎮 Game Features

### Core Gameplay
- **Rotating Arrow Mechanic**: Move based on the direction of a continuously rotating arrow
- **Dynamic Level Generation**: Each level is randomly generated with guaranteed solvable paths
- **Progressive Difficulty**: Arrow speed increases, more obstacles appear as you advance
- **Smart Enemy AI**: Enemies move toward the player but spawn further from the goal
- **Efficiency Scoring**: Rewards finding the shortest path to the goal

### Obstacles & Hazards
- **Walls (█)**: Static obstacles that block movement
- **Enemies (☠)**: Moving threats that chase the player
- **Fire Beams**: Periodic laser beams that sweep across rows/columns (Level 2+)
- **Traps (◊)**: Pressure-activated hazards that glow when dangerous (Level 3+)

### Game Elements
- **Lives System**: Start with 3 lives, lose one when hit by enemies or hazards
- **Time Tracking**: Race against time for bonus points
- **Optimal Path Calculation**: Shows the shortest possible route to the goal
- **Retro Sound Effects**: 8-bit style audio using Web Audio API

## 🎯 How to Play

1. **Objective**: Reach the goal (★) before enemies catch you
2. **Movement**: Tap/click MOVE when the arrow points in your desired direction
3. **Strategy**: Find the shortest path for maximum score efficiency
4. **Survival**: Avoid walls, enemies, fire beams, and active traps
5. **Progression**: Complete levels to advance and face greater challenges

## 🛠️ Technical Stack

- **Frontend**: React 18 with Hooks
- **Styling**: Tailwind CSS with custom retro themes
- **UI Components**: shadcn/ui
- **Audio**: Web Audio API for retro sound generation
- **Build Tool**: Vite
- **Package Manager**: pnpm

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ 
- pnpm (or npm/yarn)

### Quick Start
```bash
# Clone the repository
git clone <your-repo-url>
cd retro-reflex-grid

# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build
```

### Development Commands
```bash
pnpm run dev          # Start dev server with hot reload
pnpm run build        # Build for production
pnpm run preview      # Preview production build
pnpm run lint         # Run ESLint
```

## 📱 Mobile Optimization

The game is fully optimized for mobile devices with:
- **Touch Controls**: Optimized button sizes and touch events
- **Responsive Design**: Adapts to different screen sizes
- **Compact UI**: Mobile-friendly layout and typography
- **Performance**: Efficient rendering for smooth gameplay on mobile

## 🎨 Game Design

### Visual Style
- **8-bit Aesthetic**: Pixel-perfect retro graphics
- **Limited Color Palette**: Authentic retro color scheme
- **Glow Effects**: CSS-based retro glow and scanline effects
- **Animations**: Smooth transitions and visual feedback

### Audio Design
- **Chiptune Sounds**: Procedurally generated 8-bit audio
- **Interactive Feedback**: Sounds for movement, goals, hits, and game events
- **Progressive Audio**: Sound complexity increases with difficulty

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Game.jsx              # Basic game component
│   ├── GameEnhanced.jsx      # Enhanced version with all features
│   ├── MobileOptimized.jsx   # Mobile-optimized version
│   └── SoundManager.jsx      # Audio system management
├── App.jsx                   # Main application component
├── App.css                   # Custom styles and retro themes
└── main.jsx                  # Application entry point
```

## 🎮 Game Mechanics Deep Dive

### Level Generation Algorithm
1. **Grid Initialization**: Create 8x8 empty grid
2. **Wall Placement**: Randomly place walls ensuring path exists
3. **Player/Goal Positioning**: Ensure minimum distance between start and goal
4. **Enemy Spawning**: Place enemies further from goal than player
5. **Hazard Distribution**: Add traps and fire beam patterns based on level

### Scoring System
- **Base Score**: 100 points per level
- **Efficiency Multiplier**: (Optimal Path / Actual Moves)
- **Time Bonus**: Up to 60 bonus points for quick completion
- **Level Multiplier**: Score increases with level progression

### Difficulty Progression
- **Arrow Speed**: Increases by 0.5 each level (max 10)
- **Enemy Count**: More enemies spawn at higher levels
- **Obstacle Density**: More walls and hazards appear
- **Enemy Speed**: Enemies move faster each level

## 🔧 Customization

### Adjusting Difficulty
Edit constants in the game components:
```javascript
const GRID_SIZE = 8;           // Grid dimensions
const arrowSpeed = 2;          // Initial arrow rotation speed
const enemyCount = level / 2;  // Enemy scaling formula
```

### Visual Customization
Modify CSS variables in `App.css`:
```css
:root {
  --primary-color: #00ff00;    # Main green color
  --background: #000000;       # Background color
  --accent: #ffff00;          # Goal/highlight color
}
```

## 🐛 Known Issues & Limitations

- Sound may require user interaction to start (browser security)
- Performance may vary on older mobile devices
- Fire beam patterns are currently simple (room for enhancement)

## 🚀 Future Enhancements

- **Power-ups**: Temporary abilities like slow-motion or invincibility
- **Boss Levels**: Special challenge levels with unique mechanics
- **Multiplayer**: Real-time competitive gameplay
- **Level Editor**: User-created custom levels
- **Achievements**: Unlock system for various accomplishments
- **Themes**: Multiple visual and audio theme options

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 🎯 Credits

Developed by Manus AI - A retro-inspired puzzle game combining classic arcade aesthetics with modern web technologies.

---

**Enjoy playing Retro Reflex Grid!** 🎮✨

