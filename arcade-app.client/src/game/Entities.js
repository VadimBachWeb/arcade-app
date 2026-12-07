// Базовый класс для всех объектов на экране
export class GameObject {
  constructor(x, y, width, height, color) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  collidesWith(other) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }
}

export class Player extends GameObject {
  constructor(canvasWidth, canvasHeight) {
    super(canvasWidth / 2 - 20, canvasHeight - 50, 40, 40, '#4c8dff');
    this.speed = 6;
    this.canvasWidth = canvasWidth;
  }

  moveLeft() {
    this.x = Math.max(0, this.x - this.speed);
  }

  moveRight() {
    this.x = Math.min(this.canvasWidth - this.width, this.x + this.speed);
  }
}

export class Obstacle extends GameObject {
  constructor(canvasWidth) {
    const size = 25 + Math.random() * 25;
    const x = Math.random() * (canvasWidth - size);
    super(x, -size, size, size, '#dc3545');
    this.speed = 3 + Math.random() * 4;
  }

  update() {
    this.y += this.speed;
  }
}