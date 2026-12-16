import GameEnvBackground from '@assets/js/GameEnginev1.1/essentials/GameEnvBackground.js';
import Player from '@assets/js/GameEnginev1.1/essentials/Player.js';
import Npc from '@assets/js/GameEnginev1.1/essentials/Npc.js';
import Enemy from '@assets/js/GameEnginev1.1/essentials/Enemy.js';
import Coin from '@assets/js/GameEnginev1.1/Coin.js';
import GameControl from '@assets/js/GameEnginev1.1/essentials/GameControl.js';
import GameLevelStarWars from './GameLevelStarWars.js';

const COIN_TARGET = 50;
const MAX_HEALTH = 100;

function createHealthWidget(groupLabel, label, top, align = 'left') {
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
  bar.setAttribute('aria-valuemax', String(MAX_HEALTH));

  const fill = document.createElement('div');
  bar.appendChild(fill);
  display.append(title, bar);

  Object.assign(display.style, {
    position: 'absolute',
    top: `${top}px`,
    left: align === 'left' ? '12px' : 'auto',
    right: align === 'right' ? '12px' : 'auto',
    zIndex: '1200',
    width: 'min(155px, calc(50% - 20px))',
    padding: '8px 10px',
    boxSizing: 'border-box',
    borderRadius: '8px',
    background: 'rgba(0, 0, 0, 0.8)',
    color: '#ffffff',
    font: 'bold 14px sans-serif',
    pointerEvents: 'none'
  });
  Object.assign(bar.style, {
    height: '12px',
    overflow: 'hidden',
    borderRadius: '6px',
    background: 'rgba(255, 255, 255, 0.25)'
  });
  Object.assign(fill.style, {
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
    background: '#35c759',
    transition: 'width 180ms ease, background-color 180ms ease'
  });

  return { display, bar, fill };
}

function updateHealthWidget(widget, health) {
  widget.bar.setAttribute('aria-valuenow', String(health));
  widget.fill.style.width = `${health}%`;
  widget.fill.style.background = health <= 30
    ? '#ff453a'
    : health <= 60
      ? '#ff9f0a'
      : '#35c759';
}

class PatrolEnemy extends Enemy {
  constructor(data, gameEnv) {
    super(data, gameEnv);
    this.health = MAX_HEALTH;
    this.isDefeated = false;
    this.onPlayerHit = data?.onPlayerHit;
    this.movementPattern = data?.movementPattern;
    this.patrolDirection = data?.patrolDirection ?? 1;
    this.orbitAngle = 0;
    this.orbitRadius = data?.orbitRadius ?? 60;
    this.orbitCenter = {
      x: this.position.x + this.width / 2,
      y: this.position.y + this.height / 2
    };
  }

  patrol() {
    if (this.isDefeated) return;

    if (this.movementPattern === 'circle') {
      this.orbitAngle += this.speed / 50;
      this.position.x = this.orbitCenter.x +
        Math.cos(this.orbitAngle) * this.orbitRadius - this.width / 2;
      this.position.y = this.orbitCenter.y +
        Math.sin(this.orbitAngle) * this.orbitRadius - this.height / 2;
      return;
    }

    if (this.movementPattern === 'horizontal') {
      this.position.x += this.patrolDirection * this.speed;
      if (this.position.x <= this.walkingArea.xMin ||
          this.position.x + this.width >= this.walkingArea.xMax) {
        this.patrolDirection *= -1;
      }
      this.direction = this.patrolDirection < 0 ? 'left' : 'right';
      return;
    }

    if (this.movementPattern === 'vertical') {
      this.position.y += this.patrolDirection * this.speed;
      if (this.position.y <= this.walkingArea.yMin ||
          this.position.y + this.height >= this.walkingArea.yMax) {
        this.patrolDirection *= -1;
      }
    }
  }

  collisionChecks() {
    return this.isDefeated ? false : super.collisionChecks();
  }

  handleCollisionEvent() {
    if (!this.isDefeated) this.onPlayerHit?.();
  }
}

