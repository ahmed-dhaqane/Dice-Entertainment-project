// =========================
// Core game state and setup
// =========================
// This object keeps all the data needed to run a single match.
const gameState = {
  p1Name: "Player 1",
  p2Name: "Player 2",
  p1Score: 0,
  p2Score: 0,
  targetScore: 0,
  isActive: false,
  roundNumber: 0
};

// DOM Elements
const configSection = document.getElementById("config-section");
const gameSection = document.getElementById("game-section");
const p1Input = document.getElementById("player1");
const p2Input = document.getElementById("player2");
const targetInput = document.getElementById("targetScore");
const errorMsg = document.getElementById("error-message");
const btnStart = document.getElementById("btn-start");

const p1NameDisplay = document.getElementById("p1-name-display");
const p2NameDisplay = document.getElementById("p2-name-display");
const p1ScoreDisplay = document.getElementById("p1-score");
const p2ScoreDisplay = document.getElementById("p2-score");
const winnerDisplay = document.getElementById("winner-display");
const matchSummary = document.getElementById("match-summary");
const btnRoll = document.getElementById("btn-roll");
const btnReset = document.getElementById("btn-reset");
const diceImgs = document.querySelectorAll(".dice img");

// Event Listeners
btnStart.addEventListener("click", startGame);
btnRoll.addEventListener("click", rollDice);
btnReset.addEventListener("click", resetGame);

// Keyboard shortcuts for a smoother, more "app-like" experience
document.addEventListener("keydown", handleKeyShortcuts);

// 
// Main Functions

/**
 * Validates inputs and, if everything is OK, boots up a fresh match.
 */
function startGame() {
  const p1 = p1Input.value.trim();
  const p2 = p2Input.value.trim();
  const targetRaw = targetInput.value.trim();
  const target = Number(targetRaw);

  // ---- Validation Logic ----
  // 1) Basic presence
  if (!p1 || !p2) {
    showError("Please enter a name for each player.");
    return;
  }

  // 2) Prevent identical names
  if (p1.toLowerCase() === p2.toLowerCase()) {
    showError("Player names should be different so you can tell the scores apart.");
    return;
  }

  // 3) Character and length rules (letters and spaces, 2–16 chars)
  const namePattern = /^[A-Za-z ]{2,16}$/;
  if (!namePattern.test(p1) || !namePattern.test(p2)) {
    showError("Use short, simple names (2–16 letters, no numbers or symbols).");
    return;
  }

  // 4) Target score
  if (!targetRaw) {
    showError("Please enter a winning score between 1 and 20.");
    return;
  }
  if (!Number.isInteger(target)) {
    showError("Winning score must be a whole number (no decimals).");
    return;
  }
  if (target < 1 || target > 20) {
    showError("Please choose a winning score between 1 and 20.");
    return;
  }

  // If we reach this point, everything is valid, so we can start.
  // Clear errors
  hideError();

  // Update State for a brand new match
  gameState.p1Name = p1;
  gameState.p2Name = p2;
  gameState.targetScore = target;
  gameState.p1Score = 0;
  gameState.p2Score = 0;
  gameState.roundNumber = 0;
  gameState.isActive = true;

  // Update DOM to reflect the new match
  p1NameDisplay.textContent = gameState.p1Name;
  p2NameDisplay.textContent = gameState.p2Name;
  updateScores();
  winnerDisplay.textContent = `First to ${gameState.targetScore} wins the match. Roll to start round 1!`;
  btnRoll.disabled = false;
  btnRoll.classList.remove("hidden");

  // Switch Sections: hide setup card, show game area
  configSection.classList.add("hidden");
  gameSection.classList.remove("hidden");
}

/**
 * Core game loop: rolls the dice, updates images/scores, and pushes the story text.
 */
