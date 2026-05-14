const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const finalScoreEl = document.getElementById('final-score');
const gameOverOverlay = document.getElementById('game-over-overlay');

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

let snake, direction, nextDirection, food, score, highScore, gameLoop, isPaused, isGameOver;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  isPaused = false;
  isGameOver = false;
  gameOverOverlay.classList.add('hidden');
  document.getElementById('pause-btn').textContent = '暫停';
  scoreEl.textContent = '0';
  highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
  highScoreEl.textContent = highScore;
  spawnFood();
  draw();
}

function spawnFood() {
  const free = [];
  for (let x = 0; x < TILE_COUNT; x++) {
    for (let y = 0; y < TILE_COUNT; y++) {
      if (!snake.some(s => s.x === x && s.y === y)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return;
  food = free[Math.floor(Math.random() * free.length)];
}

function update() {
  if (isPaused || isGameOver) return;

  direction = { ...nextDirection };

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
    gameOver();
    return;
  }

  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#16213e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#1a2744';
  for (let x = 0; x < TILE_COUNT; x++) {
    for (let y = 0; y < TILE_COUNT; y++) {
      if ((x + y) % 2 === 0) {
        ctx.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
      }
    }
  }

  snake.forEach((s, i) => {
    const ratio = 1 - (i / snake.length) * 0.5;
    const g = Math.floor(200 * ratio);
    ctx.fillStyle = `rgb(50, ${g}, 80)`;
    ctx.shadowColor = i === 0 ? '#e94560' : 'transparent';
    ctx.shadowBlur = i === 0 ? 10 : 0;
    ctx.beginPath();
    ctx.roundRect(s.x * GRID_SIZE + 2, s.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4, 4);
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#e94560';
  ctx.shadowColor = '#e94560';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.arc(
    food.x * GRID_SIZE + GRID_SIZE / 2,
    food.y * GRID_SIZE + GRID_SIZE / 2,
    GRID_SIZE / 2 - 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.shadowBlur = 0;
}

function gameOver() {
  isGameOver = true;
  clearInterval(gameLoop);
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('snakeHighScore', highScore);
    highScoreEl.textContent = highScore;
  }
  finalScoreEl.textContent = score;
  gameOverOverlay.classList.remove('hidden');
}

function togglePause() {
  if (isGameOver) return;
  isPaused = !isPaused;
  document.getElementById('pause-btn').textContent = isPaused ? '繼續' : '暫停';
}

function restart() {
  clearInterval(gameLoop);
  init();
  gameLoop = setInterval(update, 150);
}

document.getElementById('restart-btn').addEventListener('click', restart);
document.getElementById('pause-btn').addEventListener('click', togglePause);
document.getElementById('play-again-btn').addEventListener('click', restart);

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':    if (direction.y !== 1) nextDirection = { x: 0, y: -1 }; break;
    case 'ArrowDown':  if (direction.y !== -1) nextDirection = { x: 0, y: 1 }; break;
    case 'ArrowLeft':  if (direction.x !== 1) nextDirection = { x: -1, y: 0 }; break;
    case 'ArrowRight': if (direction.x !== -1) nextDirection = { x: 1, y: 0 }; break;
    case ' ': e.preventDefault(); togglePause(); break;
  }
});

document.querySelectorAll('.dir-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const d = btn.dataset.dir;
    switch (d) {
      case 'up':    if (direction.y !== 1) nextDirection = { x: 0, y: -1 }; break;
      case 'down':  if (direction.y !== -1) nextDirection = { x: 0, y: 1 }; break;
      case 'left':  if (direction.x !== 1) nextDirection = { x: -1, y: 0 }; break;
      case 'right': if (direction.x !== -1) nextDirection = { x: 1, y: 0 }; break;
    }
  });
});


if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}

init();
gameLoop = setInterval(update, 150);
