// PONGO - Arcade spel geïnspireerd op Pang/Bubble Trouble
// Speelt zich af op het plein van Onda, Spanje

const GW = 800;
const GH = 560;
const GROUND = GH - 80;

// Game states
const S_START = 0, S_PLAY = 1, S_LEVEL_WIN = 2, S_GAME_OVER = 3;

let state = S_START;
let score = 0, hiScore = 0, lives = 3, level = 1;
let levelTimer = 0;
let jorge, arrows, balloons;
let lastShot = 0;
let audioCtx = null;
let touchZone = { left: false, right: false, shoot: false };
let canvasEl;

// ===================== SETUP =====================
function setup() {
  let cnv = createCanvas(GW, GH);
  canvasEl = cnv.elt;
  updateCanvasSize();
  textFont('monospace');

  canvasEl.addEventListener('touchstart', onTouchStart, { passive: false });
  canvasEl.addEventListener('touchend', onTouchEnd, { passive: false });
  canvasEl.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  hiScore = parseInt(localStorage.getItem('pongoHi') || 0);
  jorge = new Jorge();
  arrows = [];
  balloons = [];
}

function windowResized() { updateCanvasSize(); }

function updateCanvasSize() {
  let sc = min(windowWidth / GW, windowHeight / GH);
  canvasEl.style.width  = (GW * sc) + 'px';
  canvasEl.style.height = (GH * sc) + 'px';
}

function touchToCanvas(tx, ty) {
  let rect = canvasEl.getBoundingClientRect();
  return { x: (tx - rect.left) * (GW / rect.width), y: (ty - rect.top) * (GH / rect.height) };
}

// ===================== DRAW =====================
function draw() {
  if      (state === S_START)     drawStart();
  else if (state === S_PLAY)      drawPlay();
  else if (state === S_LEVEL_WIN) drawLevelWin();
  else if (state === S_GAME_OVER) drawGameOver();
}

// ===================== BACKGROUND =====================
function drawBG() {
  // Sky gradient
  noStroke();
  for (let y = 0; y < GROUND; y += 3) {
    fill(lerpColor(color(95, 155, 225), color(245, 205, 140), y / GROUND));
    rect(0, y, GW, 3);
  }

  // Sun + glow
  noStroke();
  fill(255, 240, 80, 80);
  circle(GW - 80, 58, 95);
  fill(255, 225, 0);
  circle(GW - 80, 58, 62);

  // Clouds
  drawCloud(120, 70, 1.0);
  drawCloud(380, 45, 0.75);
  drawCloud(590, 80, 0.85);

  // Buildings (back to front)
  drawWhiteHouses();
  drawCastle();
  drawTapasBar();
  drawWindmill();

  // Ground
  noStroke();
  fill(190, 155, 90);
  rect(0, GROUND, GW, GH - GROUND);
  // Cobblestone grid
  stroke(160, 125, 68);
  strokeWeight(1);
  for (let x = 0; x < GW; x += 48) line(x, GROUND, x, GH);
  for (let y = GROUND + 26; y < GH; y += 26) line(0, y, GW, y);
  noStroke();
}

function drawCloud(x, y, sc) {
  fill(255, 255, 255, 200);
  noStroke();
  push();
  translate(x, y);
  scale(sc);
  ellipse(0, 0, 70, 38);
  ellipse(-28, 8, 50, 30);
  ellipse(28, 8, 50, 30);
  ellipse(-12, -10, 46, 32);
  ellipse(16, -8, 46, 28);
  pop();
}