function rollDice() {
  if (!gameState.isActive) return;

  // Animation Start – quick shake for both dice
  diceImgs.forEach(img => img.classList.add("shake"));

  // Disable button during animation so players can't spam rolls
  btnRoll.disabled = true;

  setTimeout(() => {
    // Increase round counter each time the dice are rolled during an active match
    gameState.roundNumber += 1;

    // Generate Random Numbers (1–6) for each player
    const roll1 = Math.floor(Math.random() * 6) + 1;
    const roll2 = Math.floor(Math.random() * 6) + 1;

    // Update Images to match the rolled values
    diceImgs[0].setAttribute("src", `dice${roll1}.png`);
    diceImgs[1].setAttribute("src", `dice${roll2}.png`);

    // Remove Animation class once the values are ready
    diceImgs.forEach(img => img.classList.remove("shake"));

    // Determine Round Winner and craft a fun message
    let roundMessage = "";
    if (roll1 > roll2) {
      gameState.p1Score++;
      roundMessage = `Round ${gameState.roundNumber}: ${gameState.p1Name} wins this roll and moves closer to victory!`;
    } else if (roll2 > roll1) {
      gameState.p2Score++;
      roundMessage = `Round ${gameState.roundNumber}: ${gameState.p2Name} wins this roll and takes the lead!`;
    } else {
      roundMessage = `Round ${gameState.roundNumber}: perfect tie — no one scores, try again!`;
    }

    // Update DOM with new scores and round message
    updateScores();
    winnerDisplay.textContent = roundMessage;

    // Check Win Condition after each roll
    checkWinner();

    // Re-enable button if game still active
    if (gameState.isActive) {
      btnRoll.disabled = false;
    }
  }, 500); // 500ms delay for animation
}

/**
 * Checks if any player reached the target score and ends the match.
 */
function checkWinner() {
  if (gameState.p1Score >= gameState.targetScore) {
    endGame(gameState.p1Name);
  } else if (gameState.p2Score >= gameState.targetScore) {
    endGame(gameState.p2Name);
  }
}

/**
 * Ends the game and announces the winner.
 * @param {string} winnerName 
 */
function endGame(winnerName) {
  gameState.isActive = false;
  winnerDisplay.textContent = `🏆 Congratulations, ${winnerName}! You win the match! 🏆`;
  winnerDisplay.style.color = "#00ADB5"; // Highlight winner
  // Show a short match summary below the title
  matchSummary.textContent = `Final score: ${gameState.p1Name} ${gameState.p1Score} – ${gameState.p2Score} ${gameState.p2Name} in ${gameState.roundNumber} round(s).`;
  btnRoll.classList.add("hidden");
}

/**
 * Resets the game to the configuration screen.
 */
function resetGame() {
  gameState.isActive = false;
  gameState.p1Score = 0;
  gameState.p2Score = 0;
  gameState.roundNumber = 0;
  
  // Clear Inputs
  p1Input.value = "";
  p2Input.value = "";
  targetInput.value = 0;

  // Reset Styles
  winnerDisplay.style.color = "#F05454"; 
  winnerDisplay.textContent = "Configure a new match to begin.";
  matchSummary.textContent = "";

  // Reset dice visuals
  diceImgs[0].setAttribute("src", "dice6.png");
  diceImgs[1].setAttribute("src", "dice6.png");

  // Ensure roll button is visible but disabled until next game
  btnRoll.classList.remove("hidden");
  btnRoll.disabled = true;

  // Switch Sections
  configSection.classList.remove("hidden");
  gameSection.classList.add("hidden");
}

function updateScores() {
  p1ScoreDisplay.textContent = gameState.p1Score;
  p2ScoreDisplay.textContent = gameState.p2Score;
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
}

function hideError() {
  errorMsg.classList.add("hidden");
}

/**
 * Global keyboard shortcuts:
 * - Enter on setup form triggers Start match
 * - Space/Enter during an active game rolls the dice
 * - Escape resets back to setup
 */
function handleKeyShortcuts(event) {
  const key = event.key;

  // If config screen is visible, Enter submits the setup
  const isOnConfig = !configSection.classList.contains("hidden");
  if (isOnConfig && key === "Enter") {
    event.preventDefault();
    startGame();
    return;
  }

  // During an active game: Space or Enter to roll
  const isOnGame = !gameSection.classList.contains("hidden");
  if (isOnGame && gameState.isActive && (key === " " || key === "Enter")) {
    // Avoid triggering when focused on inputs, just in case
    if (document.activeElement === p1Input || document.activeElement === p2Input || document.activeElement === targetInput) {
      return;
    }
    event.preventDefault();
    if (!btnRoll.disabled && !btnRoll.classList.contains("hidden")) {
      rollDice();
    }
    return;
  }

  // Escape always returns to setup screen
  if (key === "Escape") {
    resetGame();
  }
}