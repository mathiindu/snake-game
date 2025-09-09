export let snake = [{ x: 160, y: 160 }];
export let dx = 20, dy = 0;
let nextDx = dx, nextDy = dy; // buffer to prevent multiple changes per frame

export function moveSnake() {
    // apply buffered direction
    dx = nextDx;
    dy = nextDy;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);
}

export function changeDirection(event) {
    // compute desired next direction
    if (event.key === "ArrowUp" && dy === 0) { nextDx = 0; nextDy = -20; }
    else if (event.key === "ArrowDown" && dy === 0) { nextDx = 0; nextDy = 20; }
    else if (event.key === "ArrowLeft" && dx === 0) { nextDx = -20; nextDy = 0; }
    else if (event.key === "ArrowRight" && dx === 0) { nextDx = 20; nextDy = 0; }
}

export function resetSnake() {
    snake.length = 0; // keep reference
    snake.push({ x: 160, y: 160 });
    dx = 20;
    dy = 0;
}

export function drawSnake(ctx) {
    snake.forEach((p, i) => {
        let green = 150 + i * 10;
        ctx.fillStyle = `rgb(0,${green},0)`;
        ctx.fillRect(p.x, p.y, 20, 20);
    });
}
