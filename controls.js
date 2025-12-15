const sizeSelect = document.getElementById('sizeSelect');
const cellInput = document.getElementById('cellInput');
const regenBtn = document.getElementById('regenBtn');
const solveBtn = document.getElementById('solveBtn');
const resetBtn = document.getElementById('resetBtn');

const movesEl = document.getElementById('moves');
const timeEl = document.getElementById('time');
const winModal = document.getElementById('winModal');
const winText = document.getElementById('winText');
const closeModal = document.getElementById('closeModal');

let moves = 0; // шаги
let timerInterval = null; // таймер
let startTime = null; // время старта

let targetPos = { x: 0, y: 0 }; 
let animating = false;

/**
 * Закрытие модального окна
 */
closeModal.addEventListener('click', () => {
    winModal.style.display = 'none';
});

/**
 * Обновление отображения таймера
 */
function updateTimer() {
    const diff = Date.now() - startTime;
    const s = Math.floor(diff / 1000);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    timeEl.textContent = mm + ':' + ss;
}

/**
 * Сброс позиции игрока и таймера
 */
function resetPlayer() {
    player = { x: 0, y: 0, fx: 0, fy: 0 };
    targetPos = { x: 0, y: 0 };
    moves = 0;
    movesEl.textContent = moves;

    startTime = Date.now();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 250);

    draw();
}

/**
 * Отображение модального окна победы
 */
function showWinModal() {
    winText.innerHTML = `<strong>Поздравляем! Лабиринт пройден!</strong><br>Ходы: ${moves}, Время: ${timeEl.textContent}`;
    winText.style.marginBottom = '12px';
    winModal.style.display = 'flex';
}

/**
 * Анимация движения игрока (имитация ease-in-out)
 */
function animatePlayer() {
    const speed = 0.35;
    const dx = targetPos.x - player.fx;
    const dy = targetPos.y - player.fy;

    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
        player.fx = targetPos.x;
        player.fy = targetPos.y;
        animating = false;
        draw();
        return;
    }

    player.fx += dx * speed;
    player.fy += dy * speed;

    draw();
    requestAnimationFrame(animatePlayer);
}

/**
 * Изменение позиции игрока на canvas
 * @param {number} dx - смещение по оси X: -1 (влево), 0 (без изменений), 1 (вправо)
 * @param {number} dy - смещение по оси Y: -1 (вверх), 0 (без изменений), 1 (вниз)
 */
function move(dx, dy) {
    if (animating) return; // нельзя двигаться, пока анимация
    const c = maze[idx(player.x, player.y)];

    let moved = false;

    if (dx === 1 && !c.walls.right) { player.x++; moved = true; }
    if (dx === -1 && !c.walls.left) { player.x--; moved = true; }
    if (dy === 1 && !c.walls.bottom) { player.y++; moved = true; }
    if (dy === -1 && !c.walls.top) { player.y--; moved = true; }

    if (moved) {
        moves++;
        movesEl.textContent = moves;

        targetPos.x = player.x;
        targetPos.y = player.y;
        animating = true;
        requestAnimationFrame(animatePlayer);

        if (player.x === goal.x && player.y === goal.y) {
            clearInterval(timerInterval);
            setTimeout(showWinModal, 250);
        }
    }
}

/**
 *  Поиск пути решения (Поиск в ширину, BFS)
 */ 
function findPath() {
    const startId = idx(0, 0);
    const goalId = idx(goal.x, goal.y);

    const q = [startId]; // очередь для bfs
    const prev = new Array(maze.length).fill(-1); // массив для восстановления пути
    const vis = new Array(maze.length).fill(false); // посещённые клетки
    vis[startId] = true;

    while (q.length) {
        const cur = q.shift();
        if (cur === goalId) break;
        const cell = maze[cur];

        const dirs = [
            [cell.i, cell.j - 1, !cell.walls.top],    // вверх
            [cell.i + 1, cell.j, !cell.walls.right],  // вправо
            [cell.i, cell.j + 1, !cell.walls.bottom], // вниз
            [cell.i - 1, cell.j, !cell.walls.left],   // влево
        ];

        for (const [ni, nj, can] of dirs) {
            if (!can) continue;
            const id = idx(ni, nj);
            if (id !== -1 && !vis[id]) {
                vis[id] = true;
                prev[id] = cur;
                q.push(id);
            }
        }
    }

    const path = [];
    let at = goalId;
    while (at !== -1) {
        path.push(maze[at]);
        at = prev[at];
    }
    return path.reverse();
}

// События кнопок и селектов
regenBtn.onclick = init;
sizeSelect.onchange = init;
cellInput.onchange = init;
resetBtn.onclick = () => { resetPlayer(); };
solveBtn.onclick = () => { 
    showSolution = !showSolution; 
    draw(); 
};

window.onkeydown = e => {
    if ("ArrowUp" == e.key) move(0, -1);
    if ("ArrowDown" == e.key) move(0, 1);
    if ("ArrowLeft" == e.key) move(-1, 0);
    if ("ArrowRight" == e.key) move(1, 0);
};

// Старт игры
init();
draw();