function drawCastle() {
  // Castillo de Onda (Moors kasteel) - links
  noStroke();
  fill(170, 150, 118);

  // Achterste muur
  rect(22, GROUND - 88, 158, 88);
  // Linker toren
  rect(22, GROUND - 215, 54, 215);
  // Rechter toren
  rect(128, GROUND - 172, 52, 172);

  // Kantelen linker toren
  fill(155, 138, 108);
  for (let x = 22; x <= 68; x += 13) rect(x, GROUND - 230, 9, 18);
  // Kantelen rechter toren
  for (let x = 128; x <= 172; x += 13) rect(x, GROUND - 188, 9, 18);
  // Kantelen muur
  fill(170, 150, 118);
  for (let x = 78; x <= 126; x += 12) rect(x, GROUND - 103, 9, 16);

  // Torens arcering / detail
  fill(145, 128, 100);
  rect(22, GROUND - 215, 54, 4);
  rect(128, GROUND - 172, 52, 4);

  // Poort (boog)
  fill(62, 45, 30);
  rect(83, GROUND - 52, 36, 52);
  arc(101, GROUND - 52, 36, 28, PI, 0);

  // Ramen
  fill(62, 45, 30);
  ellipse(49, GROUND - 162, 13, 17);
  ellipse(49, GROUND - 112, 13, 17);
  ellipse(154, GROUND - 128, 13, 17);

  // Label
  fill(255, 232, 120);
  textAlign(CENTER);
  textSize(8);
  noStroke();
  text('Castillo de Onda', 101, GROUND - 244);
}

function drawWindmill() {
  // Moli de la Reixa - rechts
  let wx = GW - 112;
  noStroke();

  // Molen lichaam (trapezium)
  fill(218, 198, 165);
  beginShape();
  vertex(wx - 32, GROUND);
  vertex(wx + 32, GROUND);
  vertex(wx + 16, GROUND - 168);
  vertex(wx - 16, GROUND - 168);
  endShape(CLOSE);

  // Dakkapje
  fill(125, 85, 48);
  arc(wx, GROUND - 168, 38, 16, PI, 0);
  triangle(wx - 21, GROUND - 168, wx + 21, GROUND - 168, wx, GROUND - 198);

  // Roterende wieken
  let ang = frameCount * 0.017;
  for (let i = 0; i < 4; i++) {
    let a = ang + i * HALF_PI;
    let x1 = wx + cos(a) * 7, y1 = GROUND - 173 + sin(a) * 7;
    let x2 = wx + cos(a) * 54, y2 = GROUND - 173 + sin(a) * 54;
    fill(208, 188, 155);
    stroke(120, 82, 45);
    strokeWeight(2.5);
    beginShape();
    vertex(x1, y1);
    vertex(x1 + cos(a + HALF_PI) * 9, y1 + sin(a + HALF_PI) * 9);
    vertex(x2 + cos(a + HALF_PI) * 3, y2 + sin(a + HALF_PI) * 3);
    vertex(x2, y2);
    endShape(CLOSE);
  }
  noStroke();

  // Deur
  fill(95, 62, 32);
  rect(wx - 9, GROUND - 32, 18, 32);
  arc(wx, GROUND - 32, 18, 14, PI, 0);

  // Label
  fill(255, 232, 120);
  textAlign(CENTER);
  textSize(8);
  text('Moli de la Reixa', wx, GROUND - 208);
}

function drawTapasBar() {
  // Tapas de Sofia
  let tx = 388;
  noStroke();

  // Muurwerk
  fill(252, 242, 222);
  rect(tx, GROUND - 118, 148, 118);

  // Dak rand
  fill(182, 52, 32);
  rect(tx - 5, GROUND - 132, 158, 18);

  // Zonnescherm
  fill(218, 178, 28);
  beginShape();
  vertex(tx + 8,   GROUND - 112);
  vertex(tx + 140, GROUND - 112);
  vertex(tx + 140, GROUND - 88);
  vertex(tx + 8,   GROUND - 94);
  endShape(CLOSE);
  // Strepen
  stroke(182, 52, 32);
  strokeWeight(2);
  for (let x = tx + 22; x < tx + 138; x += 22) line(x, GROUND - 112, x, GROUND - 90);
  noStroke();

  // Deur
  fill(90, 55, 28);
  rect(tx + 58, GROUND - 60, 32, 60);
  arc(tx + 74, GROUND - 60, 32, 22, PI, 0);
  fill(195, 165, 45);
  circle(tx + 84, GROUND - 32, 5);

  // Ramen
  fill(155, 208, 228);
  rect(tx + 12, GROUND - 92, 38, 28);
  rect(tx + 98, GROUND - 92, 38, 28);
  stroke(145, 118, 78);
  strokeWeight(1);
  line(tx + 31, GROUND - 92, tx + 31, GROUND - 64);
  line(tx + 12, GROUND - 78, tx + 50, GROUND - 78);
  line(tx + 117, GROUND - 92, tx + 117, GROUND - 64);
  line(tx + 98, GROUND - 78, tx + 136, GROUND - 78);
  noStroke();

  // Bord
  fill(255, 218, 95);
  rect(tx + 28, GROUND - 146, 92, 17);
  fill(145, 28, 10);
  textAlign(CENTER);
  textSize(8);
  text('Tapas de Sofia', tx + 74, GROUND - 134);

  // Buiten tafel
  noStroke();
  fill(155, 128, 68);
  rect(tx - 52, GROUND - 30, 42, 5);
  rect(tx - 44, GROUND - 25, 5, 25);
  rect(tx - 18, GROUND - 25, 5, 25);
  fill(128, 100, 52);
  rect(tx - 64, GROUND - 25, 11, 3);
  rect(tx - 8,  GROUND - 25, 11, 3);
}

