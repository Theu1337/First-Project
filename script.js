const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let bird = {
    x: 50,
    y: 150,
    width: 20,
    height: 20,
    gravity: 0.6,
    lift: -15,
    velocity: 0
};

let pipes = [];
let pipeWidth = 20;
let pipeGap = 100;
let pipeInterval = 120; // frames
let frameCount = 0;
let score = 0;
let level = 1;
let gameOver = false;

// Game loop
function gameLoop() {
    if (gameOver) {
        ctx.fillStyle = 'black';
        ctx.font = '30px Arial';
        ctx.fillText('Game Over', canvas.width / 2 - 80, canvas.height / 2);
        ctx.font = '20px Arial';
        ctx.fillText(`Score: ${score}`, canvas.width / 2 - 40, canvas.height / 2 + 30);
        ctx.fillText(`Level: ${level}`, canvas.width / 2 - 40, canvas.height / 2 + 60);
        ctx.fillText('Click to restart', canvas.width / 2 - 70, canvas.height / 2 + 90);
        return;
    }

    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    // Bird physics
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;

    // Ground collision
    if (bird.y + bird.height > canvas.height) {
        bird.y = canvas.height - bird.height;
        bird.velocity = 0;
        endGame();
    }
     // Top collision
    if (bird.y < 0) {
        bird.y = 0;
        bird.velocity = 0;
    }

    // Pipe generation
    frameCount++;
    if (frameCount % pipeInterval === 0) {
        let pipeY = Math.random() * (canvas.height - pipeGap - 100) + 50;
        pipes.push({ x: canvas.width, y: pipeY, width: pipeWidth, height: canvas.height });
    }

    // Move pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].x -= 2 + (level * 0.5); // Increase speed with level

        // Collision detection
        if (
            bird.x < pipes[i].x + pipes[i].width &&
            bird.x + bird.width > pipes[i].x &&
            (bird.y < pipes[i].y || bird.y + bird.height > pipes[i].y + pipeGap)
        ) {
            endGame();
        }

        // Score
        if (pipes[i].x + pipes[i].width < bird.x && !pipes[i].scored) {
            score++;
            pipes[i].scored = true;
            if (score % 10 === 0) {
                level++;
                pipeGap = Math.max(50, 100 - (level * 5)); // Decrease gap with level
            }
        }

        // Remove off-screen pipes
        if (pipes[i].x + pipes[i].width < 0) {
            pipes.splice(i, 1);
        }
    }
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw bird
    ctx.fillStyle = 'yellow';
    ctx.fillRect(bird.x, bird.y, bird.width, bird.height);

    // Draw pipes
    ctx.fillStyle = 'green';
    for (let pipe of pipes) {
        ctx.fillRect(pipe.x, 0, pipe.width, pipe.y);
        ctx.fillRect(pipe.x, pipe.y + pipeGap, pipe.width, pipe.height);
    }

    // Draw score and level
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 20);
    ctx.fillText(`Level: ${level}`, 10, 40);
}

function endGame() {
    gameOver = true;
}

function resetGame() {
    bird.y = 150;
    bird.velocity = 0;
    pipes = [];
    score = 0;
    level = 1;
    pipeGap = 100;
    frameCount = 0;
    gameOver = false;
    gameLoop();
}

// Input handling
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        bird.velocity = bird.lift;
    }
});

document.addEventListener('click', () => {
    if (gameOver) {
        resetGame();
    } else {
        bird.velocity = bird.lift;
    }
});


gameLoop();
