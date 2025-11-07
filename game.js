// ===================================
// Arrow Master - Main Game Engine
// HTML5 Canvas + Vanilla JS
// ===================================

// Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Configuration
const CONFIG = {
    canvasWidth: 1280,
    canvasHeight: 720,
    fps: 60,
    gravity: 0.3,
    arrowSpeed: 25, // Increased power to reach top of screen
    maxChargeTime: 800, // ms - Fast charge!
    playerSpeed: 5,
    baselineY: 600
};

// Game State
let gameState = {
    currentScreen: 'menu', // menu, playing, paused, results
    currentLevel: 1,
    score: 0,
    totalShots: 0,
    totalHits: 0,
    streak: 0,
    maxStreak: 0,
    isCharging: false,
    chargeStartTime: 0,
    chargeAmount: 0,
    isMuted: false,
    timeRemaining: 60,
    gameStartTime: 0,
    highScore: 0
};

// Player State
let player = {
    x: CONFIG.canvasWidth / 2,
    y: CONFIG.baselineY,
    width: 60,
    height: 100,
    angle: 0,
    moving: { left: false, right: false }
};

// Input State
let input = {
    mouseX: 0,
    mouseY: 0,
    isMouseDown: false,
    touchActive: false
};

// Game Objects
let arrows = [];
let targets = [];
let particles = [];
let floatingTexts = [];
let birds = [];

// Background Layers for Depth
let backgroundLayers = [
    { y: 500, speed: 0.1, color: '#7CB342', height: 150 }, // Far hills
    { y: 550, speed: 0.2, color: '#8BC34A', height: 100 }, // Mid hills
    { y: 600, speed: 0.3, color: '#9CCC65', height: 80 }   // Near hills
];

// Bird spawn timer
let lastBirdSpawn = 0;
let birdSpawnInterval = 3000; // Every 3 seconds

// Level Data
const LEVELS = [
    { 
        level: 1, 
        targetCount: 5, 
        minDistance: 200, 
        maxDistance: 600, 
        movingTargets: 0,
        timeLimit: 60,
        requiredScore: 500
    },
    { 
        level: 2, 
        targetCount: 7, 
        minDistance: 250, 
        maxDistance: 700, 
        movingTargets: 1,
        timeLimit: 60,
        requiredScore: 800
    },
    { 
        level: 3, 
        targetCount: 10, 
        minDistance: 300, 
        maxDistance: 800, 
        movingTargets: 2,
        timeLimit: 60,
        requiredScore: 1200
    }
];

