// --- Configuration ---
// !!! IMPORTANT: REPLACE THIS URL WITH YOUR DEPLOYED GAS WEB APP URL !!!
const GAS_WEBHOOK_URL = 'YOUR_DEPLOYED_GAS_WEB_APP_URL';
const REQUIRED_HITS = 3;
const MAX_MISSES = 3;
const GAME_TIME_SECONDS = 60;
const ECG_LINE_COLOR = '#00FF00';
const SAFE_ZONE_Y = 125; // Center of 250px height
const TARGET_WINDOW_BASE_MS = 150; 

// --- Game State Variables ---
let residentSkill = 16; // Default/Demo skill. Should be dynamically set.
let hits = 0;
let misses = 0;
let gameActive = false;
let gameTimer;
let timeRemaining = GAME_TIME_SECONDS;
let lastSyncTime = 0; 
let t = 0; // Frame counter for animation
let x = 0; // X-position for drawing

// --- DOM Elements ---
const canvas = document.getElementById('ecg-canvas');
const ctx = canvas.getContext('2d');
const overrideButton = document.getElementById('override-button');
const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const feedbackText = document.getElementById('feedback-text');


// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Telegram WebApp (required)
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.ready();
    }
    
    // 2. Fetch the resident's skill from the data attribute (for demo simplicity)
    // In a final version, this should be fetched from GAS via a startup POST request.
    const skillAttr = overrideButton.getAttribute('data-resident-skill');
    if (skillAttr) {
        residentSkill = parseInt(skillAttr);
    }

    // 3. Start the game
    startGame(residentSkill);
});


// --- Core Game Functions ---

function startGame(skillScore) {
    residentSkill = skillScore;
    hits = 0;
    misses = 0;
    gameActive = true;
    overrideButton.disabled = false;
    overrideButton.addEventListener('click', handleOverrideClick);
    
    ctx.strokeStyle = ECG_LINE_COLOR;
    ctx.lineWidth = 2;
    
    ecgLoop();
    startTimer();
}

/**
 * Calculates the adjustable target window width based on the resident's skill.
 */
function getTargetWindowMs() {
    // Skill bonus: 10ms for every point of skill above 10
    const skillBonus = Math.max(0, residentSkill - 10) * 10;
    return TARGET_WINDOW_BASE_MS + skillBonus;
}

function handleOverrideClick() {
    if (!gameActive) return;

    const currentTime = Date.now();
    const targetWindowMs = getTargetWindowMs();

    // Check if the current time is within the acceptable window from the last sync moment
    // The 50ms is to prevent players from spamming the button immediately after the sync moment.
    const timeSinceLastSync = currentTime - lastSyncTime;
    const isInWindow = timeSinceLastSync > 50 && timeSinceLastSync < targetWindowMs;
    
    if (isInWindow && lastSyncTime !== 0) { // lastSyncTime !== 0 prevents hits before the first sync
        hits++;
        feedbackText.textContent = "SYNC LOCKED! (+1 Hit)";
        feedbackText.style.color = '#00FF00';
        lastSyncTime = 0; // Reset sync trigger until the next cycle
    } else {
        misses++;
        feedbackText.textContent = "HARD FAIL! (-1 Miss)";
        feedbackText.style.color = '#FF0000';
    }

    scoreDisplay.textContent = `HITS: ${hits} / MISSES: ${misses}`;

    // Check game over conditions
    if (hits >= REQUIRED_HITS || misses >= MAX_MISSES) {
        endGame();
    }
}

function startTimer() {
    gameTimer = setInterval(() => {
        timeRemaining--;
        timeDisplay.textContent = `TIME: 00:${String(timeRemaining).padStart(2, '0')}`;
        
        if (timeRemaining <= 0 && gameActive) {
            clearInterval(gameTimer);
            endGame();
        }
    }, 1000);
}

function endGame() {
    gameActive = false;
    overrideButton.disabled = true;
    clearInterval(gameTimer);

    const finalSuccess = (hits >= REQUIRED_HITS);
    const finalMessage = finalSuccess ? "SUCCESS: SP-001 Stabilized!" : "FAILURE: System Overload!";

    feedbackText.textContent = finalMessage;
    
    // Prepare and send data to GAS
    const resultData = {
        residentName: 'Dr. Grant', // Need a method to get the actual name
        challengeType: 'Vitals_Override',
        hits: hits,
        misses: misses,
        success: finalSuccess
    };
    
    sendResultToGAS(resultData);
    
    // Close the Telegram Mini-Game window after a small delay
    setTimeout(() => {
        if (window.Telegram && window.Telegram.WebApp) {
            window.Telegram.WebApp.close();
        }
    }, 2000); 
}

function sendResultToGAS(data) {
    fetch(GAS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        console.log('GAS Response:', result);
    })
    .catch(error => {
        console.error('Error sending result to GAS:', error);
    });
}


// --- Canvas Drawing and ECG Simulation ---

function drawECG() {
    // Clear the canvas, simulating the sweeping beam
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ECG_LINE_COLOR; // Dot color

    let currentY;

    // Simulation logic to create the waveform
    const noise = (Math.sin(t * 0.5) * 2 + Math.cos(t * 0.05) * 5) * 10;
    const heartWave = Math.sin(x * 0.15) * 50; 
    currentY = SAFE_ZONE_Y + heartWave + noise;
    
    // SYNCHRONIZATION TRIGGER
    const syncPeriod = 400; // Time in frames/ticks until the next sync opportunity (adjust this for faster/slower rhythm)
    if (t % syncPeriod === 0) {
        // Force the line to cross the baseline briefly
        currentY = SAFE_ZONE_Y; 
        lastSyncTime = Date.now(); 
    }

    // Draw a dot showing the current position
    ctx.fillRect(x, currentY, 4, 4);

    t++;
    x = (x + 1) % canvas.width;
}

function ecgLoop() {
    if (gameActive) {
        drawECG();
        // Control animation speed for smoother visual and stable timing logic
        setTimeout(() => requestAnimationFrame(ecgLoop), 50); 
    }
}
