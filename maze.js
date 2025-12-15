const canvas = document.getElementById('mazeCanvas'); // <canvas id="mazeCanvas"> </canvas>
const ctx = canvas.getContext('2d'); // 2d-контекст

let cols, rows, cellSize; // колонок, строк, размер ячейки
let maze = []; // лабиринт
let player, goal; //  игрок и цель
let showSolution = false; // флаг для отображения пути от входа в лабиринт к выходу
let solutionPath = []; // Сам путь к выходу из лабиринта

// Клетка лабиринта
class Cell {
    constructor(i, j) { 
        this.i = i; // номер столбца (координата по X)
        this.j = j; // номер строки (координата по Y)
        this.walls = { top: true, right: true, bottom: true, left: true }; // стены клетки
        this.visited = false; // использовано ли для генерации
    }
}

// Перевод координат (i, j) в индекс массива
function idx(i, j) {
    if (i < 0 || j < 0 || i >= cols || j >= rows) return -1;
    return j * cols + i;
}

/**
 * Получение соседних непосещённых клеток
 * @param {Cell} c - ячейка, соседей которой мы ищем
 * @returns {Cell[]} - массив соседних клеток, которые ещё не были посещены
 */
function neighbours(c) {
    const list = [];
    const { i, j } = c;
    const dirs = [
        [0, -1], // вверх
        [1, 0],  // вправо
        [0, 1],  // вниз
        [-1, 0], // влево
    ];

    for (const [di, dj] of dirs) {
        const ni = i + di;
        const nj = j + dj;
        const id = idx(ni, nj);
        if (id !== -1 && !maze[id].visited) list.push(maze[id]);
    }
    return list;
}

/**
 * Удаление стен между двумя смежными ячейками
 * @param {Cell} a - одна ячейка
 * @param {Cell} b - другая ячейка
 */
function removeWalls(a, b) {
    const dx = b.i - a.i;
    const dy = b.j - a.j;

    if (dx === 1) { a.walls.right = false; b.walls.left = false; }
    if (dx === -1) { a.walls.left = false; b.walls.right = false; }
    if (dy === 1) { a.walls.bottom = false; b.walls.top = false; }
    if (dy === -1) { a.walls.top = false; b.walls.bottom = false; }
}

/**
 * Генерация лабиринта рекурсивным методом с использованием стека
 */
function generate() {
    maze = [];
    for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++)
        maze.push(new Cell(i, j));

    const start = maze[0];
    start.visited = true;

    const stack = [start];

    while (stack.length) {
        const current = stack[stack.length - 1];
        const ns = neighbours(current);

        if (ns.length) {
            const next = ns[Math.floor(Math.random() * ns.length)];
            next.visited = true;
            removeWalls(current, next);
            stack.push(next);
        } else {
            stack.pop();
        }
    }

    // Сбрасываем флаг visited для решения пути
    maze.forEach(c => (c.visited = false));
}

/**
 * Подгонка размера canvas под размер лабиринта
 */
function fitCanvas() {
    const pad = 4; // padding: 4px
    const w = cols * cellSize + pad * 2; 
    const h = rows * cellSize + pad * 2;
    canvas.width = w;
    canvas.height = h;
}

/**
 * Функция отрисовки лабиринта, игрока, цели и решения
 */
function draw() {
    const pad = 4; // padding: 4px
    ctx.clearRect(0, 0, canvas.width, canvas.height); // чистим canvas

    ctx.strokeStyle = "#9fb6c7";
    ctx.lineWidth = Math.max(2, Math.floor(cellSize / 10));

    // Стены лабиринта
    for (const cell of maze) {
        const x = pad + cell.i * cellSize;
        const y = pad + cell.j * cellSize;

        const w = cellSize;

        if (cell.walls.top) { 
            ctx.beginPath(); 
            ctx.moveTo(x, y);     // откуда
            ctx.lineTo(x + w, y); // куда
            ctx.stroke(); 
        }
        if (cell.walls.right) { 
            ctx.beginPath(); 
            ctx.moveTo(x + w, y);     // откуда
            ctx.lineTo(x + w, y + w); // куда
            ctx.stroke(); 
        }
        if (cell.walls.bottom) { 
            ctx.beginPath(); 
            ctx.moveTo(x + w, y + w); // откуда
            ctx.lineTo(x, y + w);     // куда
            ctx.stroke(); 
        }
        if (cell.walls.left) { 
            ctx.beginPath(); 
            ctx.moveTo(x, y + w); // откуда
            ctx.lineTo(x, y);     // куда
            ctx.stroke(); 
        }
    }

    // Путь к выходу из лабиринта
    if (showSolution && solutionPath.length) {
        ctx.strokeStyle = "#FF7F50";
        ctx.lineWidth = Math.max(3, 4);

        ctx.beginPath();
        solutionPath.forEach((c, k) => {
            const x = pad + c.i * cellSize + cellSize / 2;
            const y = pad + c.j * cellSize + cellSize / 2;
            if (k === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }

    // Цель
    const gx = pad + goal.x * cellSize + cellSize / 2;
    const gy = pad + goal.y * cellSize + cellSize / 2;
    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.arc(gx, gy, cellSize * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Игрок 
    const px = pad + player.fx * cellSize + cellSize / 2;
    const py = pad + player.fy * cellSize + cellSize / 2;
    ctx.fillStyle = "#4cc9f0";
    ctx.beginPath();
    ctx.arc(px, py, cellSize * 0.28, 0, Math.PI * 2);
    ctx.fill();
}

/**
 * Инициализация игры: размеры, генерация, игрок, путь и отрисовка
 */
function init() {
    cols = parseInt(sizeSelect.value);
    rows = cols;
    cellSize = parseInt(cellInput.value);

    goal = { x: cols - 1, y: rows - 1 };
    player = { x: 0, y: 0, fx: 0, fy: 0 };

    generate();
    fitCanvas();
    solutionPath = findPath();

    resetPlayer();

    draw();
}