// ===================================
// Audio System (Web Audio API)
// ===================================
const AudioManager = {
    context: null,
    sounds: {},
    initialized: false,
    
    init() {
        if (this.initialized) return;
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
            this.generateSounds();
        } catch (e) {
            console.log('Audio not supported');
        }
    },
    
    generateSounds() {
        // Generate procedural sounds using Web Audio API
        this.sounds.bowDraw = this.createBowDraw();
        this.sounds.bowRelease = this.createBowRelease();
        this.sounds.arrowWhistle = this.createArrowWhistle();
        this.sounds.targetHit = this.createTargetHit();
        this.sounds.bonusHit = this.createBonusHit();
        this.sounds.birdHit = this.createBirdHit();
        this.sounds.miss = this.createMiss();
        this.sounds.uiClick = this.createUIClick();
        this.sounds.streakBonus = this.createStreakBonus();
    },
    
    createBowDraw() {
        return () => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.frequency.setValueAtTime(100, this.context.currentTime);
            osc.frequency.exponentialRampToValueAtTime(150, this.context.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
            osc.start();
            osc.stop(this.context.currentTime + 0.1);
        };
    },
    
    createBowRelease() {
        return () => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.frequency.setValueAtTime(200, this.context.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.context.currentTime + 0.15);
            gain.gain.setValueAtTime(0.2, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15);
            osc.start();
            osc.stop(this.context.currentTime + 0.15);
        };
    },
    
    createArrowWhistle() {
        return () => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, this.context.currentTime);
            osc.frequency.exponentialRampToValueAtTime(400, this.context.currentTime + 0.3);
            gain.gain.setValueAtTime(0.05, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3);
            osc.start();
            osc.stop(this.context.currentTime + 0.3);
        };
    },
    
    createTargetHit() {
        return () => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.frequency.setValueAtTime(300, this.context.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.context.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
            osc.start();
            osc.stop(this.context.currentTime + 0.1);
        };
    },
    
    createBonusHit() {
        return () => {
            [0, 0.05, 0.1].forEach((delay, i) => {
                const osc = this.context.createOscillator();
                const gain = this.context.createGain();
                osc.connect(gain);
                gain.connect(this.context.destination);
                osc.frequency.setValueAtTime(400 + i * 200, this.context.currentTime + delay);
                gain.gain.setValueAtTime(0.2, this.context.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + delay + 0.1);
                osc.start(this.context.currentTime + delay);
                osc.stop(this.context.currentTime + delay + 0.1);
            });
        };
    },
    
    createBirdHit() {
        return () => {
            [0, 0.03, 0.06, 0.09].forEach((delay, i) => {
                const osc = this.context.createOscillator();
                const gain = this.context.createGain();
                osc.connect(gain);
                gain.connect(this.context.destination);
                osc.frequency.setValueAtTime(600 + i * 150, this.context.currentTime + delay);
                gain.gain.setValueAtTime(0.25, this.context.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + delay + 0.15);
                osc.start(this.context.currentTime + delay);
                osc.stop(this.context.currentTime + delay + 0.15);
            });
        };
    },
    
    createMiss() {
        return () => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.frequency.setValueAtTime(150, this.context.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.2);
            gain.gain.setValueAtTime(0.15, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2);
            osc.start();
            osc.stop(this.context.currentTime + 0.2);
        };
    },
    
    createUIClick() {
        return () => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.frequency.setValueAtTime(500, this.context.currentTime);
            gain.gain.setValueAtTime(0.2, this.context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.05);
            osc.start();
            osc.stop(this.context.currentTime + 0.05);
        };
    },
    
    createStreakBonus() {
        return () => {
            [0, 0.08, 0.16].forEach((delay) => {
                const osc = this.context.createOscillator();
                const gain = this.context.createGain();
                osc.connect(gain);
                gain.connect(this.context.destination);
                osc.frequency.setValueAtTime(800, this.context.currentTime + delay);
                gain.gain.setValueAtTime(0.15, this.context.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + delay + 0.1);
                osc.start(this.context.currentTime + delay);
                osc.stop(this.context.currentTime + delay + 0.1);
            });
        };
    },
    
    play(soundName) {
        if (!gameState.isMuted && this.sounds[soundName]) {
            try {
                this.sounds[soundName]();
            } catch (e) {
                console.log('Audio playback error');
            }
        }
    },
    
    toggleMute() {
        gameState.isMuted = !gameState.isMuted;
        document.getElementById('muteBtn').textContent = gameState.isMuted ? '🔇' : '🔊';
    }
};

// ===================================
// Initialize Game
// ===================================
function init() {
    setupCanvas();
    setupEventListeners();
    detectMobile();
    gameLoop();
}

function setupCanvas() {
    canvas.width = CONFIG.canvasWidth;
    canvas.height = CONFIG.canvasHeight;
    
    // Scale canvas to fit screen while maintaining aspect ratio
    const scaleX = window.innerWidth / CONFIG.canvasWidth;
    const scaleY = window.innerHeight / CONFIG.canvasHeight;
    const scale = Math.min(scaleX, scaleY) * 0.95;
    
    canvas.style.width = `${CONFIG.canvasWidth * scale}px`;
    canvas.style.height = `${CONFIG.canvasHeight * scale}px`;
}

function detectMobile() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
        document.getElementById('mobileControls').classList.remove('hidden');
    }
}

// ===================================
// Event Listeners
// ===================================
function setupEventListeners() {
    // Menu Buttons
    document.getElementById('startBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        startGame();
    });
    
    document.getElementById('instructionsBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        const instructions = document.getElementById('instructions');
        instructions.classList.toggle('hidden');
    });
    
    document.getElementById('resumeBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        resumeGame();
    });
    
    document.getElementById('restartBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        restartLevel();
    });
    
    document.getElementById('quitBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        quitToMenu();
    });
    
    document.getElementById('nextLevelBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        nextLevel();
    });
    
    document.getElementById('retryBtn').addEventListener('click', () => {
        AudioManager.play('uiClick');
        restartLevel();
    });
    
    document.getElementById('muteBtn').addEventListener('click', () => {
        AudioManager.toggleMute();
    });
    
    // Keyboard Controls
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    // Mouse Controls
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    
    // Touch Controls
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleTouchEnd);
    
    // Mobile Buttons
    document.getElementById('moveLeft').addEventListener('touchstart', () => player.moving.left = true);
    document.getElementById('moveLeft').addEventListener('touchend', () => player.moving.left = false);
    document.getElementById('moveRight').addEventListener('touchstart', () => player.moving.right = true);
    document.getElementById('moveRight').addEventListener('touchend', () => player.moving.right = false);
    
    // Window Resize
    window.addEventListener('resize', setupCanvas);
    
    // Pause on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && gameState.currentScreen === 'playing') {
            pauseGame();
        }
    });
}