class GameLevelWater {
  constructor(gameEnv) {
    console.log("Initializing GameLevelWater...");
    
    // Store the game environment reference
    this.gameEnv = gameEnv;
    this.coinsAtStart = Number(gameEnv.stats?.coinsCollected) || 0;
    this.hasReachedCoinTarget = false;
    this.hasLost = false;
    this.playerHealth = MAX_HEALTH;
    this.nextPlayerDamageAt = 0;
    this.paintballs = [];
    this.paintballSpeed = 700;
    this.lastPaintballTime = 0;
    this.lastWaterBalloonTime = 0;
    this.playerHealthWidget = createHealthWidget('Player health', 'Rishika', 12);
    gameEnv.container.appendChild(this.playerHealthWidget.display);
    this._boundHandlePaintballKeyDown = this.handlePaintballKeyDown.bind(this);
    window.addEventListener('keydown', this._boundHandlePaintballKeyDown);

    this.coinDisplay = document.createElement('div');
    this.coinDisplay.setAttribute('role', 'status');
    this.coinDisplay.setAttribute('aria-live', 'polite');
    Object.assign(this.coinDisplay.style, {
      position: 'absolute',
      top: '72px',
      left: '12px',
      zIndex: '1200',
      padding: '10px 14px',
      borderRadius: '8px',
      background: 'rgba(0, 0, 0, 0.8)',
      color: '#ffffff',
      font: 'bold 16px sans-serif',
      pointerEvents: 'none'
    });
    gameEnv.container.appendChild(this.coinDisplay);
    this.coinDisplay.textContent = 'Press Space for paintballs; press B for water balloons.';

    let width = gameEnv.innerWidth;
    let height = gameEnv.innerHeight;
    let path = gameEnv.path;

    // Background data
    const image_src_water = path + "/images/projects/gamify/HOLI.jpg";
    const image_data_water = {
        id: 'Water',
        src: image_src_water,
        pixels: {height: 597, width: 340}
    };

    const sprite_data_player = {
      id: 'Player',
      name: 'RISHIKA',
      greeting: 'Hi, I am Rishika!',
      src: path + "/images/projects/gamify/rishika-enemy.png",
      SCALE_FACTOR: 6,
      STEP_FACTOR: 800,
      ANIMATION_RATE: 20,
        GRAVITY: true,
      INIT_POSITION: { x: 80, y: height * 0.58 },
      pixels: { height: 484, width: 520 },
      orientation: { rows: 1, columns: 1 },
      down: { row: 0, start: 0, columns: 1 },
      left: { row: 0, start: 0, columns: 1 },
      right: { row: 0, start: 0, columns: 1 },
      up: { row: 0, start: 0, columns: 1 },
        hitbox: { widthPercentage: 0.45, heightPercentage: 0.2 },
        keypress: { up: 87, left: 65, down: 83, right: 68 } // W, A, S, D
    };

    // NPC Data for Byte Nomad (Smaller Version)
    const sprite_src_nomad = path + "/images/projects/gamify/water/animwizard.png"; // be sure to include the path
    const sprite_data_nomad = {
        id: 'JavaWorld',
        greeting: "Hi I am Java Portal.  Leave this world and go on a Java adventure!",
        src: sprite_src_nomad,
        SCALE_FACTOR: 10,  // Adjust this based on your scaling needs
        ANIMATION_RATE: 100,
        pixels: {height: 307, width: 813},
        INIT_POSITION: { x: (width * 3 / 4), y: (height * 1 / 4)},
        orientation: {rows: 3, columns: 7 },
        down: {row: 1, start: 0, columns: 6 },  // This is the stationary npc, down is default 
        hitbox: { widthPercentage: 0.1, heightPercentage: 0.2 },
        /* Interact function
        *  This function is called when the player interacts with the NPC
        *  It pauses the main game, creates a new GameControl instance with the StarWars level,
        */
        interact: function() {
          // Set a primary game reference from the game environment
          let primaryGame = gameEnv.gameControl;
          // Define the game in game level
          let levelArray = [GameLevelStarWars];
          // Define a new GameControl instance with the StarWars level
          let gameInGame = new GameControl(path,levelArray);
          // Pause the primary game 
          primaryGame.pause();
          // Start the game in game
          gameInGame.start();
          // Setup "callback" function to allow transition from game in gaame to the underlying game
          gameInGame.gameOver = function() {
            // Call .resume on primary game
            primaryGame.resume();
          }
        }
      };

    const enemySprites = [
      {
        id: 'Vector',
        greeting: 'Lets see if you could defeat us now.',
        src: path + "/images/projects/gamify/vectorwithmoon.png",
        pixels: { width: 968, height: 635 },
        SCALE_FACTOR: 6,
        INIT_POSITION: { x: width * 0.18, y: height * 0.28 },
        movementPattern: 'horizontal',
        speed: 1.8,
        walkingArea: { xMin: 0, xMax: width, yMin: 0, yMax: height }
      },
      {
        id: 'Lord Farquaad',
        greeting: 'Muhahahahahahhaaha.',
        src: path + "/images/projects/gamify/lord-farquaad.png",
        pixels: { width: 247, height: 334 },
        SCALE_FACTOR: 7,
        INIT_POSITION: { x: width * 0.76, y: height * 0.25 },
        movementPattern: 'vertical',
        speed: 1.3,
        walkingArea: { xMin: 0, xMax: width, yMin: 0, yMax: height }
      },
      {
        id: 'Shrek',
        greeting: 'I am Shrek, The TUFFEST Ogre in the swamp.',
        src: path + "/images/projects/gamify/Shrek.png",
        pixels: { width: 706, height: 427 },
        SCALE_FACTOR: 7,
        INIT_POSITION: { x: width * 0.45, y: height * 0.58 },
        movementPattern: 'circle',
        orbitRadius: 65,
        speed: 1.2,
        walkingArea: { xMin: 0, xMax: width, yMin: 0, yMax: height }
      }
    ];
    this.enemyHealthWidgets = new Map();
    enemySprites.forEach((enemy, index) => {
      const widget = createHealthWidget(
        `${enemy.id} health`,
        enemy.id,
        12 + index * 54,
        'right'
      );
      this.enemyHealthWidgets.set(enemy.id, widget);
      gameEnv.container.appendChild(widget.display);
    });

    const coinPositions = [
      { x: 0.10, y: 0.25 }, { x: 0.28, y: 0.25 },
      { x: 0.46, y: 0.25 }, { x: 0.64, y: 0.25 },
      { x: 0.82, y: 0.25 }, { x: 0.10, y: 0.48 },
      { x: 0.28, y: 0.48 }, { x: 0.46, y: 0.48 },
      { x: 0.64, y: 0.48 }, { x: 0.82, y: 0.48 }
    ];

    this.classes = [      
      { class: GameEnvBackground, data: image_data_water },
      { class: Player, data: sprite_data_player },
      { class: Npc, data: sprite_data_nomad },
      ...enemySprites.map((data) => ({
        class: PatrolEnemy,
        data: { ...data, onPlayerHit: () => this.takePlayerDamage() }
      })),
      ...coinPositions.map((position, index) => ({
        class: Coin,
        data: {
          id: `water-coin-${index + 1}`,
          INIT_POSITION: { x: position.x * width, y: position.y * height },
          SCALE_FACTOR: 18,
          value: 1
        }
      }))
    ];
  }

