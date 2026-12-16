import GameEnvBackground from '@assets/js/GameEnginev1.1/essentials/GameEnvBackground.js';
import Player from '@assets/js/GameEnginev1.1/essentials/Player.js';
import Barrier from '@assets/js/GameEnginev1.1/essentials/Barrier.js';
import Coin from '@assets/js/GameEnginev1.1/Coin.js';
import Enemy from '@assets/js/GameEnginev1.1/essentials/Enemy.js';

const COIN_TARGET = 35;

function createHealthWidget(groupLabel, label, top) {
  const display = document.createElement('div');
  display.setAttribute('role', 'group');
  display.setAttribute('aria-label', groupLabel);

  const title = document.createElement('div');
  title.textContent = label;
  title.style.marginBottom = '6px';

  const bar = document.createElement('div');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', label);
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');

  const fill = document.createElement('div');
  bar.appendChild(fill);
  display.append(title, bar);

  Object.assign(display.style, {
    position: 'absolute',
    top: `${top}px`,
    left: '12px',
    zIndex: '1100',
    width: 'min(150px, calc(100% - 138px))',
    padding: '10px 14px',
    boxSizing: 'border-box',
    borderRadius: '8px',
    background: 'rgba(0, 0, 0, 0.8)',
    color: '#ffffff',
    font: 'bold 16px sans-serif',
    pointerEvents: 'none'
  });
  Object.assign(bar.style, {
    height: '16px',
    overflow: 'hidden',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.25)'
  });
  Object.assign(fill.style, {
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
    background: '#35c759',
    transition: 'width 180ms ease, background-color 180ms ease'
  });

  return { display, title, bar, fill };
}

class ResettingEnemy extends Enemy {
  constructor(data, gameEnv) {
    super(data, gameEnv);
    this.resetCooldownUntil = 0;
    this.isDefeated = false;
    this.onPlayerHit = data?.onPlayerHit;
  }

  resize() {
    super.resize();
    if (!this.data?.preserveAspectRatio || !this.spriteData?.pixels?.height) return;

    this.width = this.height *
      this.spriteData.pixels.width / this.spriteData.pixels.height;
  }

  collisionChecks() {
    return this.isDefeated ? false : super.collisionChecks();
  }