function drawWhiteHouses() {
  let houses = [
    { x: 205, w: 76, h: 102 },
    { x: 284, w: 66, h: 120 },
    { x: 353, w: 38, h: 88 },
  ];
  for (let h of houses) {
    noStroke();
    fill(248, 242, 230);
    rect(h.x, GROUND - h.h, h.w, h.h);
    fill(172, 72, 42);
    triangle(h.x - 5, GROUND - h.h, h.x + h.w + 5, GROUND - h.h, h.x + h.w / 2, GROUND - h.h - 28);
    // Deur
    fill(92, 62, 32);
    let dx = h.x + h.w / 2 - 7;
    rect(dx, GROUND - 38, 14, 38);
    arc(dx + 7, GROUND - 38, 14, 12, PI, 0);
    // Ramen
    fill(158, 208, 222);
    if (h.w >= 66) {
      rect(h.x + 8, GROUND - h.h + 18, 16, 16);
      rect(h.x + h.w - 24, GROUND - h.h + 18, 16, 16);
    } else {
      rect(h.x + 8, GROUND - h.h + 18, 14, 14);
    }
  }
}

// ===================== JORGE =====================
class Jorge {
  constructor() {
    this.x = GW / 2;
    this.y = GROUND;
    this.w = 26;
    this.h = 54;
    this.speed = 3.8;
    this.dir = 1;
    this.walk = 0;
    this.inv = 0;
  }

  update() {
    let moved = false;
    if ((keyIsDown(LEFT_ARROW)  || touchZone.left)  && this.x > this.w / 2 + 5)       { this.x -= this.speed; this.dir = -1; moved = true; }
    if ((keyIsDown(RIGHT_ARROW) || touchZone.right) && this.x < GW - this.w / 2 - 5)  { this.x += this.speed; this.dir = 1;  moved = true; }
    if (moved) this.walk += 0.25; else this.walk = 0;
    if (this.inv > 0) this.inv--;
  }

  draw() {
    if (this.inv > 0 && frameCount % 8 < 4) return;
    push();
    translate(this.x, this.y);
    if (this.dir === -1) scale(-1, 1);

    let lOff = sin(this.walk * PI) * 5;

    // Schaduw
    noStroke(); fill(0, 0, 0, 38);
    ellipse(0, 2, 32, 8);

    // Benen (blauw)
    fill(38, 88, 178); noStroke();
    rect(-11, -22, 9, 24 + lOff, 2);
    rect(2,  -22, 9, 24 - lOff, 2);

    // Schoenen
    fill(32, 22, 12);
    ellipse(-7, 4 + lOff, 17, 7);
    ellipse(7,  4 - lOff, 17, 7);

    // Lichaam (rood shirt)
    fill(205, 28, 28); noStroke();
    rect(-12, -50, 24, 30, 3);
    // Kraag
    fill(238, 198, 148);
    triangle(-5, -50, 5, -50, 0, -44);

    // Hoofd
    fill(222, 172, 122);
    circle(0, -62, 27);
    // Haar
    fill(48, 22, 8);
    arc(0, -62, 27, 27, PI, 0);
    rect(-13.5, -68, 27, 8, 3);

    // Ogen
    fill(28, 18, 8);
    circle(-5, -64, 4.5);
    circle(5,  -64, 4.5);
    fill(255);
    circle(-4, -65, 1.5);
    circle(6,  -65, 1.5);

    // Snor (Jorge's handelsmerk)
    fill(48, 22, 8);
    arc(-3, -57, 9, 6, 0, PI);
    arc(3,  -57, 9, 6, 0, PI);

    // Boog
    stroke(115, 68, 22); strokeWeight(2.5); noFill();
    arc(14, -42, 12, 46, -0.65, 0.65);
    // Pijl in boog
    stroke(135, 95, 38); strokeWeight(1.5);
    line(13, -50, 13, -22);
    fill(175, 138, 58); noStroke();
    triangle(10, -46, 16, -46, 13, -54);

    pop();
  }

