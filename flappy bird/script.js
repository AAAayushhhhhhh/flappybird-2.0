const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 600;

// Game state
let gameState = "start"; // start, play, gameover

// Images
const bgImg = new Image();
bgImg.src = "background.png";

const groundImg = new Image();
groundImg.src = "ground.png";

const birdImg = new Image();
birdImg.src = "bird.png";

const pipeImg = new Image();
pipeImg.src = "pipe.png";

// Bird
let birdX = 50;
let birdY = 150;
let birdSize = 20;
let gravity = 0.1;
let lift = -4;
let velocity = 0;

// Sound
const flapSound = new Audio("flap.wav");

// Pipes
let pipes = [];
let pipeWidth = 60;
let pipeGap = 175;
let frame = 0;
let score = 0;
let highScore = localStorage.getItem("flappyHighScore") || 0;

// Ground
let groundX = 0;
let groundHeight = 100;

// Background
let bgX = 0;

// Button properties
const buttonWidth = 160;
const buttonHeight = 50;
const buttonColor = "#FFD700"; // yellow
const buttonTextColor = "#000000";
const buttonFont = "25px Comic Sans MS";

// Event listeners
document.addEventListener("keydown", handleKey);
canvas.addEventListener("click", handleClick);

function handleKey() {
    if (gameState === "start") gameState = "play";
    else if (gameState === "play") {
        velocity = lift;
        flapSound.play();
    } else if (gameState === "gameover") {
        resetGame();
        gameState = "start";
    }
}

function handleClick(event) {
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    let buttonX = canvas.width / 2;
    let buttonY = gameState === "start" ? canvas.height / 2 : canvas.height / 2 + 40;

    if (
        clickX > buttonX - buttonWidth / 2 &&
        clickX < buttonX + buttonWidth / 2 &&
        clickY > buttonY - buttonHeight / 2 &&
        clickY < buttonY + buttonHeight / 2
    ) {
        if (gameState === "start") gameState = "play";
        if (gameState === "gameover") {
            resetGame();
            gameState = "start";
        }
    }
}

// Draw moving background
function drawBackground() {
    bgX -= 1;
    if (bgX <= -canvas.width) bgX = 0;
    ctx.drawImage(bgImg, bgX, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImg, bgX + canvas.width, 0, canvas.width, canvas.height);
}

// Draw moving ground
function drawGround() {
    groundX -= 2;
    if (groundX <= -canvas.width) groundX = 0;
    ctx.drawImage(groundImg, groundX, canvas.height - groundHeight, canvas.width, groundHeight);
    ctx.drawImage(groundImg, groundX + canvas.width, canvas.height - groundHeight, canvas.width, groundHeight);
}

// Draw bird
function drawBird() {
    ctx.drawImage(birdImg, birdX - birdSize, birdY - birdSize, birdSize * 2, birdSize * 2);
}

// Draw pipes using PNG
function drawPipes() {
    pipes.forEach(pipe => {
        // Top pipe (flipped)
        ctx.save();
        ctx.translate(pipe.x + pipeWidth / 2, pipe.top);
        ctx.scale(1, -1);
        ctx.drawImage(pipeImg, -pipeWidth / 2, 0, pipeWidth, pipe.top);
        ctx.restore();

        // Bottom pipe
        ctx.drawImage(pipeImg, pipe.x, canvas.height - groundHeight - pipe.bottom, pipeWidth, pipe.bottom);
    });
}

// Update pipes and collision
function updatePipes() {
    if (frame % 150 === 0) {
        let top = Math.random() * (canvas.height - groundHeight - pipeGap - 100) + 20;
        let bottom = canvas.height - groundHeight - top - pipeGap;
        pipes.push({ x: canvas.width, top: top, bottom: bottom, scored: false });
    }

    pipes.forEach(pipe => {
        pipe.x -= 1.5;

        // Collision
        if (
            birdX + birdSize > pipe.x &&
            birdX - birdSize < pipe.x + pipeWidth &&
            (birdY - birdSize < pipe.top || birdY + birdSize > canvas.height - groundHeight - pipe.bottom)
        ) {
            gameState = "gameover";
            if (score > highScore) {
                highScore = score;
                localStorage.setItem("flappyHighScore", highScore);
            }
        }

        // Score
        if (!pipe.scored && pipe.x + pipeWidth < birdX) {
            score++;
            pipe.scored = true;
        }
    });

    pipes = pipes.filter(pipe => pipe.x + pipeWidth > 0);
}

// Draw score on top-left
function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "30px Comic Sans MS";
    ctx.fillText(score, 20, 50);
}

// Draw button
function drawButton(x, y, text) {
    ctx.fillStyle = buttonColor;
    ctx.fillRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight);

    ctx.fillStyle = buttonTextColor;
    ctx.font = buttonFont;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
}

// Draw Start Screen
function drawStartScreen() {
    drawBackground();
    drawGround();
    drawBird();

    ctx.fillStyle = "white";
    ctx.font = "50px Comic Sans MS";
    ctx.textAlign = "center";
    ctx.fillText("Flappy Bird", canvas.width / 2, canvas.height / 2 - 100);

    drawButton(canvas.width / 2, canvas.height / 2, "Start");
}

// Draw Game Over Screen
function drawGameOverScreen() {
    drawBackground();
    drawGround();
    drawPipes();
    drawBird();

    ctx.fillStyle = "white";
    ctx.font = "50px Comic Sans MS";
    ctx.textAlign = "center";
    ctx.fillText("Game Over!", canvas.width / 2, canvas.height / 2 - 100);

    ctx.font = "25px Comic Sans MS";
    ctx.fillText("Score: " + score, canvas.width / 2, canvas.height / 2 - 50);
    ctx.fillText("High Score: " + highScore, canvas.width / 2, canvas.height / 2 - 20);

    drawButton(canvas.width / 2, canvas.height / 2 + 40, "Restart");
}

// Reset game
function resetGame() {
    birdY = 150;
    velocity = 0;
    pipes = [];
    frame = 0;
    score = 0;
    groundX = 0;
    bgX = 0;
}

// Game Loop
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === "start") drawStartScreen();
    else if (gameState === "play") {
        drawBackground();

        // Bird physics
        velocity += gravity;
        birdY += velocity;

        if (birdY + birdSize > canvas.height - groundHeight || birdY - birdSize < 0) {
            gameState = "gameover";
            if (score > highScore) {
                highScore = score;
                localStorage.setItem("flappyHighScore", highScore);
            }
        }

        drawBird();
        updatePipes();
        drawPipes();
        drawGround();
        drawScore();

        frame++;
    } else if (gameState === "gameover") drawGameOverScreen();

    requestAnimationFrame(gameLoop);
}

gameLoop();