  handleCollisionEvent() {
    if (performance.now() < this.resetCooldownUntil) return;

    const player = this.gameEnv.gameObjects.find((gameObject) =>
      gameObject instanceof Player ||
      String(gameObject?.id || '').toLowerCase().includes('player')
    );

    if (!player) return;
    this.resetCooldownUntil = performance.now() + 800;
    this.onPlayerHit?.();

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
    this.isLevel2 = gameEnv.gameControl?.currentLevelIndex === 1;
    this.enemyName = this.isLevel2 ? 'Vector' : 'Farquaad';
    this.gameEnv = gameEnv;
    this.hasWon = false;
    this.hasLost = false;
    this.lastSeenScore = 0;
    this.popupTimeout = null;
    this.health = 100;
    this.maxHealth = 100;
    this.damageCount = 0;
    const playerHealthWidget = createHealthWidget('Player health', 'Health', 12);
    this.healthDisplay = playerHealthWidget.display;
    this.healthBar = playerHealthWidget.bar;
    this.healthFill = playerHealthWidget.fill;
    this.updateHealthDisplay();
    gameEnv.container.appendChild(this.healthDisplay);

    this.enemyHealth = 100;
    this.enemyDamageCount = 0;
    this.hasDefeatedEnemy = false;
    const enemyHealthWidget = createHealthWidget(
      this.isLevel2 ? 'Vector health' : 'Farquaad health',
      this.enemyName,
      82
    );
    this.enemyHealthDisplay = enemyHealthWidget.display;
    this.enemyHealthLabel = enemyHealthWidget.title;
    this.enemyHealthBar = enemyHealthWidget.bar;
    this.enemyHealthFill = enemyHealthWidget.fill;
    this.updateEnemyHealthDisplay();
    gameEnv.container.appendChild(this.enemyHealthDisplay);

    this.player = null;
    this.enemy = null;
    this.paintballs = [];
    this.paintballSpeed = 700;
    this.lastPaintballTime = 0;
    this._boundHandlePaintballKeyDown = this.handlePaintballKeyDown.bind(this);
    window.addEventListener('keydown', this._boundHandlePaintballKeyDown);

    this.scoreDisplay = document.createElement('div');
    this.scoreDisplay.setAttribute('role', 'status');
    this.scoreDisplay.setAttribute('aria-live', 'polite');
    this.commentDisplay = document.createElement('div');
    this.commentDisplay.textContent = this.isLevel2
      ? `Collect ${COIN_TARGET} coins and defeat ${this.enemyName} to win. Press Space to throw water balloons!`
      : `Collect ${COIN_TARGET} coins and defeat ${this.enemyName} to win. Press Space to throw paintballs!`;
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

    this.nextLevelButton = document.createElement('button');
    this.nextLevelButton.type = 'button';
    this.nextLevelButton.textContent = `You defeated ${this.enemyName} and collected ${COIN_TARGET} coins! Click to move to the next level.`;
    this.nextLevelButton.setAttribute('aria-live', 'polite');
    this.nextLevelButton.style.display = 'none';
    Object.assign(this.nextLevelButton.style, {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: '1102',
      maxWidth: 'min(440px, calc(100% - 24px))',
      padding: '16px 22px',
      border: '2px solid #ffffff',
      borderRadius: '12px',
      background: 'rgba(20, 100, 40, 0.96)',
      color: '#ffffff',
      font: 'bold 20px sans-serif',
      lineHeight: '1.4',
      textAlign: 'center',
      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45)',
      cursor: 'pointer'
    });
    this._boundHandleNextLevelClick = this.handleNextLevelClick.bind(this);
    this.nextLevelButton.addEventListener('click', this._boundHandleNextLevelClick);
    gameEnv.container.appendChild(this.nextLevelButton);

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
      greeting: this.isLevel2
        ? "I'm Vector! Lord Farquaad might go easy with you but I won't :) !"
        : "I'm Lord Farquaad! I won't let you collect all the coins so easily :) !",
      src: this.isLevel2
        ? `${path}/images/projects/gamify/vectorwithmoon.png`
        : `${path}/images/projects/gamify/lord-farquaad.png`,
      SCALE_FACTOR: this.isLevel2 ? 5 : 8,
      ANIMATION_RATE: 25,
      preserveAspectRatio: this.isLevel2,
      INIT_POSITION: { x: 570, y: 380 },
      pixels: this.isLevel2
        ? { width: 968, height: 635 }
        : { width: 247, height: 334 },
      orientation: { rows: 1, columns: 1 },
      down: { row: 0, start: 0, columns: 1 },
      left: { row: 0, start: 0, columns: 1 },
      right: { row: 0, start: 0, columns: 1 },
      hitbox: { widthPercentage: 0.4, heightPercentage: 0.4 },
      walkingArea: this.isLevel2
        ? { xMin: 0, xMax: gameEnv.innerWidth, yMin: 0, yMax: gameEnv.innerHeight }
        : { xMin: 500, xMax: 900, yMin: 300, yMax: 500 },
      speed: 1,
      direction: { x: 1, y: 0 },
      onPlayerHit: () => this.takeDamage()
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
          name: this.isLevel2 ? "Vector World" : "Alien Planet",
          src: `${path}/images/projects/gamify/HOLI.jpg`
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

  initialize() {
    this.player = this.gameEnv.gameObjects.find((gameObject) => gameObject instanceof Player);
    this.enemy = this.gameEnv.gameObjects.find((gameObject) => gameObject instanceof ResettingEnemy);

    if (!this.player || !this.enemy) {
      throw new Error(`The platform level needs both a player and ${this.enemyName} enemy.`);
    }
  }

