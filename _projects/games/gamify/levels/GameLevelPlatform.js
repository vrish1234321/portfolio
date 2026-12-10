import GameEnvBackground from '@assets/js/GameEnginev1.1/essentials/GameEnvBackground.js';
import Player from '@assets/js/GameEnginev1.1/essentials/Player.js';
import Barrier from '@assets/js/GameEnginev1.1/essentials/Barrier.js';
import Coin from '@assets/js/GameEnginev1.1/Coin.js';
import Enemy from '@assets/js/GameEnginev1.1/essentials/Enemy.js';

const COIN_TARGET = 55;

class ResettingEnemy extends Enemy {
  constructor(data, gameEnv) {
    super(data, gameEnv);
    this.resetCooldownUntil = 0;
  }

  handleCollisionEvent() {
    if (performance.now() < this.resetCooldownUntil) return;
    this.resetCooldownUntil = performance.now() + 800;

    const player = this.gameEnv.gameObjects.find((gameObject) =>
      gameObject instanceof Player ||
      String(gameObject?.id || '').toLowerCase().includes('player')
    );

    if (!player) return;

    const initPosition = player.spriteData?.INIT_POSITION || { x: 80, y: 300 };
    const isPercentage = initPosition.x >= 0 && initPosition.x <= 1 &&
      initPosition.y >= 0 && initPosition.y <= 1;

    player.position.x = isPercentage
      ? initPosition.x * this.gameEnv.innerWidth
      : initPosition.x;
    player.position.y = isPercentage
      ? initPosition.y * this.gameEnv.innerHeight
      : initPosition.y;
    player.velocity.x = 0;
    player.velocity.y = 0;
    player.pressedKeys = {};
  }
}

class GameLevelPlatform {
  static displayName = "Rishika Platformer";

