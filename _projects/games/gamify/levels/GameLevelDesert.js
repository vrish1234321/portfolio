import GameEnvBackground from '@assets/js/GameEnginev1.1/essentials/GameEnvBackground.js';

const REQUIRED_CLICKS = 100;
const BURST_DURATION_MS = 1200;

class GameLevelClicker {
  static displayName = 'Water Balloon';

  constructor(gameEnv) {
    this.gameEnv = gameEnv;
    this.clickCount = 0;
    this.transitionTimer = null;
    this.burstElements = [];

    this.panel = document.createElement('section');
    this.panel.setAttribute('aria-label', 'Water balloon challenge');
    Object.assign(this.panel.style, {
      position: 'absolute',
      inset: '0',
      zIndex: '1200',
      display: 'grid',
      placeItems: 'center',
      overflow: 'hidden',
      pointerEvents: 'none',
      font: 'bold 18px sans-serif'
    });

    const card = document.createElement('div');
    Object.assign(card.style, {
      display: 'grid',
      gap: '14px',
      width: 'min(360px, calc(100% - 32px))',
      padding: '24px',
      boxSizing: 'border-box',
      borderRadius: '16px',
      background: 'rgba(0, 0, 0, 0.82)',
      color: '#ffffff',
      textAlign: 'center',
      pointerEvents: 'auto'
    });

    const instructions = document.createElement('div');
    instructions.textContent = 'Click the water balloon 100 times to burst it!';

    this.status = document.createElement('div');
    this.status.setAttribute('role', 'status');
    this.status.setAttribute('aria-live', 'polite');

    this.targetButton = document.createElement('button');
    this.targetButton.type = 'button';
    this.targetButton.setAttribute('aria-label', 'Water balloon, 0 of 100 clicks');
    Object.assign(this.targetButton.style, {
      display: 'grid',
      placeItems: 'center',
      width: '160px',
      height: '160px',
      justifySelf: 'center',
      padding: '12px',
      border: '2px solid #ffffff',
      borderRadius: '50%',
      background: 'rgba(53, 174, 245, 0.2)',
      cursor: 'pointer'
    });

    this.balloonImage = document.createElement('img');
    this.balloonImage.src = `${gameEnv.path}/images/projects/gamify/water-balloon.png`;
    this.balloonImage.alt = '';
    this.balloonImage.draggable = false;
    Object.assign(this.balloonImage.style, {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      pointerEvents: 'none'
    });
    this.targetButton.appendChild(this.balloonImage);

    this._boundHandleTargetClick = this.handleTargetClick.bind(this);
    this.targetButton.addEventListener('click', this._boundHandleTargetClick);

    card.append(instructions, this.status, this.targetButton);
    this.panel.appendChild(card);
    gameEnv.container.appendChild(this.panel);

    this.classes = [
      { class: GameEnvBackground, data: { name: 'Water Balloon background' } }
    ];
    this.updateDisplay();
  }

  handleTargetClick() {
    if (this.clickCount >= REQUIRED_CLICKS) return;

    this.clickCount += 1;
    this.updateDisplay();

    if (this.clickCount === REQUIRED_CLICKS) {
      this.targetButton.disabled = true;
      this.status.textContent = 'The balloon burst! Catch all 100 droplets in Level 5!';
      this.burstIntoDroplets();
      this.transitionTimer = window.setTimeout(() => {
        const gameControl = this.gameEnv.gameControl;
        if (gameControl?.currentLevel?.gameLevel === this) {
          gameControl.endLevel();
        }
      }, BURST_DURATION_MS);
    }
  }

  updateDisplay() {
    if (this.clickCount < REQUIRED_CLICKS) {
      this.status.textContent = `Balloon clicks: ${this.clickCount} / ${REQUIRED_CLICKS}`;
      this.targetButton.setAttribute(
        'aria-label',
        `Water balloon, ${this.clickCount} of ${REQUIRED_CLICKS} clicks`
      );
    }
  }

  burstIntoDroplets() {
    const containerBounds = this.gameEnv.container.getBoundingClientRect();
    const balloonBounds = this.targetButton.getBoundingClientRect();
    const centerX = balloonBounds.left - containerBounds.left + balloonBounds.width / 2;
    const centerY = balloonBounds.top - containerBounds.top + balloonBounds.height / 2;

    for (let index = 0; index < REQUIRED_CLICKS; index += 1) {
      const angle = (index / REQUIRED_CLICKS) * Math.PI * 2;
      const distance = 80 + Math.random() * 100;
      const droplet = document.createElement('img');
      droplet.src = `${this.gameEnv.path}/images/projects/gamify/water-droplet.webp`;
      droplet.alt = '';
      droplet.draggable = false;
      Object.assign(droplet.style, {
        position: 'absolute',
        left: `${centerX}px`,
        top: `${centerY}px`,
        width: '20px',
        height: '20px',
        objectFit: 'contain',
        zIndex: '1201',
        opacity: '1',
        pointerEvents: 'none',
        transform: 'translate(-50%, -50%) scale(0.25)',
        transition: 'transform 850ms ease-out, opacity 850ms ease-out'
      });
      this.gameEnv.container.appendChild(droplet);
      this.burstElements.push(droplet);

      window.setTimeout(() => {
        droplet.style.transform =
          `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(1)`;
        droplet.style.opacity = '0';
      }, 20);
      window.setTimeout(() => droplet.remove(), 950);
    }
  }

  destroy() {
    if (this.transitionTimer !== null) {
      window.clearTimeout(this.transitionTimer);
    }
    this.targetButton.removeEventListener('click', this._boundHandleTargetClick);
    this.panel.remove();
    for (const droplet of this.burstElements) droplet.remove();
    this.burstElements = [];
  }
}

export default GameLevelClicker;