  update() {
    this.updatePaintballs();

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

    if (!this.hasWon && !this.hasLost && coinsCollected >= COIN_TARGET) {
      if (this.hasDefeatedEnemy) {
        this.hasWon = true;
        this.commentDisplay.textContent = 'Victory! Click the message to move to the next level.';
        this.scoreDisplay.style.background = 'rgba(20, 100, 40, 0.95)';
        this.nextLevelButton.style.display = 'block';
        this.gameEnv.gameControl.pause();
      } else {
        this.commentDisplay.textContent = `All coins collected! Defeat ${this.enemyName} to win.`;
      }
    }
  }

  handleNextLevelClick(event) {
    event.stopPropagation();
    if (!this.hasWon || this.nextLevelButton.disabled) return;

    this.nextLevelButton.disabled = true;
    this.gameEnv.gameControl.resume();
    this.gameEnv.gameControl.endLevel();
  }

  updateHealthDisplay() {
    this.healthBar.setAttribute('aria-valuenow', String(this.health));
    this.healthFill.style.width = `${this.health}%`;
    this.healthFill.style.background = this.health <= 30
      ? '#ff453a'
      : this.health <= 60
        ? '#ff9f0a'
        : '#35c759';
  }

  updateEnemyHealthDisplay() {
    this.enemyHealthBar.setAttribute('aria-valuenow', String(this.enemyHealth));
    this.enemyHealthFill.style.width = `${this.enemyHealth}%`;
    this.enemyHealthFill.style.background = this.enemyHealth <= 30
      ? '#ff453a'
      : this.enemyHealth <= 60
        ? '#ff9f0a'
        : '#35c759';
  }

  handlePaintballKeyDown(event) {
    if (event.code !== 'Space') return;

    const editing = event.target?.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || '');
    if (editing || this.gameEnv.gameControl.isPaused) return;

    event.preventDefault();
    if (
      event.repeat ||
      this.hasWon ||
      this.hasLost ||
      this.hasDefeatedEnemy ||
      performance.now() - this.lastPaintballTime < 350
    ) {
      return;
    }