  update() {
    this.updatePaintballs();

    const collected = Math.max(
      0,
      (Number(this.gameEnv.stats?.coinsCollected) || 0) - this.coinsAtStart
    );
    this.coinDisplay.textContent =
      `Coins: ${collected} / ${COIN_TARGET} | Space: paintball | B: water balloon`;

    if (!this.hasReachedCoinTarget && collected >= COIN_TARGET) {
      this.hasReachedCoinTarget = true;
      this.coinDisplay.textContent = `Target reached: ${collected} coins`;
      this.gameEnv.gameControl.pause();
    }
  }

  handlePaintballKeyDown(event) {
    const editing = event.target?.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || '');
    if (editing || this.gameEnv.gameControl?.isPaused || event.repeat ||
      this.hasLost || this.hasReachedCoinTarget) return;

    if (event.code === 'Space') {
      event.preventDefault();
      if (performance.now() - this.lastPaintballTime < 350) return;
      this.lastPaintballTime = performance.now();
      this.throwProjectile('paintball');
    } else if (event.code === 'KeyB') {
      event.preventDefault();
      if (performance.now() - this.lastWaterBalloonTime < 350) return;
      this.lastWaterBalloonTime = performance.now();
      this.throwProjectile('water-balloon');
    }
  }

  throwPaintball() {
    this.throwProjectile('paintball');
  }

  throwProjectile(type) {
    const player = this.gameEnv.gameObjects.find((gameObject) =>
      gameObject instanceof Player
    );
    if (!player) return;

    const x = player.position.x + player.width / 2;
    const y = player.position.y + player.height / 2;
    const element = document.createElement('div');
    Object.assign(element.style, type === 'water-balloon' ? {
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
      zIndex: '1100',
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
      zIndex: '1100',
      pointerEvents: 'none'
    });
    this.gameEnv.container.appendChild(element);
    this.paintballs.push({
      element,
      x,
      y,
      radius: type === 'water-balloon' ? 10 : 7,
      direction: String(player.direction).toLowerCase().includes('left') ? -1 : 1,
      lastUpdatedAt: performance.now()
    });
  }

  updatePaintballs() {
    const now = performance.now();
    const remaining = [];

    for (const paintball of this.paintballs) {
      const deltaSeconds = Math.min((now - paintball.lastUpdatedAt) / 1000, 0.05);
      paintball.lastUpdatedAt = now;
      paintball.x += this.paintballSpeed * paintball.direction * deltaSeconds;

      const hitEnemy = this.gameEnv.gameObjects.find((gameObject) => {
        if (!(gameObject instanceof PatrolEnemy) || gameObject.isDefeated) return false;
        const hitLeft = gameObject.position.x + gameObject.width *
          (gameObject.hitbox?.widthPercentage || 0) / 2;
        const hitRight = gameObject.position.x + gameObject.width - gameObject.width *
          (gameObject.hitbox?.widthPercentage || 0) / 2;
        const hitTop = gameObject.position.y + gameObject.height *
          (gameObject.hitbox?.heightPercentage || 0) / 2;
        const hitBottom = gameObject.position.y + gameObject.height - gameObject.height *
          (gameObject.hitbox?.heightPercentage || 0) / 2;
        return paintball.x + paintball.radius >= hitLeft &&
          paintball.x - paintball.radius <= hitRight &&
          paintball.y + paintball.radius >= hitTop &&
          paintball.y - paintball.radius <= hitBottom;
      });

      if (hitEnemy) {
        paintball.element.remove();
        hitEnemy.health = Math.max(0, hitEnemy.health - 10);
        updateHealthWidget(
          this.enemyHealthWidgets.get(hitEnemy.spriteData?.id || hitEnemy.id),
          hitEnemy.health
        );
        if (hitEnemy.health === 0) {
          hitEnemy.isDefeated = true;
          hitEnemy.canvas.style.opacity = '0.35';
        }
        continue;
      }

      if (paintball.x + paintball.radius < 0 ||
        paintball.x - paintball.radius > this.gameEnv.innerWidth) {
        paintball.element.remove();
        continue;
      }

      paintball.element.style.left = `${paintball.x - paintball.radius}px`;
      remaining.push(paintball);
    }

    this.paintballs = remaining;
  }

  takePlayerDamage() {
    const now = performance.now();
    if (this.hasLost || this.hasReachedCoinTarget || now < this.nextPlayerDamageAt) return;

    this.nextPlayerDamageAt = now + 800;
    this.playerHealth = Math.max(0, this.playerHealth - 10);
    updateHealthWidget(this.playerHealthWidget, this.playerHealth);

    if (this.playerHealth === 0) {
      this.hasLost = true;
      this.coinDisplay.textContent = 'Game over! Rishika ran out of health.';
      this.gameEnv.gameControl.pause();
    }
  }

  destroy() {
    window.removeEventListener('keydown', this._boundHandlePaintballKeyDown);
    for (const paintball of this.paintballs) paintball.element.remove();
    this.paintballs = [];
    this.playerHealthWidget.display.remove();
    for (const widget of this.enemyHealthWidgets.values()) widget.display.remove();
    this.coinDisplay.remove();
  }
}

export default GameLevelWater;