function handleKeyDown(e) {
    if (gameState.currentScreen !== 'playing') return;
    
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        player.moving.left = true;
    }
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        player.moving.right = true;
    }
}

function handleKeyUp(e) {
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        player.moving.left = false;
    }
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        player.moving.right = false;
    }
}

function handleMouseMove(e) {
    if (gameState.currentScreen !== 'playing') return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    input.mouseX = (e.clientX - rect.left) * scaleX;
    input.mouseY = (e.clientY - rect.top) * scaleY;
}

function handleMouseDown(e) {
    if (gameState.currentScreen !== 'playing') return;
    if (e.button === 2) { // Right click
        startCharging();
    }
}

function handleMouseUp(e) {
    if (gameState.currentScreen !== 'playing') return;
    if (e.button === 2 && gameState.isCharging) {
        fireArrow();
    }
}

function handleTouchStart(e) {
    if (gameState.currentScreen !== 'playing') return;
    e.preventDefault();
    
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    input.mouseX = (touch.clientX - rect.left) * scaleX;
    input.mouseY = (touch.clientY - rect.top) * scaleY;
    input.touchActive = true;
    
    startCharging();
}

function handleTouchMove(e) {
    if (gameState.currentScreen !== 'playing') return;
    e.preventDefault();
    
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    input.mouseX = (touch.clientX - rect.left) * scaleX;
    input.mouseY = (touch.clientY - rect.top) * scaleY;
}

function handleTouchEnd(e) {
    if (gameState.currentScreen !== 'playing') return;
    e.preventDefault();
    
    if (gameState.isCharging) {
        fireArrow();
    }
    input.touchActive = false;
}

// ===================================
// Game State Management
// ===================================
function startGame() {
    // Initialize audio on user interaction
    AudioManager.init();
    
    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.totalShots = 0;
    gameState.totalHits = 0;
    gameState.streak = 0;
    gameState.maxStreak = 0;
    gameState.timeRemaining = 60;
    gameState.gameStartTime = Date.now();
    
    // Load high score from localStorage
    gameState.highScore = parseInt(localStorage.getItem('arrowMasterHighScore') || '0');
    
    loadLevel(1);
    showScreen('playing');
}

function loadLevel(levelNum) {
    const levelData = LEVELS[levelNum - 1] || LEVELS[LEVELS.length - 1];
    
    // Reset player
    player.x = CONFIG.canvasWidth / 2;
    player.y = CONFIG.baselineY;
    player.angle = 0;
    
    // Clear arrays
    arrows = [];
    targets = [];
    particles = [];
    floatingTexts = [];
    birds = [];
    
    // Reset bird spawn timer
    lastBirdSpawn = Date.now();
    
    // Generate targets
    generateTargets(levelData);
    
    // Update UI
    updateHUD();
}

function generateTargets(levelData) {
    for (let i = 0; i < levelData.targetCount; i++) {
        spawnNewTarget(levelData, false);
    }
}

function spawnNewTarget(levelData, isRespawn = false) {
    const distance = Math.random() * (levelData.maxDistance - levelData.minDistance) + levelData.minDistance;
    const size = Math.random() * 30 + 20; // 20-50 radius
    
    // After 10 hits, start introducing moving targets
    const shouldMove = gameState.totalHits >= 10 && Math.random() < 0.4; // 40% chance after 10 hits
    
    const target = {
        x: Math.random() * (CONFIG.canvasWidth - 200) + 100,
        y: Math.random() * 200 + 200, // Between 200-400
        distance: distance,
        radius: size,
        scale: 1 - (distance / 1000), // Closer = larger
        points: Math.floor((size * 2) * (1 + distance / 500)),
        hit: false,
        isMoving: shouldMove,
        moveSpeed: shouldMove ? (Math.random() * 3 + 2) * (Math.random() > 0.5 ? 1 : -1) : 0,
        isBonus: Math.random() < 0.15,
        color: '#ff4444',
        isRespawn: isRespawn
    };
    
    target.displayRadius = target.radius * target.scale;
    
    if (target.isBonus) {
        target.color = '#FFD700';
        target.points *= 2;
    }
    
    // Moving targets get extra points
    if (target.isMoving) {
        target.points = Math.floor(target.points * 1.5);
        target.color = target.isBonus ? '#FFD700' : '#FF8C00'; // Orange for moving
    }
    
    targets.push(target);
}

