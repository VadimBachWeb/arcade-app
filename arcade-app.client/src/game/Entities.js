export class Star {
  constructor(canvasWidth, canvasHeight, randomY = true) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.reset(randomY);
  }

  reset(randomY = false) {
    const layer = Math.random();
    this.x = Math.random() * this.canvasWidth;
    this.y = randomY ? Math.random() * this.canvasHeight : -4;
    this.size = layer < 0.6 ? 1 : layer < 0.9 ? 1.6 : 2.3;
    this.speed = layer < 0.6 ? 0.5 : layer < 0.9 ? 1.2 : 2.2;
    this.alpha = 0.35 + Math.random() * 0.65;
    this.twinkleSpeed = 0.02 + Math.random() * 0.04;
    this.phase = Math.random() * Math.PI * 2;
    this.tint = layer > 0.85 ? '#a5f3fc' : layer > 0.7 ? '#ddd6fe' : '#ffffff';
  }

  update() {
    this.y += this.speed;
    this.phase += this.twinkleSpeed;
    if (this.y > this.canvasHeight + 4) {
      this.reset(false);
    }
  }

  draw(ctx) {
    const currentAlpha = this.alpha * (0.7 + 0.3 * Math.sin(this.phase));
    ctx.save();
    ctx.globalAlpha = currentAlpha;
    ctx.fillStyle = this.tint;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class Particle {
  constructor(x, y, vx, vy, radius, color, decay = 0.03) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.color = color;
    this.alpha = 1;
    this.decay = decay;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha = Math.max(0, this.alpha - this.decay);
  }

  draw(ctx) {
    if (this.alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class Player {
  constructor(canvasWidth, canvasHeight) {
    this.width = 44;
    this.height = 48;
    this.x = canvasWidth / 2 - this.width / 2;
    this.y = canvasHeight - 68;
    this.speed = 6.2;
    this.canvasWidth = canvasWidth;
    this.tilt = 0;
    this.hitRadius = 15;
    this.thrusterTick = 0;
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  get centerY() {
    return this.y + this.height / 2 + 2;
  }

  updateMovement(moveDir) {
    if (moveDir < 0) {
      this.x = Math.max(4, this.x - this.speed);
      this.tilt += (-0.22 - this.tilt) * 0.2;
    } else if (moveDir > 0) {
      this.x = Math.min(this.canvasWidth - this.width - 4, this.x + this.speed);
      this.tilt += (0.22 - this.tilt) * 0.2;
    } else {
      this.tilt += (0 - this.tilt) * 0.2;
    }
    this.thrusterTick += 0.35;
  }

  draw(ctx) {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.tilt);

    // Thruster flame
    const flameLen = 12 + Math.sin(this.thrusterTick * 2.5) * 4;
    const flameGrad = ctx.createLinearGradient(0, 16, 0, 16 + flameLen);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.35, '#38bdf8');
    flameGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.lineTo(0, 18 + flameLen);
    ctx.lineTo(6, 16);
    ctx.closePath();
    ctx.fill();

    // Side thruster pods
    ctx.fillStyle = '#334155';
    ctx.fillRect(-13, 10, 5, 8);
    ctx.fillRect(8, 10, 5, 8);

    // Swept wings
    const wingGrad = ctx.createLinearGradient(-22, 0, 22, 18);
    wingGrad.addColorStop(0, '#1e3a8a');
    wingGrad.addColorStop(0.5, '#3b82f6');
    wingGrad.addColorStop(1, '#1e3a8a');

    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(22, 14);
    ctx.lineTo(14, 17);
    ctx.lineTo(6, 12);
    ctx.lineTo(-6, 12);
    ctx.lineTo(-14, 17);
    ctx.lineTo(-22, 14);
    ctx.closePath();
    ctx.fill();

    // Wing neon accent lines
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-19, 13);
    ctx.lineTo(-8, 2);
    ctx.moveTo(19, 13);
    ctx.lineTo(8, 2);
    ctx.stroke();

    // Main fuselage
    const hullGrad = ctx.createLinearGradient(0, -24, 0, 18);
    hullGrad.addColorStop(0, '#f8fafc');
    hullGrad.addColorStop(0.5, '#cbd5e1');
    hullGrad.addColorStop(1, '#64748b');

    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(9, 4);
    ctx.lineTo(7, 16);
    ctx.lineTo(-7, 16);
    ctx.lineTo(-9, 4);
    ctx.closePath();
    ctx.fill();

    // Cockpit canopy
    const canopyGrad = ctx.createLinearGradient(0, -13, 0, 3);
    canopyGrad.addColorStop(0, '#67e8f9');
    canopyGrad.addColorStop(1, '#0284c7');

    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.ellipse(0, -4, 4.2, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Canopy highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.ellipse(-1.2, -7, 1.3, 3.2, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  collidesWith(asteroid) {
    const dx = this.centerX - asteroid.centerX;
    const dy = this.centerY - asteroid.centerY;
    const distance = Math.hypot(dx, dy);
    return distance < this.hitRadius + asteroid.hitRadius;
  }
}

const ASTEROID_PALETTES = [
  { base: '#64748b', dark: '#334155', highlight: '#94a3b8' },
  { base: '#78716c', dark: '#44403c', highlight: '#a8a29e' },
  { base: '#6b7280', dark: '#374151', highlight: '#9ca3af' },
];

export class Asteroid {
  constructor(canvasWidth, speedBonus = 0) {
    this.size = 28 + Math.random() * 28;
    this.radius = this.size / 2;
    this.hitRadius = this.radius * 0.82;
    this.x = Math.random() * (canvasWidth - this.size);
    this.y = -this.size - 10;
    this.speed = 3 + Math.random() * 3.5 + speedBonus;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.08;
    this.palette = ASTEROID_PALETTES[Math.floor(Math.random() * ASTEROID_PALETTES.length)];

    // Generate irregular polygon vertices
    const vertexCount = 9 + Math.floor(Math.random() * 4);
    this.vertices = [];
    for (let i = 0; i < vertexCount; i++) {
      const angle = (i / vertexCount) * Math.PI * 2;
      const r = this.radius * (0.76 + Math.random() * 0.28);
      this.vertices.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
      });
    }

    // Generate 2-3 surface craters
    const craterCount = 2 + Math.floor(Math.random() * 2);
    this.craters = [];
    for (let i = 0; i < craterCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * this.radius * 0.42;
      this.craters.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: this.radius * (0.14 + Math.random() * 0.14),
      });
    }
  }

  get centerX() {
    return this.x + this.radius;
  }

  get centerY() {
    return this.y + this.radius;
  }

  update() {
    this.y += this.speed;
    this.rotation += this.rotationSpeed;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.centerX, this.centerY);
    ctx.rotate(this.rotation);

    // Rock body
    const grad = ctx.createRadialGradient(
      -this.radius * 0.25,
      -this.radius * 0.25,
      this.radius * 0.15,
      0,
      0,
      this.radius
    );
    grad.addColorStop(0, this.palette.highlight);
    grad.addColorStop(0.6, this.palette.base);
    grad.addColorStop(1, this.palette.dark);

    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    this.vertices.forEach((v, idx) => {
      if (idx === 0) ctx.moveTo(v.x, v.y);
      else ctx.lineTo(v.x, v.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Craters
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    for (const c of this.craters) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export const Obstacle = Asteroid;
