// main.js
import { snake, moveSnake, resetSnake, drawSnake } from './snake.js';
import { food, placeFood, drawFood } from './food.js';
import { setupControls } from './controls.js';

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let score = 0;
let gameInterval = null;
let normalSpeed = 200;
let speed = normalSpeed;

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const restartBtn = document.getElementById("restartBtn");

setupControls();

playBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
resumeBtn.addEventListener("click", resumeGame);
restartBtn.addEventListener("click", resetGame);
document.getElementById("resetBtn").addEventListener("click", () => {
    fetch("/api/score/reset", { method: "DELETE" })
        .then(res => res.text())
        .then(msg => {
            alert(msg);
            loadLeaderboard();
        });
});

function gameLoop() {
    moveSnake();
    const head = snake[0];

    // collision
    if (head.x < 0 || head.y < 0 || head.x >= canvas.width || head.y >= canvas.height ||
        snake.slice(1).some(s => s.x === head.x && s.y === head.y)) {
        endGame();
        return;
    }

    // food
    if (head.x === food.x && head.y === food.y) {
        if (food.type === "normal") score++;
        else if (food.type === "bonus") score += 2;
        else if (food.type === "slow") {
            score++;
            clearInterval(gameInterval);
            speed = normalSpeed + 100;
            gameInterval = setInterval(gameLoop, speed);
            setTimeout(() => {
                clearInterval(gameInterval);
                speed = normalSpeed;
                gameInterval = setInterval(gameLoop, speed);
            }, 5000);
        }
        document.getElementById("score").innerText = "Score: " + score;
        placeFood(canvas, snake);
    } else {
        snake.pop();
    }

    draw();
}

function draw() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawSnake(ctx);
    drawFood(ctx);
}

function startGame() {
    playBtn.disabled = true;
    pauseBtn.disabled = false;
    restartBtn.style.display = "none";

    resetSnake();
    score = 0;
    document.getElementById("score").innerText = "Score: 0";

    placeFood(canvas, snake); // place food here
    draw(); // draw initial frame

    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
}


function pauseGame() {
    clearInterval(gameInterval);
    gameInterval = null;
    pauseBtn.disabled = true;
    resumeBtn.disabled = false;
}

function resumeGame() {
    if (!gameInterval) {
        gameInterval = setInterval(gameLoop, speed);
        resumeBtn.disabled = true;
        pauseBtn.disabled = false;
    }
}

function endGame() {
    clearInterval(gameInterval);
    gameInterval = null;
    alert("Game Over! Final Score: " + score);

    // only restart button active
    restartBtn.style.display = "inline-block";
    playBtn.disabled = true;
    pauseBtn.disabled = true;
    resumeBtn.disabled = true;

    // Read player name from input only
    const nameInput = document.getElementById("playerName");
    const playerName = nameInput.value.trim() || "Player";

    sendScore(playerName, score);
    loadLeaderboard();
}


function resetGame() {
    clearInterval(gameInterval);
    gameInterval = null;

    resetSnake();
    score = 0;
    document.getElementById("score").innerText = "Score: 0";
    placeFood(canvas, snake);

    restartBtn.style.display = "none";
    playBtn.disabled = true;  // start automatically
    pauseBtn.disabled = false;
    resumeBtn.disabled = true;

    gameInterval = setInterval(gameLoop, speed);
}

function sendScore(playerName, points) {
    fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName, points })
    });
}

function loadLeaderboard() {
    fetch("/api/leaderboard")
        .then(res => res.json())
        .then(data => {
            const list = document.getElementById("leaderboard");
            list.innerHTML = "";
            data.forEach(s => {
                const li = document.createElement("li");
                li.textContent = `${s.playerName} - ${s.points}`;
                list.appendChild(li);
            });
        });
}

loadLeaderboard();
