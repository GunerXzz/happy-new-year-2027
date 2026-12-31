/**
 * Full-screen interactive HTML5 Canvas animation engine:
 * - Twinkling stars with pastel highlights
 * - Drifting cotton-candy horizon clouds
 * - Floating iridescent bubbles (tappable to pop!)
 * - Warm glowing fireflies near the pine skyline & hillside
 * - Drifting sky lanterns (ambient + user-released)
 * - Neon fireworks (chrysanthemum, ring, star, bubble & "2027" text burst)
 * - CHAOS MODE multi-wave barrage + pastel/neon confetti
 */
(function () {
  const NEON_PALETTE = [
    "#ff66c4", // hot bubble pink
    "#5ce1e6", // electric sky blue
    "#c792ff", // pastel lavender
    "#ffe066", // bright gold
    "#7bf1a8", // mint sparkle
    "#ff9be0", // cotton pink
    "#9de8ff", // baby sky blue
    "#ffffff", // crisp sparkle white
  ];

  const MAX_PARTICLES = 1200;

  class SceneEngine {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = 1;
      this.phase = "opening";
      this.rafId = null;
      this.lastTime = 0;
      this.elapsed = 0;
      this.autoFireworkTimer = 0;

      this.stars = [];
      this.clouds = [];
      this.bubbles = [];
      this.fireflies = [];
      this.lanterns = [];
      this.rockets = [];
      this.particles = [];
      this.bubbleRings = [];
      this.confetti = [];
      this.chaosTimers = [];
    }

    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.resize();
      window.addEventListener("resize", () => this.resize());

      this._seedWorld();
      this.lastTime = performance.now();
      const loop = (now) => {
        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;
        this.elapsed += dt;
        this._update(dt);
        this._render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    resize() {
      if (!this.canvas) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    setPhase(phase) {
      this.phase = phase;
      if (phase === "fireworks") {
        this.autoFireworkTimer = 2.6;
      }
    }

    reset() {
      this.chaosTimers.forEach((id) => clearTimeout(id));
      this.chaosTimers = [];
      this.rockets = [];
      this.particles = [];
      this.bubbleRings = [];
      this.confetti = [];
      this.lanterns = [];
      this.phase = "opening";
      this._seedLanterns(4);
    }

    _seedWorld() {
      // Stars (~115)
      this.stars = [];
      const starColors = ["#ffffff", "#ffd9f2", "#d6f2ff", "#fff5c2"];
      for (let i = 0; i < 115; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.72,
          r: Math.random() < 0.16 ? 2.1 + Math.random() * 1.4 : 0.7 + Math.random() * 1.3,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          phase: Math.random() * Math.PI * 2,
          speed: 1.1 + Math.random() * 2.2,
          isSparkle: Math.random() < 0.15,
        });
      }

      // Soft horizon clouds
      this.clouds = [];
      for (let i = 0; i < 7; i++) {
        this.clouds.push({
          x: Math.random() * this.width,
          y: this.height * (0.48 + Math.random() * 0.22),
          w: 160 + Math.random() * 200,
          h: 44 + Math.random() * 34,
          speed: 6 + Math.random() * 10,
          isPink: i % 2 === 0,
        });
      }

      // Floating iridescent bubbles
      this.bubbles = [];
      for (let i = 0; i < 16; i++) {
        this.bubbles.push(this._makeBubble(true));
      }

      // Warm glowing fireflies near pine skyline & hillside
      this.fireflies = [];
      for (let i = 0; i < 36; i++) {
        this.fireflies.push({
          baseX: Math.random() * this.width,
          baseY: this.height * (0.58 + Math.random() * 0.34),
          ampX: 16 + Math.random() * 34,
          ampY: 10 + Math.random() * 22,
          speed: 0.4 + Math.random() * 0.85,
          phase: Math.random() * Math.PI * 2,
          pulseSpeed: 1.6 + Math.random() * 2.2,
          r: 1.6 + Math.random() * 2.4,
          color: Math.random() < 0.72 ? "#ffe58f" : Math.random() < 0.5 ? "#ffb3d9" : "#9fe6ff",
        });
      }

      this._seedLanterns(4);
    }

    _seedLanterns(count) {
      for (let i = 0; i < count; i++) {
        this.lanterns.push({
          x: Math.random() * this.width,
          y: this.height * (0.2 + Math.random() * 0.55),
          vy: 12 + Math.random() * 16,
          scale: 0.34 + Math.random() * 0.38,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 12 + Math.random() * 18,
          opacity: 0.48 + Math.random() * 0.34,
          isUser: false,
        });
      }
    }

    _makeBubble(randomY = false) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : this.height + 30 + Math.random() * 60,
        r: 9 + Math.random() * 18,
        vy: 14 + Math.random() * 24,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.9 + Math.random() * 1.1,
        hue: Math.random() < 0.5 ? "pink" : "blue",
      };
    }

    /**
     * Check if user tapped on a drifting bubble. Returns true if popped.
     */
    tryPopBubbleAt(x, y) {
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        const dx = x - b.x;
        const dy = y - b.y;
        if (dx * dx + dy * dy <= (b.r + 12) * (b.r + 12)) {
          this.spawnMiniSparkles(b.x, b.y, b.hue === "pink" ? "#ff9be0" : "#8ee2ff", 14);
          this.bubbleRings.push({
            x: b.x,
            y: b.y,
            r: b.r * 0.7,
            maxR: b.r * 2.1,
            alpha: 0.9,
            color: b.hue === "pink" ? "#ff9be0" : "#9de8ff",
          });
          this.bubbles[i] = this._makeBubble(false);
          return true;
        }
      }
      return false;
    }

    releaseLanternFrom(x, y) {
      this.lanterns.push({
        x,
        y,
        vy: 42 + Math.random() * 14,
        scale: 0.92,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 22,
        opacity: 1,
        isUser: true,
      });
      this.spawnMiniSparkles(x, y, "#ffe066", 20);
      this.spawnMiniSparkles(x, y, "#ff9be0", 14);
    }

    spawnMiniSparkles(x, y, color = "#ff9be0", count = 16) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = 45 + Math.random() * 135;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          gravity: 130,
          drag: 0.94,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 0.55 + Math.random() * 0.45,
          r: 2 + Math.random() * 2.6,
          color: i % 3 === 0 ? "#ffffff" : color,
          trail: false,
          hold: 0,
        });
      }
    }

    /**
     * Launch a glowing rocket from the horizon up to (targetX, targetY)
     */
    launchFireworkAt(targetX, targetY, style = null, isBig = false) {
      const startX = targetX + (Math.random() - 0.5) * 140;
      const startY = this.height - 95;
      const color = NEON_PALETTE[Math.floor(Math.random() * NEON_PALETTE.length)];
      const secondary = NEON_PALETTE[Math.floor(Math.random() * NEON_PALETTE.length)];
      const styles = ["chrysanthemum", "ring", "star", "bubble"];
      const chosenStyle = style || styles[Math.floor(Math.random() * styles.length)];

      this.rockets.push({
        x: Math.max(40, Math.min(this.width - 40, startX)),
        y: startY,
        targetX: Math.max(40, Math.min(this.width - 40, targetX)),
        targetY: Math.max(68, Math.min(this.height * 0.62, targetY)),
        t: 0,
        duration: 0.42 + Math.random() * 0.22,
        startX: Math.max(40, Math.min(this.width - 40, startX)),
        startY,
        color,
        secondary,
        style: chosenStyle,
        isBig,
      });

      if (window.SoundEngine) {
        window.SoundEngine.playFireworkLaunch();
      }
    }

    /**
     * Instant burst without rocket travel (great for dense Chaos waves)
     */
    _burstAt(x, y, color, secondary, style, isBig = false) {
      if (window.SoundEngine) {
        window.SoundEngine.playFireworkBurst(isBig);
      }

      if (style === "bubble") {
        // Expanding pastel neon rings + tiny inner dots
        for (let r = 0; r < 2; r++) {
          this.bubbleRings.push({
            x,
            y,
            r: 8 + r * 14,
            maxR: (isBig ? 125 : 88) + r * 28,
            alpha: 0.95,
            color: r === 0 ? color : secondary,
          });
        }
        const dots = isBig ? 48 : 30;
        for (let i = 0; i < dots; i++) {
          const angle = (Math.PI * 2 * i) / dots;
          const spd = (isBig ? 150 : 105) + Math.random() * 65;
          this._pushParticle({
            x,
            y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            gravity: 60,
            drag: 0.96,
            life: 0.95 + Math.random() * 0.45,
            r: 2.6 + Math.random() * 2,
            color: i % 2 === 0 ? color : secondary,
            trail: false,
            hold: 0,
          });
        }
        return;
      }

      if (style === "star") {
        const points = 5;
        const count = isBig ? 85 : 58;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const starShape = 0.52 + 0.48 * Math.abs(Math.cos((angle * points) / 2));
          const spd = (isBig ? 230 : 165) * starShape + (Math.random() - 0.5) * 20;
          this._pushParticle({
            x,
            y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            gravity: 85,
            drag: 0.955,
            life: 1.05 + Math.random() * 0.45,
            r: 2.2 + Math.random() * 2,
            color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? color : secondary,
            trail: true,
            hold: 0,
          });
        }
        return;
      }

      if (style === "ring") {
        const count = isBig ? 74 : 48;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count;
          const spd = (isBig ? 185 : 135) + (Math.random() - 0.5) * 18;
          this._pushParticle({
            x,
            y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            gravity: 78,
            drag: 0.955,
            life: 1.0 + Math.random() * 0.45,
            r: 2.4 + Math.random() * 1.8,
            color: i % 2 === 0 ? color : secondary,
            trail: true,
            hold: 0,
          });
        }
        return;
      }

      // Default: chrysanthemum
      const count = isBig ? 90 : 58;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = (isBig ? 70 : 48) + Math.random() * (isBig ? 210 : 155);
        this._pushParticle({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          gravity: 112,
          drag: 0.952,
          life: 1.0 + Math.random() * 0.65,
          r: 2 + Math.random() * 2.2,
          color: Math.random() < 0.2 ? "#ffffff" : Math.random() < 0.55 ? color : secondary,
          trail: true,
          hold: 0,
        });
      }
    }

    /**
     * Sparkle firework spelling "2027" in the sky!
     */
    launch2027Formation() {
      const text = (window.NEW_YEAR_CONFIG && window.NEW_YEAR_CONFIG.yearTo) || "2027";
      const off = document.createElement("canvas");
      const ow = 320;
      const oh = 120;
      off.width = ow;
      off.height = oh;
      const octx = off.getContext("2d");

      octx.clearRect(0, 0, ow, oh);
      octx.fillStyle = "#ffffff";
      octx.font = "900 94px Fredoka, Arial Black, sans-serif";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(text, ow / 2, oh / 2);

      const img = octx.getImageData(0, 0, ow, oh).data;
      const points = [];
      const step = 4;
      for (let y = 0; y < oh; y += step) {
        for (let x = 0; x < ow; x += step) {
          const alpha = img[(y * ow + x) * 4 + 3];
          if (alpha > 150) {
            points.push({ x: x - ow / 2, y: y - oh / 2 });
          }
        }
      }

      // Scale neatly to fit both desktop & narrow 390px phone
      const targetWidth = Math.min(this.width * 0.78, 520);
      const scale = targetWidth / ow;
      const centerX = this.width / 2;
      const centerY = Math.max(175, Math.min(this.height * 0.36, 290));

      const stride = points.length > 340 ? Math.ceil(points.length / 340) : 1;
      for (let i = 0; i < points.length; i += stride) {
        const pt = points[i];
        const px = centerX + pt.x * scale;
        const py = centerY + pt.y * scale;
        const normX = (pt.x + ow / 2) / ow;
        const color =
          normX < 0.34 ? "#ff85d2" : normX < 0.67 ? "#fff2a6" : "#7fd4ff";

        this._pushParticle({
          x: px + (Math.random() - 0.5) * 2.5,
          y: py + (Math.random() - 0.5) * 2.5,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18,
          gravity: 58,
          drag: 0.96,
          life: 2.9 + Math.random() * 0.9,
          r: 2.5 + Math.random() * 1.4,
          color: Math.random() < 0.14 ? "#ffffff" : color,
          trail: false,
          hold: 1.45 + Math.random() * 0.35, // holds clearly readable as "2027"
        });
      }

      if (window.SoundEngine) {
        window.SoundEngine.playFireworkBurst(true);
      }

      // Celebratory flanking neon bursts
      this.launchFireworkAt(this.width * 0.2, this.height * 0.3, "star", true);
      this.launchFireworkAt(this.width * 0.8, this.height * 0.28, "bubble", true);
      setTimeout(() => {
        this.launchFireworkAt(this.width * 0.32, this.height * 0.22, "chrysanthemum", false);
        this.launchFireworkAt(this.width * 0.68, this.height * 0.24, "ring", false);
      }, 420);
    }

    /**
     * Trigger 3.8s CHAOS MODE barrage + falling neon/pastel confetti
     */
    triggerChaosBurst() {
      if (window.SoundEngine) {
        window.SoundEngine.playChaosFanfare();
      }

      // Rain confetti
      const confettiCount = 110;
      for (let i = 0; i < confettiCount; i++) {
        this.confetti.push({
          x: Math.random() * this.width,
          y: -20 - Math.random() * 180,
          vx: (Math.random() - 0.5) * 130,
          vy: 110 + Math.random() * 190,
          w: 6 + Math.random() * 7,
          h: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
          color: NEON_PALETTE[Math.floor(Math.random() * NEON_PALETTE.length)],
          life: 3.6 + Math.random() * 1.4,
        });
      }

      // Multi-wave firework barrage
      const waves = 9;
      for (let w = 0; w < waves; w++) {
        const id = setTimeout(() => {
          const bursts = w % 2 === 0 ? 2 : 1;
          for (let b = 0; b < bursts; b++) {
            const x = this.width * (0.12 + Math.random() * 0.76);
            const y = this.height * (0.14 + Math.random() * 0.42);
            const c1 = NEON_PALETTE[Math.floor(Math.random() * NEON_PALETTE.length)];
            const c2 = NEON_PALETTE[Math.floor(Math.random() * NEON_PALETTE.length)];
            const styles = ["chrysanthemum", "star", "ring", "bubble"];
            this._burstAt(x, y, c1, c2, styles[Math.floor(Math.random() * styles.length)], true);
          }
        }, w * 320);
        this.chaosTimers.push(id);
      }
    }

    _pushParticle(p) {
      if (this.particles.length >= MAX_PARTICLES) {
        this.particles.shift();
      }
      this.particles.push({
        ...p,
        maxLife: p.life,
        prevX: p.x,
        prevY: p.y,
      });
    }

    _update(dt) {
      // Clouds drift
      for (const c of this.clouds) {
        c.x += c.speed * dt;
        if (c.x - c.w > this.width) c.x = -c.w;
      }

      // Bubbles rise & sway
      for (let i = 0; i < this.bubbles.length; i++) {
        const b = this.bubbles[i];
        b.y -= b.vy * dt;
        b.swayPhase += b.swaySpeed * dt;
        b.x += Math.sin(b.swayPhase) * 14 * dt;
        if (b.y + b.r < -20) {
          this.bubbles[i] = this._makeBubble(false);
        }
      }

      // Sky lanterns rise
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.y -= l.vy * dt;
        l.swayPhase += 1.2 * dt;
        l.x += Math.sin(l.swayPhase) * l.swayAmp * dt * 0.4;
        if (l.y < -90) {
          if (l.isUser) {
            this.lanterns.splice(i, 1);
          } else {
            l.y = this.height * 0.72 + Math.random() * 60;
            l.x = Math.random() * this.width;
          }
        }
      }

      // Occasional gentle ambient fireworks during fireworks phase
      if (this.phase === "fireworks") {
        this.autoFireworkTimer -= dt;
        if (this.autoFireworkTimer <= 0) {
          this.autoFireworkTimer = 2.4 + Math.random() * 2.2;
          const x = this.width * (0.14 + Math.random() * 0.72);
          const y = this.height * (0.16 + Math.random() * 0.36);
          this.launchFireworkAt(x, y, null, Math.random() < 0.35);
        }
      }

      // Rockets traveling to target
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.t += dt;
        const p = Math.min(r.t / r.duration, 1);
        const ease = 1 - Math.pow(1 - p, 2);
        r.x = r.startX + (r.targetX - r.startX) * ease;
        r.y = r.startY + (r.targetY - r.startY) * ease;

        // Subtle sparkling tail
        if (Math.random() < 0.65) {
          this._pushParticle({
            x: r.x,
            y: r.y,
            vx: (Math.random() - 0.5) * 18,
            vy: 25 + Math.random() * 25,
            gravity: 40,
            drag: 0.94,
            life: 0.28 + Math.random() * 0.14,
            r: 1.8,
            color: "#ffe9a8",
            trail: false,
            hold: 0,
          });
        }

        if (p >= 1) {
          this._burstAt(r.targetX, r.targetY, r.color, r.secondary, r.style, r.isBig);
          this.rockets.splice(i, 1);
        }
      }

      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.prevX = pt.x;
        pt.prevY = pt.y;
        pt.life -= dt;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        if (pt.hold > 0) {
          pt.hold -= dt;
          // Gentle twinkle hover while forming "2027"
          pt.x += Math.sin(this.elapsed * 5 + i) * 4 * dt;
          pt.y += Math.cos(this.elapsed * 4 + i) * 3 * dt;
        } else {
          pt.vx *= Math.pow(pt.drag, dt * 60);
          pt.vy *= Math.pow(pt.drag, dt * 60);
          pt.vy += pt.gravity * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
        }
      }

      // Expanding bubble rings
      for (let i = this.bubbleRings.length - 1; i >= 0; i--) {
        const br = this.bubbleRings[i];
        br.r += (br.maxR - br.r) * 7.5 * dt + 22 * dt;
        br.alpha -= 1.25 * dt;
        if (br.alpha <= 0 || br.r >= br.maxR) {
          this.bubbleRings.splice(i, 1);
        }
      }

      // Confetti
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life -= dt;
        c.x += c.vx * dt + Math.sin(this.elapsed * 4 + i) * 30 * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;
        if (c.life <= 0 || c.y > this.height + 30) {
          this.confetti.splice(i, 1);
        }
      }
    }

    _render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      const isNight = this.phase === "countdown" || this.phase === "fireworks";
      const starBoost = isNight ? 1.0 : this.phase === "opening" ? 0.62 : 0.8;

      // 1. Twinkling Stars
      for (const s of this.stars) {
        const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase));
        ctx.save();
        ctx.globalAlpha = twinkle * starBoost;
        ctx.fillStyle = s.color;
        if (s.isSparkle && twinkle > 0.68) {
          const arm = s.r * 2.5;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x + s.r * 0.45, s.y - s.r * 0.45);
          ctx.lineTo(s.x + arm, s.y);
          ctx.lineTo(s.x + s.r * 0.45, s.y + s.r * 0.45);
          ctx.lineTo(s.x, s.y + arm);
          ctx.lineTo(s.x - s.r * 0.45, s.y + s.r * 0.45);
          ctx.lineTo(s.x - arm, s.y);
          ctx.lineTo(s.x - s.r * 0.45, s.y - s.r * 0.45);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Soft pastel clouds near horizon
      const cloudAlpha = isNight ? 0.08 : 0.19;
      for (const c of this.clouds) {
        const grad = ctx.createRadialGradient(c.x, c.y, c.h * 0.15, c.x, c.y, c.w * 0.55);
        if (c.isPink) {
          grad.addColorStop(0, `rgba(255, 194, 233, ${cloudAlpha})`);
          grad.addColorStop(1, "rgba(255, 194, 233, 0)");
        } else {
          grad.addColorStop(0, `rgba(170, 230, 255, ${cloudAlpha})`);
          grad.addColorStop(1, "rgba(170, 230, 255, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w * 0.55, c.h, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Released & ambient sky lanterns
      for (const l of this.lanterns) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.scale(l.scale, l.scale);
        ctx.globalAlpha = l.opacity;

        // Warm outer halo
        const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
        glow.addColorStop(0, "rgba(255, 224, 130, 0.72)");
        glow.addColorStop(0.5, "rgba(255, 143, 212, 0.28)");
        glow.addColorStop(1, "rgba(255, 143, 212, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 52, 0, Math.PI * 2);
        ctx.fill();

        // Lantern body
        const bodyGrad = ctx.createLinearGradient(0, -24, 0, 22);
        bodyGrad.addColorStop(0, "#fff8d6");
        bodyGrad.addColorStop(0.55, "#ffbf66");
        bodyGrad.addColorStop(1, "#ff8ad4");
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.roundRect(-16, -24, 32, 42, [14, 14, 6, 6]);
        ctx.fill();

        // Bottom rim
        ctx.fillStyle = "#8a5a7f";
        ctx.fillRect(-10, 17, 20, 4);
        ctx.restore();
      }

      // 4. Floating iridescent bubbles
      const bubbleAlpha = isNight ? 0.36 : 0.6;
      for (const b of this.bubbles) {
        ctx.save();
        ctx.globalAlpha = bubbleAlpha;
        const grad = ctx.createRadialGradient(
          b.x - b.r * 0.35,
          b.y - b.r * 0.35,
          b.r * 0.1,
          b.x,
          b.y,
          b.r
        );
        grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
        grad.addColorStop(
          0.55,
          b.hue === "pink" ? "rgba(255, 165, 225, 0.18)" : "rgba(130, 218, 255, 0.18)"
        );
        grad.addColorStop(
          1,
          b.hue === "pink" ? "rgba(255, 143, 212, 0.58)" : "rgba(127, 212, 255, 0.58)"
        );
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Specular glint
        ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
        ctx.beginPath();
        ctx.ellipse(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.24, b.r * 0.12, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Warm glowing fireflies
      for (const f of this.fireflies) {
        const x = f.baseX + Math.sin(this.elapsed * f.speed + f.phase) * f.ampX;
        const y = f.baseY + Math.cos(this.elapsed * f.speed * 0.8 + f.phase) * f.ampY;
        const pulse = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(this.elapsed * f.pulseSpeed + f.phase));

        ctx.save();
        ctx.globalAlpha = pulse * (isNight ? 0.95 : 0.82);
        const halo = ctx.createRadialGradient(x, y, 0.5, x, y, f.r * 5.2);
        halo.addColorStop(0, f.color);
        halo.addColorStop(0.45, f.color + "55");
        halo.addColorStop(1, f.color + "00");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, f.r * 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fffef2";
        ctx.beginPath();
        ctx.arc(x, y, f.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. Expanding bubble / firework rings
      for (const br of this.bubbleRings) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, br.alpha);
        ctx.strokeStyle = br.color;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 12;
        ctx.shadowColor = br.color;
        ctx.beginPath();
        ctx.arc(br.x, br.y, br.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Rockets
      for (const r of this.rockets) {
        ctx.save();
        ctx.fillStyle = "#fff8dc";
        ctx.shadowBlur = 12;
        ctx.shadowColor = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Firework particles (additive glow feel)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const pt of this.particles) {
        const ratio = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = Math.min(1, ratio * 1.15);
        if (pt.trail && pt.hold <= 0) {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = pt.r * 1.15;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(pt.prevX, pt.prevY);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * (0.55 + ratio * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 9. Confetti
      for (const c of this.confetti) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, c.life);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
    }
  }

  window.SceneEngine = new SceneEngine();
})();
