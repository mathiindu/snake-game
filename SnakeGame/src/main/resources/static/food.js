export let food = { x: 200, y: 200, type: "normal" };
let specialFoodTimer = null;

export function placeFood(canvas, snake) {
    let valid = false;
    while (!valid) {
        food.x = Math.floor(Math.random() * (canvas.width / 20)) * 20;
        food.y = Math.floor(Math.random() * (canvas.height / 20)) * 20;
        valid = !snake.some(s => s.x === food.x && s.y === food.y);
    }

    let rand = Math.random();
    if (rand < 0.7) food.type = "normal";
    else if (rand < 0.85) {
        food.type = "bonus";
        if (specialFoodTimer) clearTimeout(specialFoodTimer);
        specialFoodTimer = setTimeout(() => placeFood(canvas, snake), 3000);
    } else food.type = "slow";
}

export function drawFood(ctx) {
    ctx.beginPath();
    if (food.type === "normal") ctx.fillStyle = "red";
    else if (food.type === "bonus") ctx.fillStyle = "yellow";
    else if (food.type === "slow") ctx.fillStyle = "blue";
    ctx.arc(food.x + 10, food.y + 10, 10, 0, Math.PI * 2);
    ctx.fill();
}
