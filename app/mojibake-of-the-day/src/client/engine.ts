import { corrupt, dailySeed, RUN_SECONDS, seededRandom, WORDS, type Twist } from '../shared/game/glitch';
import { buzz, sfx } from './sound';

type Power = 'bomb' | 'slow' | 'double' | 'shield' | 'freeze' | 'heal' | 'magnet';
const POWERS: Power[] = ['bomb', 'slow', 'double', 'shield', 'freeze', 'heal', 'magnet'];
const POWER_LABEL: Record<Power, string> = { bomb: 'UTF-8', slow: 'SLOW', double: '2X', shield: 'SHIELD', freeze: 'FREEZE', heal: 'HEAL', magnet: 'MAGNET' };
const LEVEL_NAMES = ['WARM-UP', 'SWARM', 'SWAY & BOSS', 'CHAOS'];
const LEVEL_SECONDS = 15;

type Token = {
  x: number;
  y: number;
  vy: number;
  w: number;
  h: number;
  shown: string;
  original: string;
  bad: boolean;
  boss: boolean;
  power: Power | null;
  baseX: number;
  amp: number;
  bw: number;
  bh: number;
  s: number;
  hp: number;
  maxHp: number;
  phase: number;
};

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number };
type Floater = { x: number; y: number; text: string; life: number; color: string; size: number };

export type RunResult = { score: number; exorcised: number; bestCombo: number; survived: boolean; integrity: number };

const GREEN = '#4ade80';
const CYAN = '#22d3ee';
const RED = '#fb3b6a';
const MAGENTA = '#e879f9';
const BOSS_AT = 38;
const GOLD = '#fbbf24';
const NEUTRAL = '#a5b4fc';

const EASY_CLEAN = ['hello', 'river', 'pizza', 'music', 'cloud', 'tiger', 'happy', 'green', 'storm', 'dance'];

const pickWord = (rand: () => number, list: readonly string[] = WORDS): string => list[Math.floor(rand() * list.length)] ?? 'café';

/** One 60 second run. Same seed gives the same spawn order for every player of the day. */
export class Engine {
  private tokens: Token[] = [];
  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private rand: () => number;
  private spawnIn = 0.4;
  private time = RUN_SECONDS;
  private integrity = 100;
  private score = 0;
  private combo = 0;
  private bestCombo = 0;
  private exorcised = 0;
  private shake = 0;
  private flash = 0;
  private bossSpawned = false;
  private bossBanner = 0;
  private slow = 0;
  private dbl = 0;
  private freeze = 0;
  private shield = 0;
  private level = 0;
  private levelBanner = 0;
  private trail: { x: number; y: number; age: number }[] = [];
  private clock = 0;
  private done = false;
  private rain: { x: number; y: number; v: number; ch: string }[] = [];
  width = 360;
  height = 560;