// ===================================
// Bird System
// ===================================
function spawnBird() {
    const startFromLeft = Math.random() > 0.5;
    const speed = Math.random() * 3 + 3; // 3-6 speed
    const isFast = speed > 5;
    const willChangeDirection = Math.random() < 0.3; // 30% chance to change path
    
    const bird = {
        x: startFromLeft ? -50 : CONFIG.canvasWidth + 50,
        y: Math.random() * 150 + 100, // Fly between 100-250
        vx: (startFromLeft ? 1 : -1) * speed,
        vy: (Math.random() - 0.5) * 1, // Slight vertical wobble
        size: 25,
        points: isFast ? 500 : 300,
        hit: false,
        isFast: isFast,
        willChangeDirection: willChangeDirection,
        directionChangeTime: willChangeDirection ? Date.now() + Math.random() * 2000 + 1000 : 0,
        directionChanged: false,
        flap: 0
    };
    
    birds.push(bird);
}

function updateBirds() {
    const currentTime = Date.now();
    
    // Spawn new birds periodically (after 5 hits)
    if (gameState.totalHits >= 5 && currentTime - lastBirdSpawn > birdSpawnInterval) {
        spawnBird();
        lastBirdSpawn = currentTime;
        birdSpawnInterval = Math.random() * 3000 + 2000; // 2-5 seconds
    }
    
    // Update existing birds
    for (let i = birds.length - 1; i >= 0; i--) {
        const bird = birds[i];
        
        if (bird.hit) {
            // Falling animation
            bird.vy += 0.5;
            bird.x += bird.vx * 0.3;
            bird.y += bird.vy;
            
            if (bird.y > CONFIG.canvasHeight) {
                birds.splice(i, 1);
            }
            continue;
        }
        
        // Change direction mid-flight
        if (bird.willChangeDirection && !bird.directionChanged && currentTime > bird.directionChangeTime) {
            bird.vy = (Math.random() - 0.5) * 3;
            bird.directionChanged = true;
        }
        
        // Update position
        bird.x += bird.vx;
        bird.y += bird.vy;
        
        // Wobble effect
        bird.flap += 0.2;
        
        // Keep in bounds vertically
        if (bird.y < 50) bird.vy = Math.abs(bird.vy);
        if (bird.y > 300) bird.vy = -Math.abs(bird.vy);
        
        // Remove if off screen
        if ((bird.vx > 0 && bird.x > CONFIG.canvasWidth + 100) || 
            (bird.vx < 0 && bird.x < -100)) {
            birds.splice(i, 1);
        }
    }
}

function checkArrowBirdCollision(arrow) {
    for (let bird of birds) {
        if (bird.hit) continue;
        
        const dx = arrow.x - bird.x;
        const dy = arrow.y - bird.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < bird.size) {
            // Hit the bird!
            arrow.hit = true;
            bird.hit = true;
            gameState.totalHits++;
            gameState.streak++;
            gameState.maxStreak = Math.max(gameState.maxStreak, gameState.streak);
            
            // Big bonus points!
            let points = bird.points;
            if (gameState.streak >= 3) {
                points = Math.floor(points * (1 + gameState.streak * 0.1));
            }
            gameState.score += points;
            
            // Effects
            createHitParticles(bird.x, bird.y, '#4A90E2');
            createFloatingText(bird.x, bird.y, `+${points} 🐦`);
            
            AudioManager.play('birdHit');
            
            if (gameState.streak >= 3) {
                AudioManager.play('streakBonus');
            }
            
            updateStreakDisplay();
            updateHUD();
            
            return true;
        }
    }
    return false;
}

function pauseGame() {
    if (gameState.currentScreen === 'playing') {
        gameState.currentScreen = 'paused';
        showScreen('paused');
    }
}

function resumeGame() {
    showScreen('playing');
}

function restartLevel() {
    startGame();
}

function nextLevel() {
    // Restart with same time challenge
    startGame();
}

function quitToMenu() {
    showScreen('menu');
}

function showLevelComplete() {
    const accuracy = gameState.totalShots > 0 
        ? Math.round((gameState.totalHits / gameState.totalShots) * 100) 
        : 100;
    
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('finalAccuracy').textContent = accuracy;
    document.getElementById('finalHits').textContent = gameState.totalHits;
    document.getElementById('finalShots').textContent = gameState.totalShots;
    
    // Show high score
    const bonusMsg = document.getElementById('bonusMessage');
    if (gameState.score >= gameState.highScore && gameState.score > 0) {
        bonusMsg.innerHTML = `🏆 NEW HIGH SCORE! 🏆<br>Previous: ${gameState.highScore === gameState.score ? 0 : gameState.highScore}`;
        bonusMsg.classList.remove('hidden');
    } else if (gameState.maxStreak >= 3) {
        const bonusPoints = gameState.maxStreak * 50;
        document.getElementById('bonusPoints').textContent = bonusPoints;
        bonusMsg.innerHTML = `🌟 Bonus: +<span id="bonusPoints">${bonusPoints}</span><br>High Score: ${gameState.highScore}`;
        bonusMsg.classList.remove('hidden');
    } else {
        bonusMsg.innerHTML = `High Score: ${gameState.highScore}`;
        bonusMsg.classList.remove('hidden');
    }
    
    showScreen('results');
}

