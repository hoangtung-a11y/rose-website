const sketch4 = (p) => {
  let particles = [];
  let fireflies = [];
  let bubbles = [];
  const maxBubbles = 30;
  let nextBubbleTime = 0;
  let canvas;

  let fallingPetals = [];
  let bigFallingPetals = [];
  let wishes = [];
  let giantCenterRose = null;
  let bloomPetals = [];
  let bloomActive = false;

  // Title animation variables
  let titleStartTime = 0;
  let animationStarted = false;

  // Wish phrases (unchanged)
  const wishTemplates = [
    "Yêu CEO nhiều lắm",
    "I am waiting for new MV",
    "20/10 xinh đỉnh 8386\n{name} mãi top luôn 😎",
    "20/10 của {name}\nlấp lánh như tinh tú giữa trời ✨",
    "Xinh gái trầm ai chính\n{name} mãi đỉnh mãi đỉnh 💖",
    "{name} ơi, 20/10 xinh như hoa\nTiền vô như nước luôn nha",
    "Chúc {name} có tất cả\nNgoại trừ vất vả",
    "20/10 này {name}\nHãy vui và cười thật tươi 😆",
    "Chúc {name} 20/10 thật ý nghĩa\nKhóc ít thôi và niềm vui nhân đôi",
    "{name} ơi, vạn sự như ý\nTỷ sự như mơ và hạnh phúc",
    "20/10 này {name}\nXinh gái vượt mức cho phép",
    "20/10 vui nhé {name} xinh đẹp\nLuôn rạng rỡ và hạnh phúc!",
    "Đám cưới vui vẻ =))"
  ];

  function buildWishMessage() {
    const rawName = (window.receiverName && window.receiverName.trim()) || "bạn";
    const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
    const index = p.floor(p.random(wishTemplates.length));
    const template = wishTemplates[index];
    return template.replace(/\{name\}/g, name);
  }

  // Reusable helper: draw a bezier petal shape centered at origin
  function petalShape(size) {
    const s = size;
    p.beginShape();
    p.vertex(0, -s * 0.5);
    p.bezierVertex( s * 0.38, -s * 0.18,  s * 0.38, s * 0.18, 0,  s * 0.5);
    p.bezierVertex(-s * 0.38,  s * 0.18, -s * 0.38, -s * 0.18, 0, -s * 0.5);
    p.endShape(p.CLOSE);
  }

  p.setup = () => {
    const parent = document.getElementById('section4');
    const w = parent.clientWidth;
    const h = parent.clientHeight;

    canvas = p.createCanvas(w, h);
    canvas.parent('section4');
    p.frameRate(60);

    titleStartTime = p.millis();

    for (let i = 0; i < 120; i++) particles.push(new Particle());
    for (let i = 0; i < 20; i++) fireflies.push(new Firefly(p.random(2, 1)));

    for (let i = 0; i < 30; i++) fallingPetals.push(new FallingPetal(p.random(w), p.random(-h, h)));
    for (let i = 0; i < 8;  i++) bigFallingPetals.push(new BigFallingPetal(p.random(w), p.random(-h, h)));

    giantCenterRose = new GiantStationary(w / 2, h / 2);
    nextBubbleTime = p.millis() + p.random(300, 3000);
  };

  function triggerBloom(centerX, centerY) {
    bloomPetals = [];
    const bloomCount = 28;
    const now = p.millis();
    for (let i = 0; i < bloomCount; i++) {
      bloomPetals.push(new BloomPetal(centerX, centerY, now + i * 35));
    }
    bloomActive = true;
  }

  p.draw = () => {
    setGradientBackground();
    drawCursorGlow();

    for (let ptl of particles) { ptl.update(); ptl.show(); }
    for (let ff  of fireflies)  { ff.update();  ff.show();  }

    if (bloomActive) {
      const currentTime = p.millis();
      for (let i = bloomPetals.length - 1; i >= 0; i--) {
        bloomPetals[i].update(currentTime);
        bloomPetals[i].display();
        if (bloomPetals[i].done) bloomPetals.splice(i, 1);
      }
      if (bloomPetals.length === 0) bloomActive = false;
    }

    for (let petal of fallingPetals)    { petal.move(); petal.display(); }
    for (let petal of bigFallingPetals) { petal.move(); petal.display(); }

    if (giantCenterRose) giantCenterRose.display();

    for (let i = wishes.length - 1; i >= 0; i--) {
      wishes[i].update();
      wishes[i].display();
      if (wishes[i].alpha <= 0) wishes.splice(i, 1);
    }

    handleBubbles();

    // ── Title display (logic unchanged) ──────────────────────────────────────
    const currentReceiverName = window.receiverName || "";

    if (window.animationStarted && !animationStarted) {
      animationStarted = true;
      titleStartTime = p.millis();
      triggerBloom(p.width / 2, p.height / 2);
    }

    if (animationStarted) {
      const titleSize        = p.width < 768 ? p.width * 0.06 : 60;
      const centerY          = p.height / 2;
      const titlePopDuration = 3000;
      const titleFadeDuration = 1500;

      const elapsedTime  = p.millis() - titleStartTime;
      const popProgress  = p.constrain(elapsedTime / titlePopDuration, 0, 1);
      const fadeProgress = p.constrain((elapsedTime - titlePopDuration) / titleFadeDuration, 0, 1);
      const easeProgress = 1 - p.pow(1 - popProgress, 2);
      const scale        = p.lerp(0.5, 1, easeProgress);
      const titleAlpha   = p.lerp(255, 0, fadeProgress);
      const hasName      = currentReceiverName.length > 0;

      p.push();
      p.translate(p.width / 2, centerY);
      p.textAlign(p.CENTER, p.CENTER);
      p.noStroke();
      p.textFont('Dancing Script');

      if (hasName) {
        const topLine    = "CLB UETLC xin chúc";
        const nameLine   = currentReceiverName;
        const bottomLine = "ngày 20/10 tuyệt vời";
        const lineHeight = titleSize * scale * 1.2;

        p.textStyle(p.NORMAL);
        p.fill(255, titleAlpha);
        p.textSize(titleSize * scale);
        p.text(topLine, 0, -lineHeight);

        p.textStyle(p.BOLD);
        p.fill(239, 43, 79, titleAlpha);
        p.textSize(titleSize * 1.28 * scale);
        p.text(nameLine, 0, 0);

        p.textStyle(p.NORMAL);
        p.fill(255, titleAlpha);
        p.textSize(titleSize * scale);
        p.text(bottomLine, 0, lineHeight);
      } else {
        const title = "CLB UETLC xin chúc\ncác bạn nữ CEO ngày 20/10 tuyệt vời";
        p.textStyle(p.NORMAL);
        p.fill(255, titleAlpha);
        p.textSize(titleSize * scale);
        p.textLeading(titleSize * scale);
        p.text(title, 0, 0);
      }
      p.pop();
    }
  };

  p.windowResized = () => {
    const parent = document.getElementById('section4');
    p.resizeCanvas(parent.clientWidth, parent.clientHeight);
  };

  // ── Interaction (logic unchanged, targets renamed) ────────────────────────
  p.mousePressed = () => {
    if (giantCenterRose && giantCenterRose.isClicked(p.mouseX, p.mouseY)) {
      wishes.push(new Wish(giantCenterRose.x, giantCenterRose.y, buildWishMessage(), giantCenterRose));
      return false;
    }
    for (let b of bigFallingPetals) {
      if (p.dist(p.mouseX, p.mouseY, b.x, b.y) < b.size) {
        wishes.push(new Wish(b.x, b.y, buildWishMessage(), b));
        return false;
      }
    }
  };

  p.touchStarted = () => {
    if (!window.animationStarted) return true;
    if (p.touches.length > 0) {
      const tx = p.touches[0].x;
      const ty = p.touches[0].y;
      if (giantCenterRose && giantCenterRose.isClicked(tx, ty)) {
        wishes.push(new Wish(giantCenterRose.x, giantCenterRose.y, buildWishMessage(), giantCenterRose));
        return false;
      }
      for (let b of bigFallingPetals) {
        if (p.dist(tx, ty, b.x, b.y) < b.size) {
          wishes.push(new Wish(b.x, b.y, buildWishMessage(), b));
          return false;
        }
      }
    }
    return true;
  };

  // ── Background & glow ────────────────────────────────────────────────────
  function setGradientBackground() {
    const ctx = p.drawingContext;
    const grad = ctx.createLinearGradient(0, 0, 0, p.height);
    grad.addColorStop(0, '#1A0510');
    grad.addColorStop(1, '#0D0208');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, p.width, p.height);
  }

  function drawCursorGlow() {
    const r = 320;
    const grad = p.drawingContext.createRadialGradient(
      p.mouseX, p.mouseY, 0,
      p.mouseX, p.mouseY, r
    );
    grad.addColorStop(0, 'rgba(80, 10, 35, 1.2)');
    grad.addColorStop(1, 'rgba(80, 10, 35, 0)');
    p.drawingContext.fillStyle = grad;
    p.noStroke();
    p.rect(0, 0, p.width, p.height);
  }

  function handleBubbles() {
    const now = p.millis();
    if (now > nextBubbleTime && bubbles.length < maxBubbles) {
      const x = p.mouseX || p.width / 2;
      const y = p.mouseY || p.height / 2;
      bubbles.push(new Bubble(x + p.random(-5, 5), y + p.random(-5, 5)));
      nextBubbleTime = now + p.random(100, 1000);
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
      bubbles[i].update();
      bubbles[i].show();
      if (bubbles[i].pos.y + bubbles[i].size < 0) bubbles.splice(i, 1);
    }
  }

  // ── Classes ───────────────────────────────────────────────────────────────
  class Particle {
    constructor() {
      this.pos   = p.createVector(p.random(p.width), p.random(p.height));
      this.vel   = p.createVector(p.random(-0.2, 0.2), p.random(-0.1, 0.1));
      this.size  = p.random(1, 3);
      this.alpha = p.random(50, 150);
    }
    update() {
      this.pos.add(this.vel);
      this.pos.x += p.sin(p.frameCount * 0.01 + this.pos.y) * 0.2;
      this.pos.y += p.cos(p.frameCount * 0.01 + this.pos.x) * 0.1;
      if (this.pos.x > p.width)  this.pos.x = 0;
      if (this.pos.x < 0)        this.pos.x = p.width;
      if (this.pos.y > p.height) this.pos.y = 0;
      if (this.pos.y < 0)        this.pos.y = p.height;
    }
    show() {
      p.noStroke();
      p.fill(255, 180, 200, this.alpha);
      p.circle(this.pos.x, this.pos.y, this.size);
    }
  }

  class Firefly {
    constructor(size) {
      this.pos        = p.createVector(p.random(p.width), p.random(p.height));
      this.size       = size;
      this.baseAlpha  = 25;
      this.speed      = p5.Vector.random2D().mult(p.random(0.1, 2));
    }
    update() {
      this.pos.add(this.speed);
      if (this.pos.x > p.width)  this.pos.x = 0;
      if (this.pos.x < 0)        this.pos.x = p.width;
      if (this.pos.y > p.height) this.pos.y = 0;
      if (this.pos.y < 0)        this.pos.y = p.height;
    }
    show() {
      const d = p.dist(this.pos.x, this.pos.y, p.mouseX, p.mouseY);
      let bf = p.constrain(1 - d / 400, 0, 1);
      bf = p.pow(bf, 2);
      const dynAlpha  = this.baseAlpha + bf * 230;
      const glowAlpha = bf * 200;
      p.noStroke();
      p.fill(255, 200, 220, dynAlpha);
      p.ellipse(this.pos.x, this.pos.y, this.size);
      p.drawingContext.shadowBlur = 12;
      p.drawingContext.shadowColor = p.color(255, 180, 200, glowAlpha);
      p.ellipse(this.pos.x, this.pos.y, this.size + 8);
      p.drawingContext.shadowBlur = 0;
    }
  }

  class Bubble {
    constructor(x, y) {
      this.pos   = p.createVector(x, y);
      this.vel   = p.createVector(p.random(-0.3, 0.3), p.random(-1, -2));
      this.alpha = 50;
      this.size  = p.random(3, 8);
    }
    update() { this.pos.add(this.vel); }
    show() {
      p.noStroke();
      p.fill(255, 200, 220, this.alpha);
      p.circle(this.pos.x, this.pos.y, this.size);
    }
  }

  // ── Rose petal that drifts down the screen ────────────────────────────────
  class FallingPetal {
    constructor(x, y) {
      this.x            = x;
      this.y            = y;
      const sm          = p.width < 768 ? 0.5 : 1;
      this.size         = p.random(14, 28) * sm;
      this.speed        = p.random(0.5, 1.6);
      this.drift        = p.random(-0.4, 0.4);
      this.rotation     = p.random(p.TWO_PI);
      this.rotSpeed     = p.random(-0.025, 0.025);
      this.sway         = p.random(p.TWO_PI);
      this.swaySpeed    = p.random(0.012, 0.032);
      this.swayAmt      = p.random(0.4, 1.1);
      this.alpha        = p.random(80, 170);
      // Natural rose palette: deep crimson → blush pink
      this.r = p.random(200, 255);
      this.g = p.random(60,  160);
      this.b = p.random(100, 180);
    }

    move() {
      this.y        += this.speed;
      this.sway     += this.swaySpeed;
      this.x        += p.sin(this.sway) * this.swayAmt + this.drift;
      this.rotation += this.rotSpeed;

      if (this.y - this.size > p.height)  { this.y = -this.size; this.x = p.random(p.width); }
      if (this.x > p.width  + this.size)  this.x = -this.size;
      if (this.x < -this.size)            this.x = p.width + this.size;
    }

    display() {
      p.push();
      p.translate(this.x, this.y);
      p.rotate(this.rotation);
      p.noStroke();

      // soft glow halo
      for (let i = 5; i > 0; i--) {
        p.fill(this.r, this.g, this.b, (this.alpha / 5) * i * 0.18);
        petalShape(this.size + i * 5);
      }
      // main petal
      p.fill(this.r, this.g, this.b, this.alpha);
      petalShape(this.size);

      // subtle mid-vein
      p.stroke(255, 220, 230, this.alpha * 0.25);
      p.strokeWeight(0.6);
      p.line(0, -this.size * 0.38, 0, this.size * 0.38);
      p.pop();
    }
  }

  class BigFallingPetal extends FallingPetal {
    constructor(x, y) {
      super(x, y);
      const sm   = p.width < 768 ? 0.5 : 1;
      this.size  = p.random(55, 100) * sm;
      this.speed = p.random(0.35, 1.1);
      this.alpha = p.random(150, 220);
      this.r = p.random(220, 255);
      this.g = p.random(50,  120);
      this.b = p.random(100, 160);
    }
  }

  // ── Petals that burst outward when name is submitted ──────────────────────
  class BloomPetal {
    constructor(centerX, centerY, startTime) {
      this.cx          = centerX;
      this.cy          = centerY;
      this.startTime   = startTime;
      this.duration    = p.random(1100, 1800);
      this.angle       = p.random(p.TWO_PI);
      const maxDim     = Math.min(p.width, p.height);
      this.maxDistance = p.random(maxDim * 0.18, maxDim * 0.40);
      this.baseSize    = p.random(20, 60);
      this.visible     = false;
      this.done        = false;
      this.progress    = 0;
      this.x           = centerX;
      this.y           = centerY;
      this.rotation    = p.random(p.TWO_PI);
      this.r = p.random(210, 255);
      this.g = p.random(60,  150);
      this.b = p.random(110, 175);
    }

    update(currentTime) {
      const elapsed = currentTime - this.startTime;
      if (elapsed < 0) { this.visible = false; return; }
      this.visible  = true;
      this.progress = p.constrain(elapsed / this.duration, 0, 1);
      const ease    = 1 - p.pow(1 - this.progress, 3);
      this.x        = this.cx + p.cos(this.angle) * this.maxDistance * ease;
      this.y        = this.cy + p.sin(this.angle) * this.maxDistance * ease;
      const ms      = p.width < 768 ? 0.55 : 1;
      this.size     = this.baseSize * (0.55 + ease * 0.9) * ms;
      this.alpha    = p.lerp(255, 0, this.progress);
      this.rotation += 0.035;
      if (this.progress >= 1) this.done = true;
    }

    display() {
      if (!this.visible || this.done) return;
      p.push();
      p.translate(this.x, this.y);
      p.rotate(this.rotation);
      p.noStroke();
      for (let i = 6; i > 0; i--) {
        p.fill(this.r, this.g, this.b, (this.alpha / 6) * i * 0.22);
        petalShape(this.size + i * 7);
      }
      p.fill(this.r, this.g, this.b, this.alpha);
      petalShape(this.size);
      p.pop();
    }
  }

  // ── Giant centre rose — clickable, spawns wish text ───────────────────────
  class GiantStationary {
    constructor(x, y) {
      this.x      = x;
      this.y      = y;
      const sm    = p.width < 768 ? 0.4 : 1;
      this.size   = 300 * sm;
      this.offset = p.random(p.TWO_PI);
      this.alpha  = 200;
    }

    isClicked(mx, my) {
      return p.dist(mx, my, this.x, this.y) < this.size * 0.5;
    }

    display() {
      p.push();
      p.translate(this.x, this.y);
      p.noStroke();

      const s = this.size;
      const t = p.frameCount * 0.008 + this.offset;

      // Ambient glow
      for (let i = 18; i > 0; i--) {
        p.fill(220, 60, 100, (this.alpha / i) * 0.07);
        p.circle(0, 0, s + i * 12);
      }

      // Petal layers from outside in (each rotates at a slightly different speed)
      const layers = [
        { count: 9, radius: s * 0.46, pSize: s * 0.29, speed: 0.25, r: 160, g: 30,  b: 70  },
        { count: 8, radius: s * 0.34, pSize: s * 0.26, speed: 0.40, r: 200, g: 50,  b: 95  },
        { count: 7, radius: s * 0.22, pSize: s * 0.22, speed: 0.60, r: 230, g: 70,  b: 115 },
        { count: 6, radius: s * 0.12, pSize: s * 0.18, speed: 0.85, r: 255, g: 110, b: 145 },
        { count: 5, radius: s * 0.05, pSize: s * 0.13, speed: 1.20, r: 255, g: 160, b: 175 },
      ];

      for (const layer of layers) {
        for (let i = 0; i < layer.count; i++) {
          const angle = (p.TWO_PI / layer.count) * i + t * layer.speed;
          const px    = p.cos(angle) * layer.radius;
          const py    = p.sin(angle) * layer.radius;

          p.push();
          p.translate(px, py);
          p.rotate(angle + p.HALF_PI);

          // glow
          for (let g = 4; g > 0; g--) {
            p.fill(layer.r, layer.g, layer.b, (this.alpha / 4) * g * 0.18);
            petalShape(layer.pSize + g * 5);
          }
          p.fill(layer.r, layer.g, layer.b, this.alpha);
          petalShape(layer.pSize);
          p.pop();
        }
      }

      // Warm centre bud
      p.fill(255, 200, 160, this.alpha);
      p.circle(0, 0, s * 0.055);

      p.pop();
    }
  }

  // ── Floating wish text (logic unchanged) ─────────────────────────────────
  class Wish {
    constructor(x, y, text, target) {
      this.target    = target;
      this.offsetX   = 0;
      this.offsetY   = 0;
      this.text      = text;
      this.alpha     = 255;
      this.velocityY = (target instanceof GiantStationary) ? -2 : -1;
      const sm       = p.width < 768 ? 0.5 : 1;
      this.size      = p.random(24, 36) * sm;
      this.lifespan  = 400;
      this.age       = 0;
    }

    update() {
      this.age++;
      this.offsetY += this.velocityY;
      this.alpha    = p.map(this.age, 0, this.lifespan, 255, 0);
    }

    display() {
      p.push();
      p.fill(255, 220, 230, this.alpha);
      p.textSize(this.size);
      p.textAlign(p.CENTER, p.CENTER);
      p.textFont('Quicksand');
      p.text(this.text, this.target.x + this.offsetX, this.target.y + this.offsetY);
      p.pop();
    }
  }
};

new p5(sketch4, 'section4');