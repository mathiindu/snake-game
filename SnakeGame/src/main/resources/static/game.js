window.onload = function() {
    // Canvas setup
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    // Buttons
    const playBtn = document.getElementById("playBtn");
    const pauseBtn = document.getElementById("pauseBtn");
    const resumeBtn = document.getElementById("resumeBtn");
    const restartBtn = document.getElementById("restartBtn");

    // Game variables
    let snake = [{x: 160, y: 160}];
    let dx = 20, dy = 0;
    let food = {
	    x: 200,
	    y: 200,
	    type: "normal" // normal, bonus, slow
	};
    let score = 0;
    let gameInterval = null;
    let isPaused = false;
    let normalSpeed = 200; // default speed
	let speed = normalSpeed;
    let specialFoodTimer = null;
    let arrowHeld = false;    

    document.addEventListener("keydown", changeDirection);    
    
    let playerName = localStorage.getItem("playerName");
	if (!playerName) {
	    playerName = prompt("Enter your name:", "Player");
	    if (!playerName) playerName = "Player";
	    localStorage.setItem("playerName", playerName);
	}    

    // Start / Play button
    playBtn.addEventListener("click", () => {
        if (!gameInterval) {
            gameInterval = setInterval(gameLoop, 200);
            playBtn.disabled = true;
            pauseBtn.disabled = false;
        }
    });

    // Pause button
    pauseBtn.addEventListener("click", () => {
        clearInterval(gameInterval);
        gameInterval = null;
        isPaused = true;
        pauseBtn.disabled = true;
        resumeBtn.disabled = false;
    });

    // Resume button
    resumeBtn.addEventListener("click", () => {
        if (!gameInterval && isPaused) {
            gameInterval = setInterval(gameLoop, 200);
            isPaused = false;
            resumeBtn.disabled = true;
            pauseBtn.disabled = false;
        }
    });

    // Restart button
    restartBtn.addEventListener("click", resetGame);

    loadLeaderboard();
    
    const resetBtn = document.getElementById("resetBtn");

	resetBtn.addEventListener("click", () => {
	    fetch("/api/score/reset", { method: "DELETE" }) 
	        .then(res => res.text())
	        .then(msg => {
	            alert(msg);        // optional: show confirmation
	            loadLeaderboard(); // reload leaderboard
	        })
	        .catch(err => console.error(err));
	});    

    function gameLoop() {
	    moveSnake();
	
	    if (checkCollision()) {
	        clearInterval(gameInterval);
	        gameInterval = null;
	        alert("Game Over! Final Score: " + score);
	        sendScore(score);
	        loadLeaderboard();
	
	        restartBtn.style.display = "inline-block"; // show restart
	        playBtn.disabled = true;
	        pauseBtn.disabled = true;
	        resumeBtn.disabled = true;
	        return;
	    }
	
	    draw();
	}


    function moveSnake() {
	    let head = { x: snake[0].x + dx, y: snake[0].y + dy };
	    head.x = Math.round(head.x / 20) * 20;
	    head.y = Math.round(head.y / 20) * 20;
	
	    snake.unshift(head);
	
	    if (head.x === food.x && head.y === food.y) {
	        // Handle different food types
	        if (food.type === "normal") {
	            score++;
	        } else if (food.type === "bonus") {
			    score += 2;
			
			    // Stop the disappear timer since food was eaten
			    if (specialFoodTimer) clearTimeout(specialFoodTimer);
			} else if (food.type === "slow") {
	            score++;
			    // Temporarily slow snake
			    clearInterval(gameInterval);
			    speed = normalSpeed + 100; // slower than normal
			    gameInterval = setInterval(gameLoop, speed);
			
			    // Reset to normal after 5 seconds
			    setTimeout(() => {
			        clearInterval(gameInterval);
			        speed = normalSpeed;
			        gameInterval = setInterval(gameLoop, speed);
			    }, 5000);
	        }
	
	        document.getElementById("score").innerText = "Score: " + score;
	        placeFood();
	    } else {
	        snake.pop();
	    }
	}

	function resetGame() {
	    // Reset snake
	    snake = [{ x: 160, y: 160 }];
	    dx = 20;
	    dy = 0;
	
	    // Reset food and score
	    score = 0;
	    document.getElementById("score").innerText = "Score: " + score;
	    placeFood();
	
	    // Reset speed
	    speed = normalSpeed;
	    clearInterval(gameInterval);
	    gameInterval = setInterval(gameLoop, speed);
	
	    // Hide restart button, enable play
	    restartBtn.style.display = "none";
	    playBtn.disabled = false;
	    pauseBtn.disabled = true;
	    resumeBtn.disabled = true;
	
	    loadLeaderboard(); // optional: reload leaderboard
	}

    function changeDirection(event) {
        if (event.key === "ArrowUp" && dy === 0) { dx = 0; dy = -20; }
        else if (event.key === "ArrowDown" && dy === 0) { dx = 0; dy = 20; }
        else if (event.key === "ArrowLeft" && dx === 0) { dx = -20; dy = 0; }
        else if (event.key === "ArrowRight" && dx === 0) { dx = 20; dy = 0; }
    }

	function placeFood() {
	    food.x = Math.floor(Math.random() * 20) * 20;
	    food.y = Math.floor(Math.random() * 20) * 20;
	
	    // Assign a random type
	    let rand = Math.random();
	    if (rand < 0.7) {
	        food.type = "normal"; // 70% normal
	    } else if (rand < 0.85) {
	        food.type = "bonus";  // 15% bonus
	        // Clear previous timer if exists
	        if (specialFoodTimer) clearTimeout(specialFoodTimer);
	        // Make yellow food disappear in 3 seconds
	        specialFoodTimer = setTimeout(() => {
	            placeFood(); // replace food with new
	        }, 3000);
	    } else {
	        food.type = "slow";   // 15% slow
	    }
	}


    function checkCollision() {
        let head = snake[0];
        return (
            head.x < 0 || head.y < 0 ||
            head.x >= canvas.width || head.y >= canvas.height ||
            snake.slice(1).some(p => p.x === head.x && p.y === head.y)
        );
    }

    function draw() {
	    // Clear canvas
	    ctx.fillStyle = "black";
	    ctx.fillRect(0, 0, canvas.width, canvas.height);
	
	    // Draw snake
	    snake.forEach((p, i) => {
		    let greenValue = 150 + i * 10; 
		    ctx.fillStyle = `rgb(0, ${greenValue}, 0)`;
		    drawSnakePart(ctx, p.x, p.y, 20);
		});

	
	    // Draw food as a circle with shadow
	    ctx.fillStyle = "red";
	    ctx.shadowColor = "darkred";
	    ctx.shadowBlur = 4;
	    ctx.beginPath();
		if (food.type === "normal") ctx.fillStyle = "red";
		else if (food.type === "bonus") ctx.fillStyle = "yellow";
		else if (food.type === "slow") ctx.fillStyle = "blue";
		
		ctx.arc(food.x + 10, food.y + 10, 10, 0, Math.PI * 2);
		ctx.fill();
		ctx.shadowBlur = 0; // reset shadow
	}
    
    function drawSnakePart(ctx, x, y, size) {
	    const radius = 4; // rounded corners
	    ctx.beginPath();
	    ctx.moveTo(x + radius, y);
	    ctx.lineTo(x + size - radius, y);
	    ctx.quadraticCurveTo(x + size, y, x + size, y + radius);
	    ctx.lineTo(x + size, y + size - radius);
	    ctx.quadraticCurveTo(x + size, y + size, x + size - radius, y + size);
	    ctx.lineTo(x + radius, y + size);
	    ctx.quadraticCurveTo(x, y + size, x, y + size - radius);
	    ctx.lineTo(x, y + radius);
	    ctx.quadraticCurveTo(x, y, x + radius, y);
	    ctx.closePath();
	    ctx.fill();       // uses ctx.fillStyle
	}
    

    // Send score to backend
    function sendScore(points) {
	    let nameInput = document.getElementById("playerName");
	    let playerName = nameInput.value.trim() || "Player0"; // default if empty
	
	    fetch("/api/score", {
	        method: "POST",
	        headers: { "Content-Type": "application/json" },
	        body: JSON.stringify({ playerName: playerName, points: points })
	    });
	}


    // Load leaderboard
    function loadLeaderboard() {
        fetch("/api/leaderboard")
            .then(res => res.json())
            .then(data => {
                let list = document.getElementById("leaderboard");
                list.innerHTML = "";
                data.forEach(s => {
                    let li = document.createElement("li");
                    li.textContent = s.playerName + " - " + s.points;
                    list.appendChild(li);
                });
            });
    }
	
	draw();

};