function showScreen(screen) {
    // Hide all screens
    document.getElementById('mainMenu').classList.remove('active');
    document.getElementById('pauseMenu').classList.add('hidden');
    document.getElementById('resultsMenu').classList.add('hidden');
    document.getElementById('hud').classList.add('hidden');
    canvas.classList.remove('active');
    
    // Show requested screen
    gameState.currentScreen = screen;
    
    switch(screen) {
        case 'menu':
            document.getElementById('mainMenu').classList.add('active');
            break;
        case 'playing':
            canvas.classList.add('active');
            document.getElementById('hud').classList.remove('hidden');
            break;
        case 'paused':
            canvas.classList.add('active');
            document.getElementById('hud').classList.remove('hidden');
            document.getElementById('pauseMenu').classList.remove('hidden');
            break;
        case 'results':
            document.getElementById('resultsMenu').classList.remove('hidden');
            break;
    }
}

// ===================================
// Player Control
// ===================================
function updatePlayer() {
    // Movement
    if (player.moving.left) {
        player.x -= CONFIG.playerSpeed;
    }
    if (player.moving.right) {
        player.x += CONFIG.playerSpeed;
    }
    
    // Bounds
    player.x = Math.max(50, Math.min(CONFIG.canvasWidth - 50, player.x));
    
    // Aim at cursor
    const dx = input.mouseX - player.x;
    const dy = input.mouseY - player.y;
    player.angle = Math.atan2(dy, dx);
}

function startCharging() {
    if (gameState.isCharging) return;
    
    gameState.isCharging = true;
    gameState.chargeStartTime = Date.now();
    gameState.chargeAmount = 0;
    
    document.getElementById('chargeBarContainer').classList.add('active');
    AudioManager.play('bowDraw');
}

function updateCharge() {
    if (!gameState.isCharging) return;
    
    const elapsed = Date.now() - gameState.chargeStartTime;
    gameState.chargeAmount = Math.min(elapsed / CONFIG.maxChargeTime, 1);
    
    document.getElementById('chargeBar').style.width = `${gameState.chargeAmount * 100}%`;
}

function fireArrow() {
    if (!gameState.isCharging) return;
    
    gameState.isCharging = false;
    document.getElementById('chargeBarContainer').classList.remove('active');
    
    const power = 0.3 + (gameState.chargeAmount * 0.7); // 30% to 100% power
    const speed = CONFIG.arrowSpeed * power;
    
    const arrow = {
        x: player.x,
        y: player.y - 30,
        vx: Math.cos(player.angle) * speed,
        vy: Math.sin(player.angle) * speed,
        angle: player.angle,
        life: 180, // Increased life so we can see them fade
        maxLife: 180,
        hit: false
    };
    
    arrows.push(arrow);
    gameState.totalShots++;
    
    AudioManager.play('bowRelease');
    AudioManager.play('arrowWhistle');
    
    // Screen shake effect
    createScreenShake();
    
    updateHUD();
}

// ===================================
// Arrow Physics
// ===================================
function updateArrows() {
    for (let i = arrows.length - 1; i >= 0; i--) {
        const arrow = arrows[i];
        
        // If hit, slow down and fade
        if (arrow.hit) {
            arrow.vx *= 0.9;
            arrow.vy *= 0.9;
            arrow.life -= 3; // Fade faster when hit
        } else {
            // Apply gravity
            arrow.vy += CONFIG.gravity;
            
            // Update position
            arrow.x += arrow.vx;
            arrow.y += arrow.vy;
            
            // Update angle based on velocity
            arrow.angle = Math.atan2(arrow.vy, arrow.vx);
            
            // Decrease life
            arrow.life--;
            
            // Check collision with targets and birds
            if (!checkArrowBirdCollision(arrow)) {
                checkArrowTargetCollision(arrow);
            }
        }
        
        // Remove if off-screen or life depleted
        if (arrow.life <= 0 || arrow.y > CONFIG.canvasHeight + 100 || arrow.x < -100 || arrow.x > CONFIG.canvasWidth + 100) {
            if (!arrow.hit && arrow.life > 0) {
                gameState.streak = 0;
                updateStreakDisplay();
                AudioManager.play('miss');
            }
            arrows.splice(i, 1);
        }
    }
}