  bounds() {
    return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h };
  }
}

// ===================== ARROW =====================
class Arrow {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vy = -14;
    this.alive = true;
  }

  update() {
    this.y += this.vy;
    if (this.y < -10) this.alive = false;
  }

  draw() {
    stroke(128, 82, 28); strokeWeight(2.5);
    line(this.x, this.y, this.x, this.y + 30);
    noStroke();
    fill(188, 158, 78);
    triangle(this.x - 5, this.y + 8, this.x + 5, this.y + 8, this.x, this.y - 2);
    fill(210, 55, 38);
    triangle(this.x - 6, this.y + 30, this.x, this.y + 20, this.x, this.y + 30);
    fill(255, 215, 0);
    triangle(this.x + 6, this.y + 30, this.x, this.y + 20, this.x, this.y + 30);
    strokeWeight(1);
  }
}

// ===================== BALLOON =====================
const SIZES = {
  L: { r: 44, bvy: -9.5,  vx: 1.4, pts: 10,  c1: [215, 25, 25],  c2: [255, 92, 92]  },
  M: { r: 27, bvy: -11.5, vx: 2.4, pts: 25,  c1: [220, 185, 0],  c2: [255, 232, 58] },
  S: { r: 15, bvy: -13.5, vx: 3.6, pts: 75,  c1: [215, 25, 25],  c2: [255, 118, 78] },
};

class Balloon {
  constructor(x, y, sz, vx, speedMult) {
    this.x = x;
    this.y = y;
    this.sz = sz;
    let s = SIZES[sz];
    let m = speedMult || 1;
    this.r   = s.r;
    this.pts = s.pts;
    this.c1  = s.c1;
    this.c2  = s.c2;
    this.vx  = (vx !== undefined ? vx : (random() < 0.5 ? 1 : -1) * s.vx) * m;
    this.bvy = s.bvy * m;
    this.vy  = 1.5;
    this.g   = 0.18;
    this.alive = true;
  }

  update() {
    this.vy += this.g;
    this.y  += this.vy;
    this.x  += this.vx;

    if (this.y + this.r >= GROUND)    { this.y = GROUND - this.r; this.vy = this.bvy; }
    if (this.x - this.r < 5)         { this.x = this.r + 5;       this.vx =  abs(this.vx); }
    if (this.x + this.r > GW - 5)    { this.x = GW - this.r - 5;  this.vx = -abs(this.vx); }
  }

  draw() {
    // Schaduw op de grond
    noStroke();
    fill(0, 0, 0, 22);
    ellipse(this.x, GROUND - 4, this.r * 1.8, 7);

    // Ballon lichaam
    noStroke();
    fill(this.c1[0], this.c1[1], this.c1[2]);
    circle(this.x, this.y, this.r * 2);
    fill(this.c2[0], this.c2[1], this.c2[2]);
    circle(this.x - this.r * 0.22, this.y - this.r * 0.22, this.r * 1.15);
    // Glans
    fill(255, 255, 255, 125);
    ellipse(this.x - this.r * 0.28, this.y - this.r * 0.32, this.r * 0.55, this.r * 0.38);

    // Knoop
    let kc = [this.c1[0] * 0.7 | 0, this.c1[1] * 0.7 | 0, this.c1[2] * 0.7 | 0];
    fill(kc[0], kc[1], kc[2]);
    let kx = this.x, ky = this.y + this.r;
    circle(kx, ky, 7);

    // Touwtje (golvend)
    stroke(80); strokeWeight(1); noFill();
    beginShape();
    for (let t = 0; t <= 1; t += 0.15) {
      curveVertex(kx + sin(t * TWO_PI * 1.5 + frameCount * 0.08) * 4, ky + t * 18);
    }
    endShape();
    noStroke();
  }
}

