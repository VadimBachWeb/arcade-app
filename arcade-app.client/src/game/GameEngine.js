import { Player, Asteroid, Star, Particle } from './Entities.js';

export class GameEngine {
  constructor(canvas, { onScoreUpdate, onGameOver }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.onScoreUpdate = onScoreUpdate;
    this.onGameOver = onGameOver;

    this.keys = {};
    this.touchDir = 0;
    this.animationId = null;
    this.isRunning = false;

    this.stars = Array.from({ length: 65 }, () => new Star(this.width, this.height, true));
    this.particles = [];
    this.asteroids = [];
    this.player = new Player(this.width, this.height);

    this.handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys[e.code] = true;
    };

    this.handleKeyUp = (e) => {
      this.keys[e.code] = false;
    };
  }

  setTouchDirection(dir) {
    this.touchDir = dir;
  }

  renderBackground() {
    const bgGrad = this.ctx.createLinearGradient(0, 0, 0, this.height);
    bgGrad.addColorStop(0, '#040714');
    bgGrad.addColorStop(0.5, '#091029');
    bgGrad.addColorStop(1, '#050816');
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Subtle nebula glow
    const nebula = this.ctx.createRadialGradient(
      this.width * 0.72,
      this.height * 0.28,
      10,
      this.width * 0.72,
      this.height * 0.28,
      200
    );
    nebula.addColorStop(0, 'rgba(139, 92, 246, 0.14)');
    nebula.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)');
    nebula.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.ctx.fillStyle = nebula;
    this.ctx.fillRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      star.update();
      star.draw(this.ctx);
    }
  }

  drawIdleScene() {
    this.renderBackground();
    this.player.draw(this.ctx);
  }

  start() {
    this.stop();
    this.player = new Player(this.width, this.height);
    this.asteroids = [];
    this.particles = [];
    this.score = 0;
    this.frame = 0;
    this.touchDir = 0;
    this.keys = {};
    this.isRunning = true;

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.loop();
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  spawnExplosion(x, y) {
    const colors = ['#f97316', '#facc15', '#38bdf8', '#ffffff'];
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4.5;
      this.particles.push(
        new Particle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          1.8 + Math.random() * 2.5,
          colors[Math.floor(Math.random() * colors.length)],
          0.025
        )
      );
    }
  }

  loop = () => {
    if (!this.isRunning) return;

    this.renderBackground();

    let moveDir = this.touchDir;
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) moveDir -= 1;
    if (this.keys['ArrowRight'] || this.keys['KeyD']) moveDir += 1;
    moveDir = Math.max(-1, Math.min(1, moveDir));

    this.player.updateMovement(moveDir);

    // Subtle thruster trail particles
    if (this.frame % 3 === 0) {
      this.particles.push(
        new Particle(
          this.player.centerX + (Math.random() - 0.5) * 6,
          this.player.y + this.player.height - 2,
          (Math.random() - 0.5) * 0.4,
          1.8 + Math.random() * 1.2,
          1.4,
          '#38bdf8',
          0.06
        )
      );
    }

    this.frame++;
    const difficultyLevel = Math.floor(this.score / 150);
    const spawnInterval = Math.max(16, 30 - difficultyLevel * 2);
    const speedBonus = Math.min(3.5, difficultyLevel * 0.35);

    if (this.frame % spawnInterval === 0) {
      this.asteroids.push(new Asteroid(this.width, speedBonus));
    }

    // Update & draw particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update();
      p.draw(this.ctx);
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    this.player.draw(this.ctx);

    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const asteroid = this.asteroids[i];
      asteroid.update();
      asteroid.draw(this.ctx);

      if (this.player.collidesWith(asteroid)) {
        this.spawnExplosion(this.player.centerX, this.player.centerY);
        for (const p of this.particles) p.draw(this.ctx);
        this.stop();
        this.onGameOver(Math.floor(this.score));
        return;
      }

      if (asteroid.y > this.height + asteroid.size) {
        this.asteroids.splice(i, 1);
        this.score += 10;
        this.onScoreUpdate(this.score);
      }
    }

    this.animationId = requestAnimationFrame(this.loop);
  };
}