function checkArrowTargetCollision(arrow) {
    for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        if (target.hit) continue;
        
        const dx = arrow.x - target.x;
        const dy = arrow.y - target.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < target.displayRadius) {
            // Hit!
            arrow.hit = true;
            target.hit = true;
            gameState.totalHits++;
            gameState.streak++;
            gameState.maxStreak = Math.max(gameState.maxStreak, gameState.streak);
            
            // Award points
            let points = target.points;
            if (gameState.streak >= 3) {
                points = Math.floor(points * (1 + gameState.streak * 0.1));
            }
            gameState.score += points;
            
            // Effects
            createHitParticles(target.x, target.y, target.color);
            createFloatingText(target.x, target.y, `+${points}`);
            
            if (target.isBonus) {
                AudioManager.play('bonusHit');
            } else {
                AudioManager.play('targetHit');
            }
            
            if (gameState.streak >= 3) {
                AudioManager.play('streakBonus');
            }
            
            updateStreakDisplay();
            updateHUD();
            
            // Respawn target in new location
            const currentLevelData = LEVELS[gameState.currentLevel - 1] || LEVELS[LEVELS.length - 1];
            setTimeout(() => {
                targets.splice(i, 1);
                spawnNewTarget(currentLevelData, true);
            }, 100);
            
            break;
        }
    }
}

function checkLevelComplete() {
    // Endless mode - never complete, targets keep respawning!
    // You can add a score threshold or time limit if needed
    return false;
}

// ===================================
// Target Updates
// ===================================
function updateTargets() {
    for (let target of targets) {
        if (target.hit) continue;
        
        if (target.isMoving) {
            target.x += target.moveSpeed;
            
            // Bounce off edges
            if (target.x < target.displayRadius || target.x > CONFIG.canvasWidth - target.displayRadius) {
                target.moveSpeed *= -1;
            }
        }
    }
}

// ===================================
// Visual Effects
// ===================================
function createHitParticles(x, y, color) {
    // Explosion burst - more particles!
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const speed = Math.random() * 10 + 5;
        
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3,
            vy: Math.sin(angle) * speed + (Math.random() - 0.5) * 3,
            life: 80,
            maxLife: 80,
            size: Math.random() * 6 + 3,
            color: color,
            type: 'explosion'
        });
    }
    
    // Add secondary debris particles
    for (let i = 0; i < 20; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 12,
            vy: (Math.random() - 0.5) * 12 - 3,
            life: 100,
            maxLife: 100,
            size: Math.random() * 8 + 4,
            color: '#ffffff',
            type: 'debris'
        });
    }
    
    // Add smoke puffs
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 2,
            vy: -Math.random() * 3 - 1,
            life: 120,
            maxLife: 120,
            size: Math.random() * 20 + 15,
            color: '#888888',
            type: 'smoke'
        });
    }
    
    // Create shockwave ring
    particles.push({
        x: x,
        y: y,
        radius: 5,
        maxRadius: 80,
        life: 30,
        maxLife: 30,
        type: 'shockwave',
        color: color
    });
}

function createFloatingText(x, y, text) {
    floatingTexts.push({
        x: x,
        y: y,
        text: text,
        life: 60,
        maxLife: 60
    });
}

function createScreenShake() {
    // TODO: Implement screen shake
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        
        if (p.type === 'shockwave') {
            // Expand shockwave
            const progress = 1 - (p.life / p.maxLife);
            p.radius = p.maxRadius * progress;
            p.life--;
        } else if (p.type === 'smoke') {
            // Smoke rises and expands
            p.x += p.vx;
            p.y += p.vy;
            p.size += 0.3;
            p.vx *= 0.98;
            p.vy *= 0.98;
            p.life--;
        } else {
            // Regular particles
            p.x += p.vx;
            p.y += p.vy;
            
            if (p.type === 'explosion') {
                p.vy += 0.15; // Less gravity for explosion particles
                p.vx *= 0.98; // Air resistance
                p.vy *= 0.98;
            } else {
                p.vy += 0.25; // Gravity
            }
            
            p.life--;
        }
        
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function updateFloatingTexts() {
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        
        ft.y -= 1;
        ft.life--;
        
        if (ft.life <= 0) {
            floatingTexts.splice(i, 1);
        }
    }
}

// ===================================
// UI Updates
// ===================================
function updateHUD() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('level').textContent = `Time: ${gameState.timeRemaining}s`;
    
    const accuracy = gameState.totalShots > 0 
        ? Math.round((gameState.totalHits / gameState.totalShots) * 100) 
        : 100;
    document.getElementById('accuracy').textContent = accuracy;
}