// ===================== PARTICLES =====================
let particles = [];

class Particle {
  constructor(x, y, c) {
    this.x = x; this.y = y;
    this.c = c;
    this.vx = random(-4, 4);
    this.vy = random(-6, -1);
    this.life = 1.0;
    this.r = random(4, 10);
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.25;
    this.life -= 0.04;
  }
  draw() {
    if (this.life <= 0) return;
    noStroke();
    fill(this.c[0], this.c[1], this.c[2], this.life * 220);
    circle(this.x, this.y, this.r * this.life);
  }
}

function spawnParticles(x, y, c) {
  for (let i = 0; i < 14; i++) particles.push(new Particle(x, y, c));
}

// ===================== GAME LOGIC =====================
function startLevel() {
  arrows   = [];
  balloons = [];
  particles = [];
  jorge    = new Jorge();

  let m     = 1 + (level - 1) * 0.12;
  let count = min(level, 5);

  for (let i = 0; i < count; i++) {
    let bx = map(i, 0, max(count - 1, 1), GW * 0.15, GW * 0.85);
    balloons.push(new Balloon(bx, 55, 'L', undefined, m));
  }
}

function drawPlay() {
  drawBG();
  drawTouchZones();

  // Pijlen
  for (let a of arrows)  { a.update(); a.draw(); }
  arrows = arrows.filter(a => a.alive);

  // Ballonnen
  for (let b of balloons) { b.update(); b.draw(); }

  // Pijl-ballon botsing
  for (let a of arrows) {
    if (!a.alive) continue;
    for (let b of balloons) {
      if (!b.alive) continue;
      if (dist(a.x, a.y, b.x, b.y) < b.r) {
        a.alive = false;
        b.alive = false;
        onBalloonPop(b);
        break;
      }
    }
  }
  balloons = balloons.filter(b => b.alive);

  // Ballon-jorge botsing
  if (jorge.inv <= 0) {
    let jb = jorge.bounds();
    for (let b of balloons) {
      let cx = constrain(b.x, jb.x, jb.x + jb.w);
      let cy = constrain(b.y, jb.y, jb.y + jb.h);
      if (dist(b.x, b.y, cx, cy) < b.r * 0.86) { hitJorge(); break; }
    }
  }

  // Particles
  for (let p of particles) { p.update(); p.draw(); }
  particles = particles.filter(p => p.life > 0);

  jorge.update();
  jorge.draw();

  // Schieten (ruimte of touch midden)
  if ((keyIsDown(32) || touchZone.shoot) && millis() - lastShot > 250) {
    fireArrow();
  }
  if (!touchZone.shoot) { /* niks */ }

  // Level gewonnen?
  if (balloons.length === 0) {
    state = S_LEVEL_WIN;
    levelTimer = 210;
    sndFanfare();
  }

  drawHUD();
}

function drawTouchZones() {
  let z = GW / 3;
  noStroke();
  fill(255, 255, 255, touchZone.left  ? 18 : 6); rect(0,     40, z, GH - 40);
  fill(255, 255, 255, touchZone.right ? 18 : 6); rect(z * 2, 40, z, GH - 40);
  fill(255, 255, 255, touchZone.shoot ? 18 : 6); rect(z,     40, z, GH - 40);

  fill(255, 255, 255, 55);
  textAlign(CENTER);
  textSize(26);
  text('<', z / 2,       GH - 28);
  text('>', z * 2 + z / 2, GH - 28);
  textSize(18);
  text('SHOOT', z + z / 2, GH - 25);
}

function fireArrow() {
  arrows.push(new Arrow(jorge.x, jorge.y - jorge.h + 6));
  lastShot = millis();
  sndShoot();
}

function onBalloonPop(b) {
  score += b.pts;
  spawnParticles(b.x, b.y, b.c1);
  sndPop();
  sndScore();

  let m = 1 + (level - 1) * 0.12;
  if (b.sz === 'L') {
    balloons.push(new Balloon(b.x, b.y, 'M',  SIZES.M.vx, m));
    balloons.push(new Balloon(b.x, b.y, 'M', -SIZES.M.vx, m));
  } else if (b.sz === 'M') {
    balloons.push(new Balloon(b.x, b.y, 'S',  SIZES.S.vx, m));
    balloons.push(new Balloon(b.x, b.y, 'S', -SIZES.S.vx, m));
  }
}