  constructor(gameEnv) {
    const path = gameEnv.path;
    this.gameEnv = gameEnv;
    this.hasWon = false;
    this.lastSeenScore = 0;
    this.popupTimeout = null;
    this.scoreDisplay = document.createElement('div');
    this.scoreDisplay.setAttribute('role', 'status');
    this.scoreDisplay.setAttribute('aria-live', 'polite');
    this.commentDisplay = document.createElement('div');
    this.commentDisplay.textContent = `Collect ${COIN_TARGET} coins to win and for that, you should stay away from Lord Farquaad!`;
    this.commentDisplay.style.font = '14px sans-serif';
    this.commentDisplay.style.marginBottom = '4px';
    this.scoreValue = document.createElement('div');
    this.scoreValue.textContent = `Coins: 0 / ${COIN_TARGET}`;
    this.scoreDisplay.append(this.commentDisplay, this.scoreValue);
    Object.assign(this.scoreDisplay.style, {
      position: 'absolute',
      top: '12px',
      right: '12px',
      zIndex: '1000',
      padding: '10px 14px',
      boxSizing: 'border-box',
      maxWidth: 'min(420px, calc(100% - 24px))',
      borderRadius: '8px',
      background: 'rgba(0, 0, 0, 0.8)',
      color: '#ffffff',
      font: 'bold 18px sans-serif',
      pointerEvents: 'none'
    });
    gameEnv.container.appendChild(this.scoreDisplay);

    this.scorePopup = document.createElement('div');
    this.scorePopup.setAttribute('role', 'status');
    this.scorePopup.setAttribute('aria-live', 'polite');
    this.scorePopup.style.display = 'none';
    Object.assign(this.scorePopup.style, {
      position: 'absolute',
      top: '72px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '1001',
      padding: '12px 20px',
      borderRadius: '12px',
      background: 'rgba(255, 215, 0, 0.95)',
      color: '#222222',
      font: 'bold 24px sans-serif',
      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
      pointerEvents: 'none'
    });
    gameEnv.container.appendChild(this.scorePopup);

    const player = {
      id: "Player",
      name: "RISHIKA",
      greeting: "Collect every coin and do not go near the enemy!",
      src: `${path}/images/projects/gamify/rishika-enemy.png`,
      SCALE_FACTOR:6,
      STEP_FACTOR: 800,
      ANIMATION_RATE: 20,
      GRAVITY: true,
      INIT_POSITION: { x: 80, y: 300 },
      pixels: { width: 520, height: 484 },
      orientation: { rows: 1, columns: 1 },
      down: { row: 0, start: 0, columns: 1 },
      left: { row: 0, start: 0, columns: 1 },
      right: { row: 0, start: 0, columns: 1 },
      up: { row: 0, start: 0, columns: 1 },
      hitbox: { widthPercentage: 0.45, heightPercentage: 0.2 },
      keypress: { up: 87, left: 65, down: 83, right: 68 }
    };

    const enemy = {
      id: "Alien",
      greeting: "I'm Lord Farquaad! I won't let you collect all the coins so easily :) !",
      src: `${path}/images/projects/gamify/lord-farquaad.png`,
      SCALE_FACTOR: 8,
      ANIMATION_RATE: 25,
      INIT_POSITION: { x: 600, y: 380 },
      pixels: { width: 247, height: 334 },
      orientation: { rows: 1, columns: 1 },
      down: { row: 0, start: 0, columns: 1 },
      left: { row: 0, start: 0, columns: 1 },
      right: { row: 0, start: 0, columns: 1 },
      hitbox: { widthPercentage: 0.4, heightPercentage: 0.4 },
      walkingArea: { xMin: 500, xMax: 900, yMin: 300, yMax: 500 },
      speed: 1,
      direction: { x: 1, y: 0 }
    };

    const coinPositions = [
      { x: 0.12, y: 0.30 },
      { x: 0.28, y: 0.30 },
      { x: 0.44, y: 0.20 },
      { x: 0.60, y: 0.30 },
      { x: 0.76, y: 0.20 }
    ];

    this.classes = [
      {
        class: GameEnvBackground,
        data: {
          name: "Alien Planet",
          src: `${path}/images/projects/gamify/download.jpg`
        }
      },
      {
        class: Barrier,
        data: { id: "floor", x: 0, y: 0.92, width: 1, height: 0.08, visible: false }
      },
      {
        class: Barrier,
        data: { id: "platform-1", x: 0.08, y: 0.62, width: 0.24, height: 0.05, color: "rgba(120, 72, 32, 0.9)" }
      },
      {
        class: Barrier,
        data: { id: "platform-2", x: 0.38, y: 0.48, width: 0.24, height: 0.05, color: "rgba(120, 72, 32, 0.9)" }
      },
      {
        class: Barrier,
        data: { id: "platform-3", x: 0.68, y: 0.62, width: 0.24, height: 0.05, color: "rgba(120, 72, 32, 0.9)" }
      },
      { class: Player, data: player },
      { class: ResettingEnemy, data: enemy },
      ...coinPositions.map((position, index) => ({
        class: Coin,
        data: {
          id: `coin-${index + 1}`,
          INIT_POSITION: { x: position.x * gameEnv.innerWidth, y: position.y * gameEnv.innerHeight },
          SCALE_FACTOR: 18,
          value: 1
        }
      }))
    ];
  }

  update() {
    const coinsCollected = Number(this.gameEnv.stats.coinsCollected) || 0;
    this.scoreValue.textContent = this.hasWon
      ? `You win! Coins: ${coinsCollected}`
      : `Coins: ${coinsCollected} / ${COIN_TARGET}`;

    if (coinsCollected > this.lastSeenScore) {
      const coinsGained = coinsCollected - this.lastSeenScore;
      this.lastSeenScore = coinsCollected;
      this.scorePopup.textContent = `+${coinsGained} coin${coinsGained === 1 ? '' : 's'}! Score: ${coinsCollected} / ${COIN_TARGET}`;
      this.scorePopup.style.display = 'block';
      clearTimeout(this.popupTimeout);
      this.popupTimeout = setTimeout(() => {
        this.scorePopup.style.display = 'none';
        this.popupTimeout = null;
      }, 1200);
    }

    if (!this.hasWon && coinsCollected >= COIN_TARGET) {
      this.hasWon = true;
      this.commentDisplay.textContent = 'You win! Great job!';
      this.scoreDisplay.style.background = 'rgba(20, 100, 40, 0.95)';
      this.gameEnv.gameControl.pause();
    }
  }

  destroy() {
    clearTimeout(this.popupTimeout);
    this.scoreDisplay.remove();
    this.scorePopup.remove();
  }
}

export default GameLevelPlatform;