function updateTimer() {
    if (gameState.currentScreen !== 'playing') return;
    
    const elapsed = Math.floor((Date.now() - gameState.gameStartTime) / 1000);
    gameState.timeRemaining = Math.max(0, 60 - elapsed);
    
    updateHUD();
    
    // Time's up!
    if (gameState.timeRemaining <= 0) {
        endGame();
    }
}

function endGame() {
    // Check for new high score
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('arrowMasterHighScore', gameState.highScore.toString());
    }
    
    showLevelComplete();
}

function updateStreakDisplay() {
    const streakDisplay = document.getElementById('streakDisplay');
    if (gameState.streak >= 3) {
        streakDisplay.classList.remove('hidden');
        document.getElementById('streak').textContent = gameState.streak;
    } else {
        streakDisplay.classList.add('hidden');
    }
}

// ===================================
// Rendering
// ===================================
function render() {
    if (gameState.currentScreen !== 'playing' && gameState.currentScreen !== 'paused') return;
    
    // Clear canvas
    ctx.clearRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    
    // Draw background
    drawBackground();
    
    // Draw targets
    drawTargets();
    
    // Draw birds
    drawBirds();
    
    // Draw arrows
    drawArrows();
    
    // Draw particles
    drawParticles();
    
    // Draw player
    drawPlayer();
    
    // Draw floating texts
    drawFloatingTexts();
    
    // Draw reticle
    drawReticle();
}

function drawBackground() {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.canvasHeight);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.6, '#B8E6F5');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    
    // Draw parallax hills for depth
    const timeOffset = Date.now() * 0.0001;
    
    for (let layer of backgroundLayers) {
        ctx.fillStyle = layer.color;
        ctx.beginPath();
        ctx.moveTo(0, layer.y + layer.height);
        
        // Create wavy hill silhouette
        for (let x = 0; x <= CONFIG.canvasWidth; x += 50) {
            const wave = Math.sin((x * 0.01) + (timeOffset * layer.speed)) * 20;
            ctx.lineTo(x, layer.y + wave);
        }
        
        ctx.lineTo(CONFIG.canvasWidth, layer.y + layer.height);
        ctx.lineTo(CONFIG.canvasWidth, CONFIG.canvasHeight);
        ctx.lineTo(0, CONFIG.canvasHeight);
        ctx.closePath();
        ctx.fill();
        
        // Add shadow on top of hill for more depth
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, layer.y);
        for (let x = 0; x <= CONFIG.canvasWidth; x += 50) {
            const wave = Math.sin((x * 0.01) + (timeOffset * layer.speed)) * 20;
            ctx.lineTo(x, layer.y + wave);
        }
        ctx.stroke();
    }
    
    // Grass texture on foreground
    ctx.fillStyle = '#8BC34A';
    ctx.fillRect(0, CONFIG.baselineY + 50, CONFIG.canvasWidth, CONFIG.canvasHeight);
    
    // Add grass blades for texture
    for (let i = 0; i < 100; i++) {
        const x = (i * CONFIG.canvasWidth) / 100;
        const grassHeight = Math.random() * 15 + 5;
        ctx.strokeStyle = `rgba(124, 179, 66, ${0.3 + Math.random() * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, CONFIG.baselineY + 50);
        ctx.lineTo(x + (Math.random() - 0.5) * 5, CONFIG.baselineY + 50 - grassHeight);
        ctx.stroke();
    }
    
    // Baseline
    ctx.strokeStyle = '#795548';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.baselineY + 50);
    ctx.lineTo(CONFIG.canvasWidth, CONFIG.baselineY + 50);
    ctx.stroke();
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    
    // Body (simple stick figure)
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(-15, -50, 30, 50);
    
    // Head
    ctx.beginPath();
    ctx.arc(0, -60, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD93D';
    ctx.fill();
    
    // Bow emoji (rotates with aim)
    ctx.save();
    ctx.rotate(player.angle);
    ctx.font = '48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏹', 40, 0);
    ctx.restore();
    
    ctx.restore();
}

function drawTargets() {
    // Sort by distance (far to near)
    const sortedTargets = [...targets].sort((a, b) => b.distance - a.distance);
    
    for (let target of sortedTargets) {
        if (target.hit) continue;
        
        // Target circles (bullseye style)
        const rings = 3;
        for (let ring = rings; ring >= 0; ring--) {
            const ringRadius = target.displayRadius * ((ring + 1) / (rings + 1));
            const brightness = 1 - (ring / rings) * 0.5;
            
            ctx.beginPath();
            ctx.arc(target.x, target.y, ringRadius, 0, Math.PI * 2);
            ctx.fillStyle = target.isBonus 
                ? `rgba(255, 215, 0, ${brightness})`
                : target.isMoving 
                    ? `rgba(255, 140, 0, ${brightness})`
                    : `rgba(255, 68, 68, ${brightness})`;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        
        // Center dot
        ctx.beginPath();
        ctx.arc(target.x, target.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        
        // Point value
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(target.points, target.x, target.y + target.displayRadius + 15);
    }
}

function drawBirds() {
    for (let bird of birds) {
        ctx.save();
        ctx.translate(bird.x, bird.y);
        
        // Flip if flying left
        if (bird.vx < 0) {
            ctx.scale(-1, 1);
        }
        
        // Flapping animation
        const flapAngle = Math.sin(bird.flap) * 0.3;
        
        if (bird.hit) {
            // Falling - rotate
            ctx.rotate(Math.PI);
        }
        
        // Draw bird emoji
        ctx.font = `${bird.size * 2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Different bird based on speed
        const birdEmoji = bird.isFast ? '🦅' : '🐦';
        ctx.fillText(birdEmoji, 0, 0);
        
        // Point value if not hit
        if (!bird.hit) {
            ctx.font = 'bold 12px Arial';
            ctx.fillStyle = '#FFD700';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 3;
            ctx.strokeText(bird.points, 0, -bird.size - 10);
            ctx.fillText(bird.points, 0, -bird.size - 10);
        }
        
        ctx.restore();
    }
}

