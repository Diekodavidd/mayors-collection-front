/* The clothes rail on the homepage: sliding, throwing and the swing of each hanger.
   It moves the hangers directly, outside React, because it runs on every frame.
   React draws the hangers and is told when a different shirt reaches the front. */
const mod = (x, m) => ((x % m) + m) % m;

export class Rail {
  constructor({ hero, stage, hangers, count, start, calm, onFront, onTap }) {
    Object.assign(this, { hero, stage, count, calm, onFront, onTap });
    this.hangs = hangers.map((el) => ({ el, turn: 0, angle: 0, speed: 0 }));
    this.goal = start;
    this.pos = calm ? start : start - 2.2;      // glides in from the side
    this.vel = 0;
    this.now = -1;
    this.frame = 0;
    this.held = false;
    this.wheelAt = 0;

    this.stop = new AbortController();
    const on = (el, type, fn, more) => el.addEventListener(type, fn, { signal: this.stop.signal, ...more });
    on(stage, 'pointerdown', this.grab);
    on(stage, 'pointermove', this.drag);
    on(stage, 'pointerup', this.drop);
    on(stage, 'pointercancel', this.drop);
    on(hero, 'wheel', this.wheel, { passive: false });
    on(hero, 'keydown', (e) => {
      if (e.key === 'ArrowLeft') this.go(-1);
      if (e.key === 'ArrowRight') this.go(1);
    });
    this.sizer = new ResizeObserver(() => {
      this.measure();
      this.place();
    });
    this.sizer.observe(hero);
    this.measure();
    this.place();
    this.run();
  }

  destroy() {
    this.stop.abort();
    this.sizer.disconnect();
    cancelAnimationFrame(this.frame);
  }

  /* the shirt it has stopped at, or is heading for */
  resting() {
    return mod(Math.round(this.goal), this.count);
  }

  measure() {
    this.width = this.stage.clientWidth;
    this.small = innerWidth <= 860;
    this.tee = this.small ? Math.min(this.width * 0.74, 400) : Math.min(this.width * 0.4, (this.hero.clientHeight - 78) / 1.2);
    this.centre = this.small ? this.width / 2 : this.width * 0.6;
    this.hero.style.setProperty('--tw', `${this.tee}px`);
  }

  /* how far hanger i is from the front, going round the rail the short way */
  away(i) {
    const all = this.hangs.length;
    return mod(i - this.pos + all / 2, all) - all / 2;
  }

  front() {
    let best = 0;
    this.hangs.forEach((_, i) => {
      if (Math.abs(this.away(i)) < Math.abs(this.away(best))) best = i;
    });
    return best;
  }

  place() {
    const first = this.tee * (this.small ? 0.6 : 0.72), rest = this.tee * 0.2;
    this.hangs.forEach((h, i) => {
      const d = this.away(i), far = Math.abs(d), side = Math.sign(d), k = Math.min(far, 1), ease = k * k * (3 - 2 * k);
      const x = this.centre + side * (ease * first + Math.max(far - 1, 0) * rest);
      const s = h.el.style;
      s.transform = `translate3d(${x}px,0,0) rotateY(${-side * ease * 66 + h.turn}deg) rotateZ(${h.angle}deg)`;
      s.zIndex = 100 - Math.round(far * 10);
      s.visibility = x < -this.tee || x > this.width + this.tee ? 'hidden' : '';
      s.filter = ease > 0.5 ? 'brightness(.82)' : '';
    });
    const now = mod(Math.round(this.pos), this.count);
    if (now !== this.now) {
      this.now = now;
      this.onFront(now);
    }
  }

  setTurn(i, degrees) {
    this.hangs[i].turn = degrees;
    this.place();
  }

  go(steps) {
    this.goal = Math.round(this.goal) + steps;
    this.run();
  }

  run() {
    if (this.calm) {
      this.pos = this.goal;
      this.place();
    } else if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  tick = (time) => {
    const dt = Math.min((time - this.last) / 1000 || 0.016, 0.033), was = this.pos;
    this.last = time;
    if (!this.held) {
      this.vel += ((this.goal - this.pos) * 90 - this.vel * 17) * dt;
      this.pos += this.vel * dt;
    }
    // a hanger leans against the way the rail is moving, then settles like a pendulum
    const push = Math.max(-9, Math.min(9, (this.pos - was) / dt));
    let busy = this.held || Math.abs(this.goal - this.pos) > 0.001 || Math.abs(this.vel) > 0.01;
    this.hangs.forEach((h, i) => {
      h.speed += (-h.angle * 95 - h.speed * (4.2 + (i % 3) * 0.5) + push * 60) * dt;
      h.angle += h.speed * dt;
      if (Math.abs(h.angle) > 0.03 || Math.abs(h.speed) > 0.2) busy = true;
    });
    if (!busy) {
      this.pos = this.goal;
      for (const h of this.hangs) h.angle = h.speed = 0;
    }
    this.place();
    this.frame = busy ? requestAnimationFrame(this.tick) : 0;
  };

  grab = (e) => {
    if (e.button) return;
    this.held = true;
    this.moved = this.flick = 0;
    this.fromX = this.lastX = e.clientX;
    this.fromPos = this.pos;
    this.lastAt = e.timeStamp;
    this.stage.setPointerCapture(e.pointerId);
    this.stage.classList.add('drag');
  };

  drag = (e) => {
    if (!this.held) return;
    const dx = e.clientX - this.fromX;
    this.moved = Math.max(this.moved, Math.abs(dx));
    this.flick = (e.clientX - this.lastX) / Math.max(e.timeStamp - this.lastAt, 1);
    this.lastX = e.clientX;
    this.lastAt = e.timeStamp;
    if (this.moved <= 4) return;
    this.pos = this.fromPos - dx / (this.tee * 0.62);
    if (this.calm) this.place();
    else this.run();
  };

  drop = (e) => {
    if (!this.held) return;
    this.held = false;
    this.vel = 0;
    this.stage.classList.remove('drag');
    if (this.moved < 6 && e.type === 'pointerup') {
      const x = e.clientX - this.stage.getBoundingClientRect().left - this.centre, far = Math.abs(x);
      if (far < this.tee * 0.42) return this.onTap(this.now);
      this.goal = Math.round(this.pos) + Math.sign(x) * (1 + Math.max(0, Math.round((far - this.tee * 0.72) / (this.tee * 0.2))));
    } else this.goal = Math.round(this.pos - this.flick * 1.1);
    this.run();
  };

  wheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (Date.now() - this.wheelAt > 220 && Math.abs(e.deltaX) > 6) {
      this.wheelAt = Date.now();
      this.go(Math.sign(e.deltaX));
    }
  };
}
