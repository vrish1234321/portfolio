import GameControl from '@assets/js/GameEnginev1.1/essentials/GameControl.js';
import GameEnvBackground from '@assets/js/GameEnginev1.1/essentials/GameEnvBackground.js';
import Character from '@assets/js/GameEnginev1.1/essentials/Character.js';
import Npc from '@assets/js/GameEnginev1.1/essentials/Npc.js';

class CircularTrack extends GameEnvBackground {
  draw() {
    const ctx = this.gameEnv.ctx;
    const width = this.gameEnv.innerWidth;
    const height = this.gameEnv.innerHeight;
    const radius = Math.min(width, height) * 0.4;
    const laneWidth = Math.min(width, height) * 0.12;
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radius, radius, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(25, 30, 36, 0.82)';
    ctx.lineWidth = laneWidth;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radius, radius, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 14]);
    ctx.stroke();
    ctx.restore();
  }
}

function initializeRaceCar(car, data) {
  car.raceAngle = data.RACE_START_ANGLE ?? 0;
  car.raceSpeed = data.RACE_SPEED ?? 0.25;
  car.raceAspectRatio = data.pixels.width / data.pixels.height;
  car.controls = Object.fromEntries(
    Object.entries(data.CONTROLS).map(([action, key]) => [action, key.toLowerCase()])
  );
  car.raceKeysDown = new Set();
  car.lastRaceUpdate = performance.now();
  car.handleRaceKeyDown = (event) => {
    const key = event.key.toLowerCase();
    if (!Object.values(car.controls).includes(key)) return;
    car.raceKeysDown.add(key);
    if (key.startsWith('arrow')) event.preventDefault();
  };
  car.handleRaceKeyUp = (event) => car.raceKeysDown.delete(event.key.toLowerCase());
  car.clearRaceKeys = () => car.raceKeysDown.clear();
  window.addEventListener('keydown', car.handleRaceKeyDown);
  window.addEventListener('keyup', car.handleRaceKeyUp);
  window.addEventListener('blur', car.clearRaceKeys);
  car.resize();
}

function updateRaceCar(car) {
  const now = performance.now();
  if (car.gameEnv?.gameControl?.isPaused) {
    car.lastRaceUpdate = now;
    return;
  }

  const elapsed = Math.min((now - car.lastRaceUpdate) / 1000, 0.05);
  car.lastRaceUpdate = now;
  const accelerating = car.raceKeysDown.has(car.controls.accelerate);
  const braking = car.raceKeysDown.has(car.controls.brake);
  const steering = Number(car.raceKeysDown.has(car.controls.right))
    - Number(car.raceKeysDown.has(car.controls.left));
  car.raceSpeed = Math.max(
    0.1,
    Math.min(1.4, car.raceSpeed + (Number(accelerating) - Number(braking)) * elapsed * 1.2)
  );
  car.raceAngle = (
    car.raceAngle + (car.raceSpeed + steering * 1.5) * elapsed + Math.PI * 2
  ) % (Math.PI * 2);

  const width = car.gameEnv.innerWidth;
  const height = car.gameEnv.innerHeight;
  const radius = Math.min(
    Math.min(width, height) * 0.4,
    Math.min(width, height) / 2 - Math.max(car.width, car.height) / 2 - 8
  );
  car.position.x = width / 2 + Math.cos(car.raceAngle) * radius - car.width / 2;
  car.position.y = height / 2 + Math.sin(car.raceAngle) * radius - car.height / 2;
}

function drawRaceCar(car) {
  if (!car.spriteSheet || !car.spriteReady) {
    Character.prototype.draw.call(car);
    return;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  car.canvas.width = Math.max(1, Math.round(car.width * pixelRatio));
  car.canvas.height = Math.max(1, Math.round(car.height * pixelRatio));
  car.ctx.clearRect(0, 0, car.canvas.width, car.canvas.height);
  car.ctx.drawImage(
    car.spriteSheet,
    0,
    0,
    car.spriteSheet.naturalWidth,
    car.spriteSheet.naturalHeight,
    0,
    0,
    car.canvas.width,
    car.canvas.height
  );
  car.setupCanvas();
}

function removeRaceCarControls(car) {
  window.removeEventListener('keydown', car.handleRaceKeyDown);
  window.removeEventListener('keyup', car.handleRaceKeyUp);
  window.removeEventListener('blur', car.clearRaceKeys);
}

class RaceCar extends Character {
  constructor(data, gameEnv) {
    super(data, gameEnv);
    initializeRaceCar(this, data);
  }

  resize() {
    super.resize();
    if (this.raceAspectRatio) this.width = this.height * this.raceAspectRatio;
  }

  update() {
    updateRaceCar(this);
    this.draw();
    this.collisionChecks();
  }

  draw() {
    drawRaceCar(this);
  }

  destroy() {
    removeRaceCarControls(this);
    super.destroy();
  }
}

class LightningMcQueenNpc extends Npc {
  constructor(data, gameEnv) {
    super(data, gameEnv);
    initializeRaceCar(this, data);
  }

  resize() {
    super.resize();
    if (this.raceAspectRatio) this.width = this.height * this.raceAspectRatio;
  }

  update() {
    updateRaceCar(this);
    super.update();
  }

  draw() {
    drawRaceCar(this);
  }

  destroy() {
    removeRaceCarControls(this);
    super.destroy();
  }
}

class GameLevelRacing {
  static displayName = "Star Wars";

  constructor(gameEnv) {
    const path = gameEnv.path;
    this.classes = [
      {
        class: GameEnvBackground,
        data: {
          name: "HOLI Background",
          src: path + "/images/projects/gamify/HOLI.jpg"
        }
      },
      {
        class: CircularTrack,
        data: {}
      },
      {
        class: RaceCar,
        data: {
          id: "car-1",
          name: "Red Car",
          src: path + "/images/projects/gamify/MATER.png",
          SCALE_FACTOR: 10,
          INIT_POSITION: { x: 0.5, y: 0.5 },
          pixels: { width: 209, height: 242 },
          orientation: { rows: 1, columns: 1 },
          hitbox: { widthPercentage: 0.2, heightPercentage: 0.2 },
          RACE_START_ANGLE: 0,
          RACE_SPEED: 0.25,
          CONTROLS: { accelerate: 'w', brake: 's', left: 'a', right: 'd' },
          zIndex: 12
        }
      },
      {
        class: LightningMcQueenNpc,
        data: {
          id: "Lightning McQueen",
          name: "Lightning McQueen",
          greeting: "I'll train you to become a great racer like me!",
          src: path + "/images/projects/gamify/LIGHTNING-MC-QUEEN.png",
          SCALE_FACTOR: 10,
          INIT_POSITION: { x: 0.5, y: 0.5 },
          pixels: { width: 4096, height: 3364 },
          orientation: { rows: 1, columns: 1 },
          hitbox: { widthPercentage: 0.2, heightPercentage: 0.2 },
          RACE_START_ANGLE: Math.PI,
          RACE_SPEED: 0.25,
          CONTROLS: { accelerate: 'ArrowUp', brake: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
          zIndex: 12
        }
      },
    ];
  }
}

export const gameLevelClasses = [GameLevelRacing];
export { GameControl };
export default GameLevelRacing;
