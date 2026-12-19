// The interactive parts: cursor-aware particles, the swinging ID card, typed headings and tilting cards.
const byId = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;
const calm = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

// ---------- Particles that drift, and get pushed away by the cursor ----------
export function particles(): void {
  const canvas = byId<HTMLCanvasElement>('particles');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  interface Dot { x: number; y: number; vx: number; vy: number; bx: number; by: number; r: number }
  let w = 0;
  let h = 0;
  let dots: Dot[] = [];
  const mouse = { x: -9999, y: -9999 };
  const readColor = (): string =>
    getComputedStyle(document.documentElement).getPropertyValue('--particle').trim().split(/\s+/).join(',') || '120,220,210';
  let rgb = readColor();
  new MutationObserver(() => (rgb = readColor())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.floor((w * h) / 15000));
    dots = Array.from({ length: count }, () => {
      const bx = (Math.random() - 0.5) * 0.3;
      const by = (Math.random() - 0.5) * 0.3;
      return { x: Math.random() * w, y: Math.random() * h, vx: bx, vy: by, bx, by, r: 1 + Math.random() * 1.6 };
    });
  };

  const draw = (): void => {
    ctx.clearRect(0, 0, w, h);
    for (const p of dots) {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 150 && d > 0) {
        p.vx += (dx / d) * 0.06; // pushed away from the cursor
        p.vy += (dy / d) * 0.06;
      }
      p.vx += (p.bx - p.vx) * 0.02; // then it slowly settles back
      p.vy += (p.by - p.vy) * 0.02;
      p.x = (p.x + p.vx + w) % w;
      p.y = (p.y + p.vy + h) % h;
      ctx.fillStyle = `rgba(${rgb},0.7)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (d < 170) {
        ctx.strokeStyle = `rgba(${rgb},${(1 - d / 170) * 0.55})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const d = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
        if (d < 110) {
          ctx.strokeStyle = `rgba(${rgb},${(1 - d / 110) * 0.22})`;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }
  };

  resize();
  window.addEventListener('resize', resize);
  if (calm()) {
    draw(); // a still picture only
    return;
  }
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });
  window.addEventListener('blur', () => {
    mouse.x = mouse.y = -9999;
  });
  const loop = (): void => {
    draw();
    requestAnimationFrame(loop);
  };
  loop();
}

// ---------- The ID card: a pendulum you can grab, and a card you can flip ----------
export function idCard(): void {
  const rig = byId('id-rig');
  const card = byId('id-card');
  const hang = byId('hero-id');
  if (!rig || !card || !hang) return;
  const flip = (): void => {
    const on = card.classList.toggle('flipped');
    card.setAttribute('aria-pressed', String(on));
  };
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip();
    }
  });
  if (calm()) {
    card.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('a')) flip();
    });
    return;
  }

  let angle = 0; // radians, 0 = hanging straight down
  let spin = 0;
  let dragging = false;
  let moved = 0;
  let lastTime = 0;
  let before = performance.now();

  card.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('a')) return; // let the link work
    dragging = true;
    moved = 0;
    spin = 0;
    lastTime = e.timeStamp;
    card.setPointerCapture(e.pointerId);
    card.classList.add('grabbing');
  });
  card.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    const box = hang.getBoundingClientRect();
    const next = clamp(Math.atan2(e.clientX - (box.left + box.width / 2), Math.max(e.clientY - box.top, 60)), -1.1, 1.1);
    const dt = Math.max((e.timeStamp - lastTime) / 1000, 0.008);
    spin = spin * 0.5 + ((next - angle) / dt) * 0.5;
    angle = next;
    lastTime = e.timeStamp;
  });
  const release = (): void => {
    if (!dragging) return;
    dragging = false;
    card.classList.remove('grabbing');
    spin = clamp(spin, -6, 6);
    if (moved < 6) flip(); // a click, not a drag
  };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);

  const tick = (now: number): void => {
    const dt = Math.min((now - before) / 1000, 0.032);
    before = now;
    if (!dragging) {
      const breeze = Math.sin(now / 1400) * 0.035; // a little sway even when left alone
      spin += (-14 * Math.sin(angle - breeze) - 1.2 * spin) * dt; // gravity pulls it back, friction slows it
      angle += spin * dt;
    }
    rig.style.transform = `rotate(${angle}rad)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- Headings that type themselves when they scroll into view ----------
export function typing(): void {
  if (calm() || !('IntersectionObserver' in window)) return;
  const parts = new Map<Element, { live: HTMLElement; text: string }>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const part = parts.get(entry.target);
        if (!entry.isIntersecting || !part) continue;
        observer.unobserve(entry.target);
        let i = 0;
        const step = (): void => {
          i += 1;
          part.live.textContent = part.text.slice(0, i);
          if (i < part.text.length) window.setTimeout(step, 32);
          else part.live.classList.remove('typing');
        };
        step();
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll<HTMLElement>('[data-type]').forEach((el) => {
    const text = el.textContent ?? '';
    el.setAttribute('aria-label', text);
    // An invisible copy keeps the layout the same; the visible copy is typed on top of it.
    const ghost = document.createElement('span');
    ghost.className = 'ghost';
    ghost.textContent = text;
    ghost.setAttribute('aria-hidden', 'true');
    const live = document.createElement('span');
    live.className = 'live typing';
    live.setAttribute('aria-hidden', 'true');
    el.classList.add('typed');
    el.replaceChildren(ghost, live);
    parts.set(el, { live, text });
    observer.observe(el);
  });
}

// ---------- Cards that lean towards the cursor ----------
export function tilt(): void {
  if (calm() || !window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((x - 0.5) * 10).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => {
      for (const name of ['--rx', '--ry']) card.style.removeProperty(name);
    });
  });
}