  constructor(
    private ctx: CanvasRenderingContext2D,
    day: number,
    private twist: Twist,
    private words: readonly string[],
    private trailColor: string,
    private onEnd: (r: RunResult) => void
  ) {
    this.rand = seededRandom(dailySeed(day));
    this.shield = twist.shields;
    for (let i = 0; i < 28; i++) this.rain.push({ x: Math.random(), y: Math.random(), v: 0.05 + Math.random() * 0.18, ch: corrupt(pickWord(Math.random)).charAt(Math.floor(Math.random() * 3)) });
  }

  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
  }

  private burst(x: number, y: number, color: string, n: number, speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random());
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.4 + Math.random() * 0.5, color, size: 2 + Math.random() * 3 });
    }
  }

  private float(x: number, y: number, text: string, color: string, size = 18) {
    this.floaters.push({ x, y, text, life: 0, color, size });
  }

  private measure(text: string, size: number): number {
    this.ctx.font = `700 ${size}px ui-monospace, Menlo, Consolas, monospace`;
    return this.ctx.measureText(text).width;
  }

  private spawn(boss: boolean) {
    const roll = this.rand();
    const powerRoll = this.rand();
    const power: Token['power'] = !boss && this.twist.powers && powerRoll < 0.1 ? (POWERS[Math.floor(powerRoll * 70)] ?? null) : null;
    const bad = boss || (power === null && roll < 0.66);
    const original = boss ? 'boss' : power ? POWER_LABEL[power] : pickWord(this.rand, !bad && this.level <= 1 ? EASY_CLEAN : this.words);
    const shown = boss ? 'â€™Ã©Ã¼â€”Ã±' : power ? original : bad ? corrupt(original) : original;
    const size = boss ? 34 : 22;
    const w = this.measure(shown, size) + (boss ? 56 : 30);
    const h = boss ? 84 : 46;
    const progress = 1 - this.time / RUN_SECONDS;
    const speed = boss ? 38 : (55 + progress * 105 + this.rand() * 30) * (this.level >= 4 ? 1.2 : 1) * this.twist.speed;
    const amp = boss || this.level < this.twist.swayFrom ? 0 : 26;
    const x = w / 2 + this.rand() * Math.max(1, this.width - w);
    this.tokens.push({ x, y: -h, vy: speed, w: w * 0.5, h: h * 0.5, bw: w, bh: h, s: 0.5, shown, original, bad, boss, power, baseX: x, amp, hp: boss ? this.twist.bossHp : 1, maxHp: boss ? this.twist.bossHp : 1, phase: this.rand() * 6 });
    if (boss) {
      this.bossBanner = 2.2;
      sfx('boss');
    }
  }

  /** Dragging a finger across blocks slices them too (not the boss). */
  swipe(px: number, py: number) {
    this.trail.push({ x: px, y: py, age: 0 });
    this.tap(px, py, true);
  }

  private hurt(amount: number, x: number, y: number): boolean {
    if (this.shield > 0) {
      this.shield -= 1;
      this.burst(x, y, GOLD, 24, 200);
      this.float(x, y, 'SHIELD BLOCKED!', GOLD, 18);
      sfx('shield');
      return true;
    }
    this.combo = 0;
    this.integrity -= amount;
    this.shake = 14;
    this.flash = 0.35;
    sfx('hurt');
    buzz(70);
    return false;
  }

  tap(px: number, py: number, drag = false) {
    if (this.done) return;
    for (let i = this.tokens.length - 1; i >= 0; i--) {
      const t = this.tokens[i];
      if (!t) continue;
      if (drag && t.boss) continue;
      if (Math.abs(px - t.x) > t.w / 2 + 6 || Math.abs(py - t.y) > t.h / 2 + 6) continue;
      if (t.power) {
        this.tokens.splice(i, 1);
        this.usePower(t);
        return;
      }
      if (!t.bad) {
        this.tokens.splice(i, 1);
        this.burst(t.x, t.y, CYAN, 14, 180);
        if (!this.hurt(12, t.x, t.y)) this.float(t.x, t.y, 'That was clean! -12', CYAN, 16);
        return;
      }
      t.hp -= 1;
      this.shake = Math.max(this.shake, t.boss ? 6 : 3);
      this.burst(px, py, MAGENTA, t.boss ? 6 : 8, 160);
      sfx('hit');
      if (t.hp > 0) return;
      this.tokens.splice(i, 1);
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.exorcised += 1;
      sfx('purge', this.combo);
      buzz(12);
      const mult = 1 + Math.floor(this.combo / 5);
      const gain = (t.boss ? 500 : 10) * mult * (this.dbl > 0 ? 2 : 1);
      this.score += gain;
      this.integrity = Math.min(100, this.integrity + (t.boss ? 30 : 1.5));
      this.shake = Math.max(this.shake, t.boss ? 22 : 7);
      this.burst(t.x, t.y, GREEN, t.boss ? 70 : 22, t.boss ? 380 : 240);
      this.float(t.x, t.y - 10, t.boss ? 'BOSS PURGED! +' + gain : t.original, GREEN, t.boss ? 24 : 20);
      if (this.combo % 10 === 0 && !t.boss) this.chain(t);
      if (mult > 1 && this.combo % 5 === 0) this.float(this.width / 2, this.height * 0.4, `COMBO x${mult}!`, '#facc15', 30);
      return;
    }
  }

  /** Every 10th purge in a row sets off a chain reaction on nearby corruption. */
  private chain(src: Token) {
    let n = 0;
    this.tokens = this.tokens.filter((o) => {
      if (!o.bad || o.boss || Math.hypot(o.x - src.x, o.y - src.y) > 130) return true;
      n += 1;
      this.burst(o.x, o.y, GREEN, 14, 220);
      return false;
    });
    if (n === 0) return;
    this.exorcised += n;
    this.score += n * 10 * (this.dbl > 0 ? 2 : 1);
    this.float(src.x, src.y - 34, `CHAIN x${n}!`, '#facc15', 22);
    sfx('chain');
  }

  private usePower(t: Token) {
    sfx('power');
    buzz(25);
    if (t.power === 'double') {
      this.dbl = 8;
      this.burst(t.x, t.y, GOLD, 30, 220);
      this.float(t.x, t.y, '2X SCORE!', GOLD, 22);
      return;
    }
    if (t.power === 'freeze') {
      this.freeze = 3;
      this.burst(t.x, t.y, CYAN, 36, 200);
      this.float(t.x, t.y, 'FROZEN! 3s', CYAN, 24);
      return;
    }
    if (t.power === 'heal') {
      this.integrity = Math.min(100, this.integrity + 30);
      this.burst(t.x, t.y, GREEN, 36, 200);
      this.float(t.x, t.y, '+30 INTEGRITY', GREEN, 22);
      return;
    }
    if (t.power === 'magnet') {
      const hit = this.tokens.filter((o) => o.bad && !o.boss).sort((a, b) => b.y - a.y).slice(0, 5);
      for (const o of hit) {
        this.burst(o.x, o.y, GREEN, 14, 240);
        this.exorcised += 1;
        this.score += 10 * (this.dbl > 0 ? 2 : 1);
      }
      this.tokens = this.tokens.filter((o) => !hit.includes(o));
      this.burst(t.x, t.y, GOLD, 30, 300);
      this.float(this.width / 2, this.height * 0.4, `MAGNET! ${hit.length} purged`, GOLD, 24);
      return;
    }
    if (t.power === 'shield') {
      this.shield += 1;
      this.burst(t.x, t.y, GOLD, 30, 220);
      this.float(t.x, t.y, 'SHIELD UP', GOLD, 22);
      return;
    }
    if (t.power === 'slow') {
      this.slow = 5;
      this.burst(t.x, t.y, GOLD, 30, 220);
      this.float(t.x, t.y, 'TIME SLOWED', GOLD, 22);
      return;
    }
    let n = 0;
    for (const o of this.tokens) {
      if (!o.bad || o.boss) continue;
      n += 1;
      this.burst(o.x, o.y, GREEN, 14, 240);
      this.exorcised += 1;
      this.score += 10 * (this.dbl > 0 ? 2 : 1);
    }
    this.tokens = this.tokens.filter((o) => !o.bad || o.boss);
    this.shake = 20;
    this.flash = 0.15;
    this.burst(t.x, t.y, GOLD, 60, 420);
    this.float(this.width / 2, this.height * 0.4, `UTF-8 BLAST! ${n} purged`, GOLD, 26);
  }

  private finish(survived: boolean) {
    if (this.done) return;
    this.done = true;
    sfx(survived ? 'win' : 'lose');
    const bonus = survived ? Math.round(this.integrity) * 5 : 0;
    this.score += bonus;
    this.onEnd({ score: this.score, exorcised: this.exorcised, bestCombo: this.bestCombo, survived, integrity: Math.max(0, Math.round(this.integrity)) });
  }

  step(dt: number) {
    this.clock += dt;
    const d = Math.min(dt, 0.05) * (this.slow > 0 ? 0.45 : 1);
    this.slow = Math.max(0, this.slow - Math.min(dt, 0.05));
    if (!this.done) {
      this.time -= d;
      this.spawnIn -= this.freeze > 0 ? 0 : d;
      const progress = 1 - this.time / RUN_SECONDS;
      const lvl = Math.min(4, Math.floor((RUN_SECONDS - this.time) / LEVEL_SECONDS) + 1);
      if (lvl !== this.level) {
        this.level = lvl;
        this.levelBanner = 2;
        if (lvl > 1) sfx('level');
      }
      if (!this.bossSpawned && RUN_SECONDS - this.time >= BOSS_AT) {
        this.bossSpawned = true;
        this.spawn(true);
      }
      if (this.spawnIn <= 0) {
        this.spawn(false);
        this.spawnIn = Math.max(0.28, 1 - progress * 0.72) * (0.7 + this.rand() * 0.6) * (this.level === 2 || this.level === 4 ? 0.78 : 1) * this.twist.spawn;
      }
      for (let i = this.tokens.length - 1; i >= 0; i--) {
        const t = this.tokens[i];
        if (!t) continue;
        t.y += t.vy * (this.freeze > 0 ? 0 : d);
        const lane = t.baseX + (t.amp ? Math.sin(this.clock * 2.2 + t.phase) * t.amp : 0);
        t.s = 0.5 + 0.5 * Math.min(1.1, Math.max(0, t.y / this.height));
        t.x = this.width / 2 + (lane - this.width / 2) * t.s;
        t.w = t.bw * t.s;
        t.h = t.bh * t.s;
        if (t.y - t.h / 2 > this.height) {
          this.tokens.splice(i, 1);
          if (t.bad) {
            const fx = Math.min(this.width - 40, Math.max(40, t.x));
            if (!this.hurt(t.boss ? 45 : 8, fx, this.height - 30)) this.float(fx, this.height - 30, t.boss ? 'THE BOSS BROKE THROUGH!' : 'Corruption spreads', RED, 16);
          }
        }
      }
      if (this.integrity <= 0) this.finish(false);
      else if (this.time <= 0) this.finish(true);
    }
    for (const p of this.particles) {
      p.life += d;
      p.x += p.vx * d;
      p.y += p.vy * d;
      p.vy += 260 * d;
    }
    this.particles = this.particles.filter((p) => p.life < p.max);
    for (const f of this.floaters) {
      f.life += d;
      f.y -= 38 * d;
    }
    this.floaters = this.floaters.filter((f) => f.life < 1.1);
    this.shake = Math.max(0, this.shake - 40 * d);
    this.flash = Math.max(0, this.flash - d);
    this.bossBanner = Math.max(0, this.bossBanner - d);
    this.levelBanner = Math.max(0, this.levelBanner - d);
    this.dbl = Math.max(0, this.dbl - d);
    this.freeze = Math.max(0, this.freeze - d);
    for (const p of this.trail) p.age += d;
    this.trail = this.trail.filter((p) => p.age < 0.25);
    for (const r of this.rain) {
      r.y += r.v * d;
      if (r.y > 1) r.y = 0;
    }
  }

  draw() {
    const c = this.ctx;
    const { width: w, height: h } = this;
    c.save();
    this.drawBackdrop();
    c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    for (const t of this.tokens) this.drawToken(t);

    c.lineCap = 'round';
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1];
      const b = this.trail[i];
      if (!a || !b) continue;
      c.globalAlpha = Math.max(0, 1 - b.age / 0.25);
      const tc = this.trailColor === 'rainbow' ? `hsl(${(this.clock * 360) % 360},100%,65%)` : this.trailColor;
      c.strokeStyle = tc;
      c.shadowColor = tc;
      c.shadowBlur = 14;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
    }
    c.shadowBlur = 0;
    for (const p of this.particles) {
      c.globalAlpha = 1 - p.life / p.max;
      c.fillStyle = p.color;
      c.fillRect(p.x, p.y, p.size, p.size);
    }
    c.globalAlpha = 1;
    c.textAlign = 'center';
    for (const f of this.floaters) {
      c.globalAlpha = Math.max(0, 1 - f.life / 1.1);
      c.font = `800 ${f.size}px ui-monospace, Menlo, Consolas, monospace`;
      c.fillStyle = f.color;
      c.shadowColor = f.color;
      c.shadowBlur = 12;
      c.fillText(f.text, f.x, f.y);
    }
    c.shadowBlur = 0;
    c.globalAlpha = 1;
    c.restore();

    if (this.flash > 0) {
      c.fillStyle = `rgba(251,59,106,${this.flash * 0.5})`;
      c.fillRect(0, 0, w, h);
    }
    // glitch slices while integrity is low
    if (this.integrity < 45) {
      for (let i = 0; i < 4; i++) {
        c.fillStyle = Math.random() < 0.5 ? 'rgba(251,59,106,0.25)' : 'rgba(34,211,238,0.22)';
        c.fillRect((Math.random() - 0.5) * 30, Math.random() * h, w, 3 + Math.random() * 6);
      }
    }
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    this.drawHud();
  }

  /** Synthwave tunnel: sky, glowing sun, stars and a perspective grid rushing toward the player. */
  private drawBackdrop() {
    const c = this.ctx;
    const { width: w, height: h } = this;
    const hz = h * 0.17;
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#04040d');
    sky.addColorStop(0.17, '#2a0a4a');
    sky.addColorStop(0.3, '#0a0720');
    sky.addColorStop(1, '#05060f');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    const sun = c.createRadialGradient(w / 2, hz, 4, w / 2, hz, w * 0.55);
    sun.addColorStop(0, 'rgba(255,120,200,0.85)');
    sun.addColorStop(0.25, 'rgba(192,38,211,0.35)');
    sun.addColorStop(1, 'rgba(192,38,211,0)');
    c.fillStyle = sun;
    c.fillRect(0, 0, w, hz + 90);
    for (const r of this.rain) {
      c.fillStyle = `rgba(200,220,255,${0.15 + (r.v % 0.1) * 3})`;
      c.fillRect(r.x * w, (r.y * hz) % hz, 1.5, 1.5);
    }
    const flow = (this.clock * 0.35) % 1;
    c.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const p = ((i + flow) / 14) ** 2;
      const y = hz + (h - hz) * p;
      c.strokeStyle = `rgba(232,121,249,${0.1 + p * 0.45})`;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    for (let k = -8; k <= 8; k++) {
      c.strokeStyle = 'rgba(34,211,238,0.22)';
      c.beginPath();
      c.moveTo(w / 2 + k * 6, hz);
      c.lineTo(w / 2 + k * (w * 0.32), h);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,120,200,0.7)';
    c.beginPath();
    c.moveTo(0, hz);
    c.lineTo(w, hz);
    c.stroke();
    c.font = '14px ui-monospace, Menlo, Consolas, monospace';
    c.fillStyle = 'rgba(74,222,128,0.1)';
    for (const r of this.rain) c.fillText(r.ch, r.x * w, hz + r.y * (h - hz));
  }

  private drawToken(t: Token) {
    const c = this.ctx;
    const jitter = t.boss ? Math.sin(this.clock * 40 + t.phase) * 3 : 0;
    const x = t.x + jitter;
    const color = t.boss ? MAGENTA : t.power ? GOLD : NEUTRAL;
    c.save();
    c.globalAlpha = Math.min(1, 0.3 + t.s);
    c.shadowColor = color;
    c.shadowBlur = 14 * t.s;
    const top = t.boss ? '#5b1a63' : t.power ? '#6b4a0a' : '#3a3f8f';
    const bottom = t.boss ? '#1c0620' : t.power ? '#2b1d02' : '#10123a';
    const grad = c.createLinearGradient(0, t.y - t.h / 2, 0, t.y + t.h / 2);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    c.fillStyle = grad;
    c.strokeStyle = color;
    c.lineWidth = (t.boss ? 3 : 2) * t.s;
    c.beginPath();
    c.roundRect(x - t.w / 2, t.y - t.h / 2, t.w, t.h, 12 * t.s);
    c.fill();
    c.stroke();
    c.shadowBlur = 0;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const size = (t.boss ? 34 : 22) * t.s;
    c.font = `700 ${size}px ui-monospace, Menlo, Consolas, monospace`;
    const ty = t.y - (t.boss ? 8 * t.s : 0);
    if (t.boss) {
      c.fillStyle = 'rgba(34,211,238,0.7)';
      c.fillText(t.shown, x - 2, ty);
      c.fillStyle = 'rgba(251,59,106,0.8)';
      c.fillText(t.shown, x + 2, ty);
    }
    c.fillStyle = t.power ? '#fde68a' : '#f1f5f9';
    c.fillText(t.shown, x, ty);
    if (t.boss) {
      const bw = t.w - 36 * t.s;
      c.fillStyle = 'rgba(255,255,255,0.15)';
      c.fillRect(x - bw / 2, t.y + 22 * t.s, bw, 8 * t.s);
      c.fillStyle = MAGENTA;
      c.fillRect(x - bw / 2, t.y + 22 * t.s, bw * (t.hp / t.maxHp), 8 * t.s);
    }
    c.restore();
  }

  private drawHud() {
    const c = this.ctx;
    const w = this.width;
    c.save();
    c.textBaseline = 'top';
    c.textAlign = 'left';
    c.font = '800 26px ui-monospace, Menlo, Consolas, monospace';
    c.fillStyle = '#fff';
    c.fillText(String(this.score), 14, 12);
    c.font = '700 12px ui-monospace, Menlo, Consolas, monospace';
    c.fillStyle = '#94a3b8';
    c.fillText('SCORE', 14, 42);
    c.textAlign = 'right';
    c.font = '800 26px ui-monospace, Menlo, Consolas, monospace';
    c.fillStyle = this.time < 10 ? RED : '#fff';
    c.fillText(Math.max(0, Math.ceil(this.time)) + 's', w - 14, 12);
    if (this.combo >= 2) {
      c.textAlign = 'center';
      c.font = '800 20px ui-monospace, Menlo, Consolas, monospace';
      c.fillStyle = '#facc15';
      c.fillText(`${this.combo} COMBO`, w / 2, 14);
    }
    const bw = w - 28;
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fillRect(14, 64, bw, 8);
    c.fillStyle = this.integrity > 50 ? GREEN : this.integrity > 25 ? '#facc15' : RED;
    c.fillRect(14, 64, bw * Math.max(0, this.integrity) / 100, 8);
    c.textAlign = 'left';
    c.font = '700 10px ui-monospace, Menlo, Consolas, monospace';
    c.fillStyle = '#94a3b8';
    c.fillText('SYSTEM INTEGRITY', 14, 76);
    c.textAlign = 'left';
    c.textBaseline = 'top';
    c.font = '800 13px ui-monospace, Menlo, Consolas, monospace';
    let hx = 14;
    const tags: [string, string][] = [];
    if (this.shield > 0) tags.push([`SHIELD x${this.shield}`, GOLD]);
    if (this.dbl > 0) tags.push([`2X ${Math.ceil(this.dbl)}s`, GOLD]);
    if (this.slow > 0) tags.push([`SLOW ${Math.ceil(this.slow)}s`, CYAN]);
    if (this.freeze > 0) tags.push([`FREEZE ${Math.ceil(this.freeze)}s`, CYAN]);
    for (const [label, col] of tags) {
      c.fillStyle = col;
      c.fillText(label, hx, 94);
      hx += c.measureText(label).width + 14;
    }
    c.textAlign = 'right';
    c.fillStyle = '#94a3b8';
    c.fillText(`LEVEL ${this.level}`, w - 14, 76);
    if (this.levelBanner > 0 && this.bossBanner <= 0) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.globalAlpha = Math.min(1, this.levelBanner);
      c.font = '900 26px ui-monospace, Menlo, Consolas, monospace';
      c.fillStyle = '#fff';
      c.shadowColor = CYAN;
      c.shadowBlur = 16;
      c.fillText(`LEVEL ${this.level}: ${LEVEL_NAMES[this.level - 1] ?? ''}`, w / 2, this.height * 0.45);
      c.shadowBlur = 0;
      c.globalAlpha = 1;
    }
    if (this.bossBanner > 0) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.globalAlpha = Math.min(1, this.bossBanner);
      c.font = '900 30px ui-monospace, Menlo, Consolas, monospace';
      c.fillStyle = MAGENTA;
      c.shadowColor = MAGENTA;
      c.shadowBlur = 20;
      c.fillText('WARNING: BOSS CORRUPTION', w / 2, this.height * 0.45);
    }
    c.restore();
  }
}
