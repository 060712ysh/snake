// 遊戲常數
const GRID_SIZE = 30;

// 遊戲全局變數
let snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 }
];

let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let speed = 200;
let isRunning = false;
let gameInterval = null;

// DOM 元素
const gameBoard = document.getElementById('gameBoard');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const scoreDisplay = document.getElementById('score');

// 工具函數：隨機生成食物座標
function randomFood() {
    return {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
    };
}

// 工具函數：邊界傳送處理
function wrapPosition(pos) {
    return {
        x: (pos.x + GRID_SIZE) % GRID_SIZE,
        y: (pos.y + GRID_SIZE) % GRID_SIZE
    };
}

// 工具函數：檢測碰撞（自身碰撞）
function isCollision(head) {
    // 檢查蛇頭是否與身體碰撞（除了最後一節，因為還沒有移除）
    for (let i = 0; i < snake.length - 1; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

// 初始化棋盤（創建 30x30 個格子）
function initBoard() {
    gameBoard.innerHTML = '';
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.id = `cell-${Math.floor(i / GRID_SIZE)}-${i % GRID_SIZE}`;
        gameBoard.appendChild(cell);
    }
}

// 獲取棋盤格子 DOM
function getCell(x, y) {
    return document.getElementById(`cell-${y}-${x}`);
}

// 清除所有蛇和食物樣式
function clearBoard() {
    const cells = gameBoard.querySelectorAll('.cell');
    cells.forEach(cell => {
        cell.classList.remove('snake', 'food');
    });
}

// 繪製蛇身
function drawSnake() {
    snake.forEach(segment => {
        const cell = getCell(segment.x, segment.y);
        if (cell) {
            cell.classList.add('snake');
        }
    });
}

// 繪製食物
function drawFood() {
    const cell = getCell(food.x, food.y);
    if (cell) {
        cell.classList.add('food');
    }
}

// 遊戲畫面繪製
function draw() {
    clearBoard();
    drawFood();
    drawSnake();
}

// 移動蛇
function moveSnake() {
    // 更新方向
    direction = nextDirection;

    // 計算新蛇頭位置
    const head = snake[0];
    const newHead = {
        x: head.x + direction.x,
        y: head.y + direction.y
    };

    // 應用邊界傳送
    const wrappedHead = wrapPosition(newHead);

    return wrappedHead;
}

// 食物邏輯
function handleFood(head) {
    if (head.x === food.x && head.y === food.y) {
        // 吃到食物
        score++;
        scoreDisplay.textContent = `Score: ${score}`;

        // 加快速度（減少間隔時間）
        speed = Math.max(10, speed - 2);

        // 重新啟動遊戲循環以應用新速度
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, speed);

        // 生成新食物
        food = randomFood();

        return true; // 吃到食物
    }
    return false; // 沒有吃到食物
}

// 遊戲邏輯更新
function update() {
    const newHead = moveSnake();

    // 檢測自身碰撞
    if (isCollision(newHead)) {
        endGame();
        return;
    }

    // 在蛇頭添加新節點
    snake.unshift(newHead);

    // 檢測食物邏輯
    if (handleFood(newHead)) {
        // 吃到食物，蛇身變長（不移除尾部）
    } else {
        // 沒吃到食物，移除尾部
        snake.pop();
    }
}

// 主遊戲循環
function gameLoop() {
    if (!isRunning) return;

    update();
    draw();
}

// 遊戲結束
function endGame() {
    isRunning = false;
    clearInterval(gameInterval);
    gameInterval = null;
    alert(`Game Over! Final Score: ${score}`);
}

// 開始新遊戲
function startGame() {
    // 重置遊戲狀態
    snake = [
        { x: 2, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 0 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    food = randomFood();
    score = 0;
    speed = 200;
    isRunning = true;

    scoreDisplay.textContent = `Score: ${score}`;

    // 停止之前的遊戲循環
    clearInterval(gameInterval);

    // 啟動新遊戲循環
    gameInterval = setInterval(gameLoop, speed);

    // 繪製初始狀態
    draw();
}

// 暫停/繼續遊戲
function togglePause() {
    if (!isRunning) return;

    if (gameInterval) {
        // 暫停
        clearInterval(gameInterval);
        gameInterval = null;
        pauseBtn.textContent = 'Resume';
    } else {
        // 繼續
        gameInterval = setInterval(gameLoop, speed);
        pauseBtn.textContent = 'Pause';
    }
}

// 鍵盤輸入處理
function handleKey(e) {
    if (!isRunning) return;

    switch (e.key) {
        case 'ArrowUp':
            e.preventDefault();
            // 防止反向碰撞
            if (direction.y === 0) {
                nextDirection = { x: 0, y: -1 };
            }
            break;
        case 'ArrowDown':
            e.preventDefault();
            if (direction.y === 0) {
                nextDirection = { x: 0, y: 1 };
            }
            break;
        case 'ArrowLeft':
            e.preventDefault();
            if (direction.x === 0) {
                nextDirection = { x: -1, y: 0 };
            }
            break;
        case 'ArrowRight':
            e.preventDefault();
            if (direction.x === 0) {
                nextDirection = { x: 1, y: 0 };
            }
            break;
    }
}

// 事件監聽設置
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
document.addEventListener('keydown', handleKey);

// 初始化
initBoard();
draw();
