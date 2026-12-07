import { Player, Obstacle } from './Entities.js';

export class GameEngine {
  constructor(canvas, { onScoreUpdate, onGameOver }) {
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.onScoreUpdate = onScoreUpdate;
    this.onGameOver = onGameOver;

    this.keys = {};
    this.animationId = null;
    this.handleKeyDown = (e) => (this.keys[e.key] = true);
    this.handleKeyUp = (e) => (this.keys[e.key] = false);
  }

  start() {
    this.player = new Player(this.width, this.height);
    this.obstacles = [];
    this.score = 0;
    this.frame = 0;
    this.isRunning = true;

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.loop();
  }

  stop() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  loop = () => {
    if (!this.isRunning) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    if (this.keys['ArrowLeft'] || this.keys['a']) this.player.moveLeft();
    if (this.keys['ArrowRight'] || this.keys['d']) this.player.moveRight();

    this.frame++;
    if (this.frame % 30 === 0) {
      this.obstacles.push(new Obstacle(this.width));
    }

    this.player.draw(this.ctx);

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.update();
      obs.draw(this.ctx);

      if (this.player.collidesWith(obs)) {
        this.stop();
        this.onGameOver(Math.floor(this.score));
        return;
      }

      if (obs.y > this.height) {
        this.obstacles.splice(i, 1);
        this.score += 10;
        this.onScoreUpdate(this.score);
      }
    }

    this.animationId = requestAnimationFrame(this.loop);
  };
}