function hitJorge() {
  lives--;
  jorge.inv = 200;
  sndLifeLost();
  if (lives <= 0) {
    if (score > hiScore) { hiScore = score; localStorage.setItem('pongoHi', hiScore); }
    state = S_GAME_OVER;
    sndGameOver();
  }
}

// ===================== HUD =====================
function drawHUD() {
  noStroke();
  fill(0, 0, 0, 145);
  rect(0, 0, GW, 38);

  textSize(15); noStroke();

  fill(255, 218, 45);
  textAlign(LEFT);
  text('SCORE: ' + score, 12, 25);

  textAlign(CENTER);
  fill(175, 218, 255);
  text('BEST: ' + hiScore, GW / 2, 25);

  textAlign(RIGHT);
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += (i < lives ? '<3 ' : '   ');
  fill(255, 75, 75);
  text(hearts.trim(), GW - 12, 25);

  textAlign(LEFT);
  fill(255, 218, 45);
  textSize(11);
  text('LVL ' + level, 12, GH - 12);
}

// ===================== SCREENS =====================
function drawStart() {
  drawBG();
  fill(0, 0, 0, 158);
  noStroke(); rect(0, 0, GW, GH);

  textAlign(CENTER);

  // Titel schaduw
  fill(175, 45, 0);
  textSize(82); textStyle(BOLD);
  text('PONGO', GW / 2 + 4, GH / 2 - 92 + 4);
  fill(255, 218, 0);
  text('PONGO', GW / 2, GH / 2 - 92);

  fill(255, 95, 28);
  textSize(15); textStyle(NORMAL);
  text('Een avontuur op het plein van Onda, Spanje!', GW / 2, GH / 2 - 42);

  fill(198, 232, 255); textSize(13);
  text('Pijltjestoetsen: lopen   |   SPATIEBALK: schieten', GW / 2, GH / 2 + 12);
  text('Op telefoon: tik links / midden / rechts', GW / 2, GH / 2 + 34);

  if (frameCount % 70 < 50) {
    fill(255, 218, 0); textSize(19);
    text('>> Druk SPATIE of tik om te starten <<', GW / 2, GH / 2 + 88);
  }

  if (hiScore > 0) {
    fill(175, 218, 255); textSize(13);
    text('Highscore: ' + hiScore, GW / 2, GH / 2 + 122);
  }
}

function drawLevelWin() {
  drawBG(); drawHUD();
  fill(0, 0, 0, 142); noStroke(); rect(0, 0, GW, GH);

  textAlign(CENTER);
  fill(255, 218, 0); textSize(55); textStyle(BOLD);
  text('LEVEL ' + level, GW / 2, GH / 2 - 52);
  text('VOLTOOID!', GW / 2, GH / 2 + 8);

  fill(255); textSize(22); textStyle(NORMAL);
  text('Muy bien, Jorge!', GW / 2, GH / 2 + 58);

  levelTimer--;
  if (levelTimer <= 0) { level++; state = S_PLAY; startLevel(); }
}

function drawGameOver() {
  drawBG(); drawHUD();
  fill(0, 0, 0, 172); noStroke(); rect(0, 0, GW, GH);

  textAlign(CENTER);
  fill(255, 38, 38); textSize(68); textStyle(BOLD);
  text('GAME OVER', GW / 2, GH / 2 - 68);

  fill(255, 218, 45); textSize(28); textStyle(NORMAL);
  text('Score: ' + score, GW / 2, GH / 2 - 8);

  if (score > 0 && score >= hiScore) {
    fill(255, 195, 0); textSize(19);
    text('Nieuw record!', GW / 2, GH / 2 + 28);
  }

  if (frameCount % 70 < 50) {
    fill(255, 175, 45); textSize(15);
    text('Druk SPATIE of tik om opnieuw te spelen', GW / 2, GH / 2 + 78);
  }
}

