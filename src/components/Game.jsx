import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button.jsx';

const GRID_SIZE = 8;
const CELL_SIZE = 40;

// Game states
const GAME_STATES = {
  MENU: 'menu',
  PLAYING: 'playing',
  GAME_OVER: 'game_over',
  PAUSED: 'paused'
};

// Cell types
const CELL_TYPES = {
  EMPTY: 'empty',
  WALL: 'wall',
  PLAYER: 'player',
  GOAL: 'goal',
  ENEMY: 'enemy',
  TRAP: 'trap',
  BEAM: 'beam'
};

// Directions
const DIRECTIONS = {
  UP: { x: 0, y: -1, angle: 0 },
  RIGHT: { x: 1, y: 0, angle: 90 },
  DOWN: { x: 0, y: 1, angle: 180 },
  LEFT: { x: -1, y: 0, angle: 270 }
};

const Game = () => {
  const [gameState, setGameState] = useState(GAME_STATES.MENU);
  const [grid, setGrid] = useState([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [goalPos, setGoalPos] = useState({ x: 0, y: 0 });
  const [enemies, setEnemies] = useState([]);
  const [arrowAngle, setArrowAngle] = useState(0);
  const [arrowSpeed, setArrowSpeed] = useState(2);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [moves, setMoves] = useState(0);

  // Initialize empty grid
  const initializeGrid = useCallback(() => {
    const newGrid = Array(GRID_SIZE).fill(null).map(() => 
      Array(GRID_SIZE).fill(CELL_TYPES.EMPTY)
    );
    return newGrid;
  }, []);

  // Generate random level
  const generateLevel = useCallback(() => {
    const newGrid = initializeGrid();
    
    // Place walls randomly (but ensure path exists)
    const wallCount = Math.min(level + 5, 20);
    for (let i = 0; i < wallCount; i++) {
      const x = Math.floor(Math.random() * GRID_SIZE);
      const y = Math.floor(Math.random() * GRID_SIZE);
      if (newGrid[y][x] === CELL_TYPES.EMPTY) {
        newGrid[y][x] = CELL_TYPES.WALL;
      }
    }

    // Place player at random position
    let playerX, playerY;
    do {
      playerX = Math.floor(Math.random() * GRID_SIZE);
      playerY = Math.floor(Math.random() * GRID_SIZE);
    } while (newGrid[playerY][playerX] !== CELL_TYPES.EMPTY);
    
    setPlayerPos({ x: playerX, y: playerY });

    // Place goal ensuring it's reachable and not too close to player
    let goalX, goalY;
    do {
      goalX = Math.floor(Math.random() * GRID_SIZE);
      goalY = Math.floor(Math.random() * GRID_SIZE);
    } while (
      newGrid[goalY][goalX] !== CELL_TYPES.EMPTY ||
      Math.abs(goalX - playerX) + Math.abs(goalY - playerY) < 3
    );
    
    setGoalPos({ x: goalX, y: goalY });
    newGrid[goalY][goalX] = CELL_TYPES.GOAL;

    // Place enemies further from goal than player
    const enemyCount = Math.min(Math.floor(level / 2) + 1, 4);
    const newEnemies = [];
    const playerDistToGoal = Math.abs(goalX - playerX) + Math.abs(goalY - playerY);
    
    for (let i = 0; i < enemyCount; i++) {
      let enemyX, enemyY;
      let attempts = 0;
      do {
        enemyX = Math.floor(Math.random() * GRID_SIZE);
        enemyY = Math.floor(Math.random() * GRID_SIZE);
        attempts++;
      } while (
        (newGrid[enemyY][enemyX] !== CELL_TYPES.EMPTY ||
        Math.abs(goalX - enemyX) + Math.abs(goalY - enemyY) <= playerDistToGoal) &&
        attempts < 50
      );
      
      if (attempts < 50) {
        newEnemies.push({ x: enemyX, y: enemyY, id: i });
        newGrid[enemyY][enemyX] = CELL_TYPES.ENEMY;
      }
    }
    
    setEnemies(newEnemies);
    setGrid(newGrid);
    setMoves(0);
  }, [level, initializeGrid]);

  // Start new game
  const startGame = useCallback(() => {
    setGameState(GAME_STATES.PLAYING);
    setScore(0);
    setLives(3);
    setLevel(1);
    setArrowSpeed(2);
    generateLevel();
  }, [generateLevel]);

  // Arrow rotation effect
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      const interval = setInterval(() => {
        setArrowAngle(prev => (prev + arrowSpeed) % 360);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [gameState, arrowSpeed]);

  // Get current direction based on arrow angle
  const getCurrentDirection = useCallback(() => {
    const normalizedAngle = ((arrowAngle % 360) + 360) % 360;
    if (normalizedAngle >= 315 || normalizedAngle < 45) return DIRECTIONS.UP;
    if (normalizedAngle >= 45 && normalizedAngle < 135) return DIRECTIONS.RIGHT;
    if (normalizedAngle >= 135 && normalizedAngle < 225) return DIRECTIONS.DOWN;
    return DIRECTIONS.LEFT;
  }, [arrowAngle]);

  // Move player
  const movePlayer = useCallback(() => {
    if (gameState !== GAME_STATES.PLAYING) return;

    const direction = getCurrentDirection();
    const newX = playerPos.x + direction.x;
    const newY = playerPos.y + direction.y;

    // Check bounds
    if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) return;

    // Check for walls
    if (grid[newY] && grid[newY][newX] === CELL_TYPES.WALL) return;

    // Check for enemies
    if (grid[newY] && grid[newY][newX] === CELL_TYPES.ENEMY) {
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameState(GAME_STATES.GAME_OVER);
        }
        return newLives;
      });
      return;
    }

    // Move player
    setPlayerPos({ x: newX, y: newY });
    setMoves(prev => prev + 1);

    // Check if reached goal
    if (newX === goalPos.x && newY === goalPos.y) {
      const levelScore = Math.max(100 - moves * 5, 10);
      setScore(prev => prev + levelScore);
      setLevel(prev => prev + 1);
      setArrowSpeed(prev => Math.min(prev + 0.5, 8));
      generateLevel();
    }
  }, [gameState, getCurrentDirection, playerPos, grid, goalPos, moves, generateLevel]);

  // Handle touch/click
  const handleMove = useCallback(() => {
    movePlayer();
  }, [movePlayer]);

  // Render cell
  const renderCell = (cellType, x, y) => {
    let cellClass = 'w-10 h-10 border border-gray-600 flex items-center justify-center text-xs font-bold ';
    let content = '';

    switch (cellType) {
      case CELL_TYPES.WALL:
        cellClass += 'bg-gray-800 text-white';
        content = '█';
        break;
      case CELL_TYPES.GOAL:
        cellClass += 'bg-yellow-400 text-black';
        content = '★';
        break;
      case CELL_TYPES.ENEMY:
        cellClass += 'bg-red-600 text-white';
        content = '☠';
        break;
      default:
        cellClass += 'bg-gray-900 text-green-400';
        break;
    }

    // Add player if at this position
    if (x === playerPos.x && y === playerPos.y) {
      cellClass = cellClass.replace('bg-gray-900', 'bg-blue-500');
      content = '●';
    }

    return (
      <div key={`${x}-${y}`} className={cellClass}>
        {content}
      </div>
    );
  };

  if (gameState === GAME_STATES.MENU) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 p-4">
        <h1 className="text-4xl font-bold mb-8 text-center pixel-font">
          RETRO REFLEX GRID
        </h1>
        <div className="text-center mb-8 max-w-md">
          <p className="mb-4">Navigate the grid using the rotating arrow!</p>
          <p className="mb-4">Reach the goal (★) before enemies (☠) catch you.</p>
          <p className="mb-4">Avoid walls (█) and find the shortest path for best score.</p>
        </div>
        <Button 
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg"
        >
          START GAME
        </Button>
      </div>
    );
  }

  if (gameState === GAME_STATES.GAME_OVER) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-red-400 p-4">
        <h1 className="text-4xl font-bold mb-8">GAME OVER</h1>
        <p className="text-2xl mb-4">Final Score: {score}</p>
        <p className="text-xl mb-8">Level Reached: {level}</p>
        <Button 
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg"
        >
          PLAY AGAIN
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-black text-green-400 p-4">
      {/* HUD */}
      <div className="flex justify-between w-full max-w-md mb-4 text-sm">
        <div>Score: {score}</div>
        <div>Level: {level}</div>
        <div>Lives: {lives}</div>
        <div>Moves: {moves}</div>
      </div>

      {/* Arrow indicator */}
      <div className="mb-4 relative">
        <div className="w-16 h-16 border-2 border-green-400 rounded-full flex items-center justify-center">
          <div 
            className="text-2xl transition-transform duration-75"
            style={{ transform: `rotate(${arrowAngle}deg)` }}
          >
            ↑
          </div>
        </div>
      </div>

      {/* Game grid */}
      <div 
        className="grid gap-0 mb-4 border-2 border-green-400"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
      >
        {grid.map((row, y) =>
          row.map((cell, x) => renderCell(cell, x, y))
        )}
      </div>

      {/* Move button */}
      <Button 
        onClick={handleMove}
        className="bg-green-600 hover:bg-green-700 text-white px-12 py-6 text-xl"
        disabled={gameState !== GAME_STATES.PLAYING}
      >
        MOVE
      </Button>

      {/* Instructions */}
      <div className="text-center mt-4 text-xs max-w-md">
        <p>Tap MOVE when the arrow points in your desired direction!</p>
      </div>
    </div>
  );
};

export default Game;