    this.lastPaintballTime = performance.now();
    this.throwPaintball();
  }

  throwPaintball() {
    if (!this.player || !this.enemy) return;

    const x = this.player.position.x + this.player.width / 2;
    const y = this.player.position.y + this.player.height / 2;
    const paintball = document.createElement('div');
    Object.assign(paintball.style, this.isLevel2 ? {
      position: 'absolute',
      left: `${x - 10}px`,
      top: `${y - 10}px`,
      width: '20px',
      height: '20px',
      boxSizing: 'border-box',
      border: '2px solid #9ddcff',
      borderRadius: '50% 50% 55% 55%',
      background: '#35aef5',
      boxShadow: 'inset -4px -4px 6px rgba(0, 90, 170, 0.45), 0 0 8px rgba(53, 174, 245, 0.75)',
      zIndex: '1001',
      pointerEvents: 'none'
    } : {
      position: 'absolute',
      left: `${x - 7}px`,
      top: `${y - 7}px`,
      width: '14px',
      height: '14px',
      boxSizing: 'border-box',
      border: '2px solid #ffffff',
      borderRadius: '50%',
      background: '#ff3b30',
      boxShadow: '0 0 8px rgba(255, 59, 48, 0.9)',
      zIndex: '1001',
      pointerEvents: 'none'
    });
    this.gameEnv.container.appendChild(paintball);

    this.paintballs.push({
      element: paintball,
      x,
      y,
      radius: this.isLevel2 ? 10 : 7,
      direction: this.enemy.position.x + this.enemy.width / 2 < x ? -1 : 1,
      lastUpdatedAt: performance.now()
    });
  }

  updatePaintballs() {
    if (this.hasDefeatedEnemy) return;

    const now = performance.now();
    const remainingPaintballs = [];

    for (const paintball of this.paintballs) {
      const deltaSeconds = Math.min((now - paintball.lastUpdatedAt) / 1000, 0.05);
      paintball.lastUpdatedAt = now;
      paintball.x += this.paintballSpeed * paintball.direction * deltaSeconds;

      const enemyLeft = this.enemy.position.x +
        this.enemy.width * (this.enemy.hitbox?.widthPercentage || 0) / 2;
      const enemyRight = this.enemy.position.x + this.enemy.width -
        this.enemy.width * (this.enemy.hitbox?.widthPercentage || 0) / 2;
      const enemyTop = this.enemy.position.y +
        this.enemy.height * (this.enemy.hitbox?.heightPercentage || 0) / 2;
      const enemyBottom = this.enemy.position.y + this.enemy.height -
        this.enemy.height * (this.enemy.hitbox?.heightPercentage || 0) / 2;
      const hit = paintball.x + paintball.radius >= enemyLeft &&
        paintball.x - paintball.radius <= enemyRight &&
        paintball.y + paintball.radius >= enemyTop &&
        paintball.y - paintball.radius <= enemyBottom;

      if (hit) {
        paintball.element.remove();
        const hitEnemy = this.enemy;
        this.takeEnemyDamage();
        if (this.enemy !== hitEnemy || this.hasDefeatedEnemy) {
          for (const activePaintball of this.paintballs) {
            activePaintball.element.remove();
          }
          this.paintballs = [];
          return;
        }
        continue;
      }

      if (paintball.x + paintball.radius < 0 ||
        paintball.x - paintball.radius > this.gameEnv.innerWidth) {
        paintball.element.remove();
        continue;
      }

      paintball.element.style.left = `${paintball.x - paintball.radius}px`;
      remainingPaintballs.push(paintball);
    }

    this.paintballs = remainingPaintballs;
  }

  takeEnemyDamage() {
    if (this.hasDefeatedEnemy) return;

    this.enemyDamageCount = Math.min(12, this.enemyDamageCount + 1);
    this.enemyHealth = this.maxHealth * (1 - this.enemyDamageCount / 12);
    this.updateEnemyHealthDisplay();

    if (this.enemyHealth === 0) {
      this.enemy.isDefeated = true;
      this.enemy.canvas.style.opacity = '0.35';

      this.hasDefeatedEnemy = true;
      this.enemyHealthLabel.textContent = `${this.enemyName} defeated`;
      this.commentDisplay.textContent = `${this.enemyName} defeated! Keep collecting coins to win.`;
    }
  }

  takeDamage() {
    if (this.hasLost || this.hasWon || this.hasDefeatedEnemy) return;

    this.damageCount = Math.min(12, this.damageCount + 1);
    this.health = this.maxHealth * (1 - this.damageCount / 12);
    this.updateHealthDisplay();

    if (this.health === 0) {
      this.hasLost = true;
      this.commentDisplay.textContent = `Game over! ${this.enemyName} got you.`;
      this.scorePopup.textContent = 'Game over! You ran out of health.';
      this.scorePopup.style.background = 'rgba(180, 0, 0, 0.95)';
      this.scorePopup.style.display = 'block';
      this.gameEnv.gameControl.pause();
    }
  }

  destroy() {
    clearTimeout(this.popupTimeout);
    window.removeEventListener('keydown', this._boundHandlePaintballKeyDown);
    for (const paintball of this.paintballs) {
      paintball.element.remove();
    }
    this.paintballs = [];
    this.healthDisplay.remove();
    this.enemyHealthDisplay.remove();
    this.scoreDisplay.remove();
    this.scorePopup.remove();
    this.nextLevelButton.removeEventListener('click', this._boundHandleNextLevelClick);
    this.nextLevelButton.remove();
  }
}

export default GameLevelPlatform;
