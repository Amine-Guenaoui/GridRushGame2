import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button.jsx';
import SoundManager from './SoundManager.jsx';

const GRID_SIZE = 8;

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
  BEAM: 'beam',
  FIRE_BEAM: 'fire_beam'
};

// Directions
const DIRECTIONS = {
  UP: { x: 0, y: -1, angle: 0 },
  RIGHT: { x: 1, y: 0, angle: 90 },
  DOWN: { x: 0, y: 1, angle: 180 },
  LEFT: { x: -1, y: 0, angle: 270 }
};

const MobileOptimized = () => {
  const [gameState, setGameState] = useState(GAME_STATES.MENU);
  const [grid, setGrid] = useState([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [goalPos, setGoalPos] = useState({ x: 0, y: 0 });
  const [enemies, setEnemies] = useState([]);
  const [fireBeams, setFireBeams] = useState([]);
  const [traps, setTraps] = useState([]);
  const [arrowAngle, setArrowAngle] = useState(0);
  const [arrowSpeed, setArrowSpeed] = useState(2);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [moves, setMoves] = useState(0);
  const [optimalPath, setOptimalPath] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  const [isTouch, setIsTouch] = useState(false);
  
  const soundManagerRef = useRef(null);
  const gameTimerRef = useRef(null);
  const beamTimerRef = useRef(null);
  const enemyTimerRef = useRef(null);
  const gameAreaRef = useRef(null);

  // Detect touch device
  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  // Initialize empty grid
  const initializeGrid = useCallback(() => {
    const newGrid = Array(GRID_SIZE).fill(null).map(() => 
      Array(GRID_SIZE).fill(CELL_TYPES.EMPTY)
    );
    return newGrid;
  }, []);

  // Calculate Manhattan distance
  const manhattanDistance = (pos1, pos2) => {
    return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y);
  };

  // Simple pathfinding to calculate optimal path length
  const calculateOptimalPath = useCallback((start, goal, obstacles) => {
    const queue = [{ ...start, distance: 0 }];
    const visited = new Set();
    
    while (queue.length > 0) {
      const current = queue.shift();
      const key = `${current.x},${current.y}`;
      
      if (visited.has(key)) continue;
      visited.add(key);
      
      if (current.x === goal.x && current.y === goal.y) {
        return current.distance;
      }
      
      Object.values(DIRECTIONS).forEach(dir => {
        const newX = current.x + dir.x;
        const newY = current.y + dir.y;
        const newKey = `${newX},${newY}`;
        
        if (newX >= 0 && newX < GRID_SIZE && 
            newY >= 0 && newY < GRID_SIZE && 
            !visited.has(newKey) &&
            !obstacles.has(newKey)) {
          queue.push({ x: newX, y: newY, distance: current.distance + 1 });
        }
      });
    }
    
    return -1;
  }, []);

  // Generate random level
  const generateLevel = useCallback(() => {
    const newGrid = initializeGrid();
    const obstacles = new Set();
    
    // Place walls
    const wallCount = Math.min(level + 8, 25);
    for (let i = 0; i < wallCount; i++) {
      const x = Math.floor(Math.random() * GRID_SIZE);
      const y = Math.floor(Math.random() * GRID_SIZE);
      const key = `${x},${y}`;
      if (newGrid[y][x] === CELL_TYPES.EMPTY && !obstacles.has(key)) {
        newGrid[y][x] = CELL_TYPES.WALL;
        obstacles.add(key);
      }
    }

    // Place player
    let playerX, playerY;
    do {
      playerX = Math.floor(Math.random() * GRID_SIZE);
      playerY = Math.floor(Math.random() * GRID_SIZE);
    } while (newGrid[playerY][playerX] !== CELL_TYPES.EMPTY);
    
    setPlayerPos({ x: playerX, y: playerY });

    // Place goal
    let goalX, goalY;
    let attempts = 0;
    do {
      goalX = Math.floor(Math.random() * GRID_SIZE);
      goalY = Math.floor(Math.random() * GRID_SIZE);
      attempts++;
    } while (
      (newGrid[goalY][goalX] !== CELL_TYPES.EMPTY ||
      manhattanDistance({ x: goalX, y: goalY }, { x: playerX, y: playerY }) < 4) &&
      attempts < 100
    );
    
    setGoalPos({ x: goalX, y: goalY });
    newGrid[goalY][goalX] = CELL_TYPES.GOAL;

    // Calculate optimal path
    const optimalPathLength = calculateOptimalPath(
      { x: playerX, y: playerY }, 
      { x: goalX, y: goalY }, 
      obstacles
    );
    setOptimalPath(optimalPathLength);

    // Place enemies
    const enemyCount = Math.min(Math.floor(level / 2) + 1, 5);
    const newEnemies = [];
    const playerDistToGoal = manhattanDistance({ x: goalX, y: goalY }, { x: playerX, y: playerY });
    
    for (let i = 0; i < enemyCount; i++) {
      let enemyX, enemyY;
      attempts = 0;
      do {
        enemyX = Math.floor(Math.random() * GRID_SIZE);
        enemyY = Math.floor(Math.random() * GRID_SIZE);
        attempts++;
      } while (
        (newGrid[enemyY][enemyX] !== CELL_TYPES.EMPTY ||
        manhattanDistance({ x: goalX, y: goalY }, { x: enemyX, y: enemyY }) <= playerDistToGoal) &&
        attempts < 50
      );
      
      if (attempts < 50) {
        newEnemies.push({ x: enemyX, y: enemyY, id: i });
        newGrid[enemyY][enemyX] = CELL_TYPES.ENEMY;
      }
    }
    
    setEnemies(newEnemies);

    // Place traps (level 3+)
    const newTraps = [];
    if (level >= 3) {
      const trapCount = Math.min(Math.floor(level / 3) + 1, 4);
      for (let i = 0; i < trapCount; i++) {
        let trapX, trapY;
        attempts = 0;
        do {
          trapX = Math.floor(Math.random() * GRID_SIZE);
          trapY = Math.floor(Math.random() * GRID_SIZE);
          attempts++;
        } while (
          (newGrid[trapY][trapX] !== CELL_TYPES.EMPTY) &&
          attempts < 30
        );
        
        if (attempts < 30) {
          newTraps.push({ 
            x: trapX, 
            y: trapY, 
            id: i, 
            active: false,
            timer: Math.random() * 3000 + 2000
          });
          newGrid[trapY][trapX] = CELL_TYPES.TRAP;
        }
      }
    }
    setTraps(newTraps);

    // Initialize fire beams (level 2+)
    const newFireBeams = [];
    if (level >= 2) {
      const beamCount = Math.min(Math.floor(level / 2), 3);
      for (let i = 0; i < beamCount; i++) {
        const isHorizontal = Math.random() > 0.5;
        const beamLine = Math.floor(Math.random() * GRID_SIZE);
        newFireBeams.push({
          id: i,
          isHorizontal,
          line: beamLine,
          active: false,
          duration: 1000 + level * 200,
          interval: 3000 - level * 100
        });
      }
    }
    setFireBeams(newFireBeams);

    setGrid(newGrid);
    setMoves(0);
    setGameTime(0);
  }, [level, initializeGrid, calculateOptimalPath, manhattanDistance]);

  // Start new game
  const startGame = useCallback(() => {
    setGameState(GAME_STATES.PLAYING);
    setScore(0);
    setLives(3);
    setLevel(1);
    setArrowSpeed(2);
    generateLevel();
    if (soundManagerRef.current) {
      soundManagerRef.current.playMenuSound();
    }
  }, [generateLevel]);

  // Game timer effect
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      gameTimerRef.current = setInterval(() => {
        setGameTime(prev => prev + 1);
      }, 1000);
    } else {
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
      }
    }
    
    return () => {
      if (gameTimerRef.current) {
        clearInterval(gameTimerRef.current);
      }
    };
  }, [gameState]);

  // Arrow rotation effect
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING) {
      const interval = setInterval(() => {
        setArrowAngle(prev => (prev + arrowSpeed) % 360);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [gameState, arrowSpeed]);

  // Fire beam effect
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING && fireBeams.length > 0) {
      beamTimerRef.current = setInterval(() => {
        setFireBeams(prev => prev.map(beam => {
          if (!beam.active && Math.random() < 0.3) {
            if (soundManagerRef.current) {
              soundManagerRef.current.playTrapSound();
            }
            return { ...beam, active: true };
          } else if (beam.active) {
            return { ...beam, active: false };
          }
          return beam;
        }));
      }, 1500);
      
      return () => {
        if (beamTimerRef.current) {
          clearInterval(beamTimerRef.current);
        }
      };
    }
  }, [gameState, fireBeams.length]);

  // Enemy movement effect
  useEffect(() => {
    if (gameState === GAME_STATES.PLAYING && enemies.length > 0) {
      enemyTimerRef.current = setInterval(() => {
        setEnemies(prev => prev.map(enemy => {
          const dx = playerPos.x - enemy.x;
          const dy = playerPos.y - enemy.y;
          
          let newX = enemy.x;
          let newY = enemy.y;
          
          if (Math.abs(dx) > Math.abs(dy)) {
            newX += dx > 0 ? 1 : -1;
          } else {
            newY += dy > 0 ? 1 : -1;
          }
          
          if (newX >= 0 && newX < GRID_SIZE && 
              newY >= 0 && newY < GRID_SIZE &&
              grid[newY] && grid[newY][newX] !== CELL_TYPES.WALL) {
            return { ...enemy, x: newX, y: newY };
          }
          
          return enemy;
        }));
      }, 2000 - level * 100);
      
      return () => {
        if (enemyTimerRef.current) {
          clearInterval(enemyTimerRef.current);
        }
      };
    }
  }, [gameState, enemies.length, playerPos, grid, level]);

  // Get current direction based on arrow angle
  const getCurrentDirection = useCallback(() => {
    const normalizedAngle = ((arrowAngle % 360) + 360) % 360;
    if (normalizedAngle >= 315 || normalizedAngle < 45) return DIRECTIONS.UP;
    if (normalizedAngle >= 45 && normalizedAngle < 135) return DIRECTIONS.RIGHT;
    if (normalizedAngle >= 135 && normalizedAngle < 225) return DIRECTIONS.DOWN;
    return DIRECTIONS.LEFT;
  }, [arrowAngle]);

  // Check for hazards at position
  const checkHazards = useCallback((x, y) => {
    for (const beam of fireBeams) {
      if (beam.active) {
        if ((beam.isHorizontal && beam.line === y) || 
            (!beam.isHorizontal && beam.line === x)) {
          return 'beam';
        }
      }
    }
    
    for (const trap of traps) {
      if (trap.active && trap.x === x && trap.y === y) {
        return 'trap';
      }
    }
    
    return null;
  }, [fireBeams, traps]);

  // Move player
  const movePlayer = useCallback(() => {
    if (gameState !== GAME_STATES.PLAYING) return;

    const direction = getCurrentDirection();
    const newX = playerPos.x + direction.x;
    const newY = playerPos.y + direction.y;

    if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) return;

    if (grid[newY] && grid[newY][newX] === CELL_TYPES.WALL) return;

    const hitEnemy = enemies.some(enemy => enemy.x === newX && enemy.y === newY);
    if (hitEnemy) {
      if (soundManagerRef.current) {
        soundManagerRef.current.playHitSound();
      }
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameState(GAME_STATES.GAME_OVER);
          if (soundManagerRef.current) {
            soundManagerRef.current.playGameOverSound();
          }
        }
        return newLives;
      });
      return;
    }

    const hazard = checkHazards(newX, newY);
    if (hazard) {
      if (soundManagerRef.current) {
        soundManagerRef.current.playHitSound();
      }
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameState(GAME_STATES.GAME_OVER);
          if (soundManagerRef.current) {
            soundManagerRef.current.playGameOverSound();
          }
        }
        return newLives;
      });
      return;
    }

    setPlayerPos({ x: newX, y: newY });
    setMoves(prev => prev + 1);
    
    if (soundManagerRef.current) {
      soundManagerRef.current.playMoveSound();
    }

    if (newX === goalPos.x && newY === goalPos.y) {
      const efficiency = optimalPath > 0 ? Math.max(0, (optimalPath / moves)) : 1;
      const timeBonus = Math.max(0, 60 - gameTime);
      const levelScore = Math.floor((100 * efficiency + timeBonus) * level);
      
      setScore(prev => prev + levelScore);
      setLevel(prev => prev + 1);
      setArrowSpeed(prev => Math.min(prev + 0.5, 10));
      
      if (soundManagerRef.current) {
        soundManagerRef.current.playGoalSound();
        setTimeout(() => {
          if (soundManagerRef.current) {
            soundManagerRef.current.playLevelUpSound();
          }
        }, 500);
      }
      
      generateLevel();
    }
  }, [gameState, getCurrentDirection, playerPos, grid, goalPos, moves, enemies, checkHazards, optimalPath, gameTime, level, generateLevel]);

  // Handle touch/click
  const handleMove = useCallback((e) => {
    e.preventDefault();
    movePlayer();
  }, [movePlayer]);

  // Touch event handlers for better mobile experience
  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
  }, []);

  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    movePlayer();
  }, [movePlayer]);

  // Render cell with mobile-optimized sizing
  const renderCell = (cellType, x, y) => {
    const cellSize = isTouch ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
    let cellClass = `${cellSize} border border-gray-600 flex items-center justify-center font-bold transition-all duration-200 `;
    let content = '';
    let bgColor = 'bg-gray-900';

    const activeBeam = fireBeams.find(beam => 
      beam.active && ((beam.isHorizontal && beam.line === y) || 
                      (!beam.isHorizontal && beam.line === x))
    );
    
    if (activeBeam) {
      bgColor = 'bg-red-500 animate-pulse';
    }

    switch (cellType) {
      case CELL_TYPES.WALL:
        cellClass += 'bg-gray-800 text-white';
        content = '█';
        break;
      case CELL_TYPES.GOAL:
        cellClass += 'bg-yellow-400 text-black animate-pulse';
        content = '★';
        break;
      case CELL_TYPES.ENEMY:
        cellClass += 'bg-red-600 text-white animate-bounce';
        content = '☠';
        break;
      case CELL_TYPES.TRAP:
        const activeTrap = traps.find(trap => trap.x === x && trap.y === y);
        if (activeTrap && activeTrap.active) {
          cellClass += 'bg-orange-500 text-white animate-pulse';
          content = '⚠';
        } else {
          cellClass += `${bgColor} text-orange-400`;
          content = '◊';
        }
        break;
      default:
        cellClass += `${bgColor} text-green-400`;
        break;
    }

    if (x === playerPos.x && y === playerPos.y) {
      cellClass = cellClass.replace(/bg-\w+-\d+/, 'bg-blue-500');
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
        <SoundManager onSoundReady={(soundManager) => { soundManagerRef.current = soundManager; }} />
        <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center pixel-font retro-glow">
          RETRO REFLEX GRID
        </h1>
        <div className="text-center mb-6 max-w-sm space-y-2 text-sm">
          <p className="mb-3">Navigate using the rotating arrow!</p>
          <p className="mb-3">Reach the goal (★) before enemies (☠) catch you.</p>
          <p className="mb-3">Avoid walls (█), traps (◊), and fire beams!</p>
          <p className="mb-3 text-yellow-400">Find the shortest path for best score!</p>
        </div>
        <Button 
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 text-lg retro-button"
        >
          START GAME
        </Button>
      </div>
    );
  }

  if (gameState === GAME_STATES.GAME_OVER) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-red-400 p-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-6 retro-glow">GAME OVER</h1>
        <div className="text-center mb-6 space-y-2">
          <p className="text-xl mb-3">Final Score: <span className="text-yellow-400">{score}</span></p>
          <p className="text-lg mb-3">Level Reached: <span className="text-green-400">{level}</span></p>
          <p className="text-base">Time: <span className="text-blue-400">{Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}</span></p>
        </div>
        <Button 
          onClick={startGame}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 text-lg retro-button"
        >
          PLAY AGAIN
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-black text-green-400 p-2" ref={gameAreaRef}>
      {/* Compact HUD for mobile */}
      <div className="flex justify-between w-full max-w-sm mb-2 text-xs game-hud">
        <div>Score: <span className="text-yellow-400">{score}</span></div>
        <div>Lv: <span className="text-green-400">{level}</span></div>
        <div>Lives: <span className="text-red-400">{'❤'.repeat(lives)}</span></div>
        <div>Time: <span className="text-blue-400">{Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}</span></div>
      </div>

      <div className="flex justify-between w-full max-w-sm mb-3 text-xs">
        <div>Moves: {moves}</div>
        <div>Optimal: {optimalPath}</div>
        <div>Efficiency: {optimalPath > 0 ? Math.round((optimalPath / Math.max(moves, 1)) * 100) : 100}%</div>
      </div>

      {/* Compact arrow indicator */}
      <div className="mb-3 relative">
        <div className="w-12 h-12 border-2 border-green-400 rounded-full flex items-center justify-center retro-glow">
          <div 
            className="text-lg transition-transform duration-75"
            style={{ transform: `rotate(${arrowAngle}deg)` }}
          >
            ↑
          </div>
        </div>
        <div className="text-xs text-center mt-1">Speed: {arrowSpeed.toFixed(1)}</div>
      </div>

      {/* Mobile-optimized game grid */}
      <div 
        className="grid gap-0 mb-3 game-grid"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          maxWidth: isTouch ? '256px' : '320px'
        }}
      >
        {grid.map((row, y) =>
          row.map((cell, x) => renderCell(cell, x, y))
        )}
      </div>

      {/* Touch-optimized move button */}
      <Button 
        onClick={handleMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="bg-green-600 hover:bg-green-700 active:bg-green-800 text-white px-8 py-4 text-lg retro-button touch-manipulation"
        disabled={gameState !== GAME_STATES.PLAYING}
        style={{ 
          minHeight: isTouch ? '60px' : '48px',
          fontSize: isTouch ? '18px' : '16px'
        }}
      >
        MOVE
      </Button>

      {/* Compact instructions */}
      <div className="text-center mt-3 text-xs max-w-sm space-y-1">
        <p>Tap MOVE when arrow points your way!</p>
        <p className="text-yellow-400">Red = Fire beams!</p>
        <p className="text-orange-400">◊ = Traps!</p>
      </div>
    </div>
  );
};

export default MobileOptimized;