// ===================== INPUT =====================
function keyPressed() {
  if (keyCode === 32) {
    if (state === S_START)     { initAudio(); state = S_PLAY; startLevel(); return false; }
    if (state === S_GAME_OVER) { restartGame(); return false; }
  }
  return true;
}

function restartGame() {
  score = 0; lives = 3; level = 1;
  state = S_PLAY;
  startLevel();
}

// ===================== TOUCH =====================
function onTouchStart(e) {
  e.preventDefault();
  initAudio();

  if (state === S_START)     { state = S_PLAY; startLevel(); return; }
  if (state === S_GAME_OVER) { restartGame(); return; }
  if (state === S_LEVEL_WIN) return;

  for (let t of e.changedTouches) {
    let p = touchToCanvas(t.clientX, t.clientY);
    let z = GW / 3;
    if      (p.x < z)      touchZone.left  = true;
    else if (p.x > z * 2)  touchZone.right = true;
    else                   touchZone.shoot = true;
  }
}

function onTouchEnd(e) {
  e.preventDefault();
  touchZone.left = false; touchZone.right = false; touchZone.shoot = false;
  for (let t of e.touches) {
    let p = touchToCanvas(t.clientX, t.clientY);
    let z = GW / 3;
    if      (p.x < z)     touchZone.left  = true;
    else if (p.x > z * 2) touchZone.right = true;
    else                  touchZone.shoot = true;
  }
}

// ===================== AUDIO =====================
function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function sndShoot() {
  if (!audioCtx) return;
  let o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.connect(g); g.connect(audioCtx.destination);
  o.type = 'square';
  o.frequency.setValueAtTime(920, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(460, audioCtx.currentTime + 0.12);
  g.gain.setValueAtTime(0.11, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
  o.start(); o.stop(audioCtx.currentTime + 0.15);
}

function sndPop() {
  if (!audioCtx) return;
  let dur = 0.22, n = audioCtx.sampleRate * dur;
  let buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate);
  let d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
  let s = audioCtx.createBufferSource(), g = audioCtx.createGain();
  g.gain.setValueAtTime(0.52, audioCtx.currentTime);
  s.buffer = buf; s.connect(g); g.connect(audioCtx.destination); s.start();
}

function sndScore() {
  if (!audioCtx) return;
  [[602, 0], [802, 0.07], [1105, 0.14]].forEach(([f, t]) => {
    let o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.17, audioCtx.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + t + 0.11);
    o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.12);
  });
}

function sndLifeLost() {
  if (!audioCtx) return;
  let o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.connect(g); g.connect(audioCtx.destination);
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(375, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(68, audioCtx.currentTime + 1.0);
  g.gain.setValueAtTime(0.36, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.0);
  o.start(); o.stop(audioCtx.currentTime + 1.0);
}

function sndGameOver() {
  if (!audioCtx) return;
  // Dramatische dalende toon + grommend einde
  [[348, 0, 0.35], [288, 0.35, 0.35], [228, 0.70, 0.35],
   [168, 1.05, 0.42], [108, 1.47, 0.52], [58, 1.99, 1.6]].forEach(([f, t, dur]) => {
    let o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type = 'sawtooth'; o.frequency.value = f;
    g.gain.setValueAtTime(0.44, audioCtx.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + t + dur);
    o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + dur);
  });
  // Laag gebrom
  let o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
  o2.connect(g2); g2.connect(audioCtx.destination);
  o2.type = 'sawtooth';
  o2.frequency.setValueAtTime(78, audioCtx.currentTime + 1.8);
  o2.frequency.exponentialRampToValueAtTime(28, audioCtx.currentTime + 3.8);
  g2.gain.setValueAtTime(0.28, audioCtx.currentTime + 1.8);
  g2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 3.8);
  o2.start(audioCtx.currentTime + 1.8); o2.stop(audioCtx.currentTime + 3.8);
}

function sndFanfare() {
  if (!audioCtx) return;
  // C5 E5 G5 C6 (grote terts akkoord omhoog)
  [[523, 0, 0.13], [659, 0.13, 0.13], [784, 0.26, 0.13],
   [1047, 0.39, 0.38], [784, 0.39, 0.38], [1047, 0.77, 0.65]].forEach(([f, t, dur]) => {
    let o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(0.21, audioCtx.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + t + dur);
    o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + dur);
  });
}