function drawArrows() {
    for (let arrow of arrows) {
        // Calculate alpha based on remaining life
        const alpha = arrow.life / arrow.maxLife;
        ctx.globalAlpha = alpha;
        
        ctx.save();
        ctx.translate(arrow.x, arrow.y);
        ctx.rotate(arrow.angle);
        
        // Arrow shaft
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-20, -2, 40, 4);
        
        // Arrow head
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(10, -5);
        ctx.lineTo(10, 5);
        ctx.closePath();
        ctx.fillStyle = '#666';
        ctx.fill();
        
        // Fletching
        ctx.fillStyle = '#FF6B6B';
        ctx.fillRect(-20, -4, 8, 8);
        
        ctx.restore();
    }
    
    ctx.globalAlpha = 1;
}

function drawParticles() {
    for (let p of particles) {
        const alpha = p.life / p.maxLife;
        
        if (p.type === 'shockwave') {
            // Draw expanding ring
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.stroke();
            
            // Inner glow
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * 0.9, 0, Math.PI * 2);
            ctx.stroke();
        } else if (p.type === 'smoke') {
            // Draw smoke as soft circles
            ctx.globalAlpha = alpha * 0.4;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Regular particles
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            
            // Add glow effect for explosion particles
            if (p.type === 'explosion' && alpha > 0.5) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }
    }
    
    ctx.globalAlpha = 1;
}

function drawFloatingTexts() {
    for (let ft of floatingTexts) {
        const alpha = ft.life / ft.maxLife;
        ctx.globalAlpha = alpha;
        
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillText(ft.text, ft.x, ft.y);
    }
    
    ctx.globalAlpha = 1;
}

function drawReticle() {
    if (gameState.isCharging || input.touchActive) {
        ctx.strokeStyle = gameState.isCharging ? '#ff0000' : '#ffffff';
        ctx.lineWidth = 2;
        
        // Crosshair
        ctx.beginPath();
        ctx.moveTo(input.mouseX - 15, input.mouseY);
        ctx.lineTo(input.mouseX - 5, input.mouseY);
        ctx.moveTo(input.mouseX + 5, input.mouseY);
        ctx.lineTo(input.mouseX + 15, input.mouseY);
        ctx.moveTo(input.mouseX, input.mouseY - 15);
        ctx.lineTo(input.mouseX, input.mouseY - 5);
        ctx.moveTo(input.mouseX, input.mouseY + 5);
        ctx.lineTo(input.mouseX, input.mouseY + 15);
        ctx.stroke();
        
        // Circle
        ctx.beginPath();
        ctx.arc(input.mouseX, input.mouseY, 20, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// ===================================
// Main Game Loop
// ===================================
function gameLoop() {
    if (gameState.currentScreen === 'playing') {
        updatePlayer();
        updateCharge();
        updateArrows();
        updateTargets();
        updateBirds();
        updateParticles();
        updateFloatingTexts();
        updateTimer();
    }
    
    render();
    
    requestAnimationFrame(gameLoop);
}

// ===================================
// Start the game
// ===================================
init();
