import './style.css';
import { particles, tilt, typing } from './effects';
import { education, profile, projects, skills } from './data';
import type { Project } from './data';

// Builds elements with textContent, so text from data.ts can never run as HTML.
function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
const byId = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

function hueFor(title: string): number {
  let sum = 0;
  for (const ch of title) sum = (sum * 31 + ch.charCodeAt(0)) % 360;
  return sum;
}

function link(label: string, href: string, primary: boolean): HTMLAnchorElement {
  const a = el('a', primary ? 'btn btn-primary' : 'btn', label);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

function list(className: string, items: string[]): HTMLUListElement {
  const ul = el('ul', className);
  for (const item of items) ul.append(el('li', undefined, item));
  return ul;
}

function shots(p: Project): HTMLElement | null {
  if (!p.shots || p.shots.length === 0) return null;
  const box = el('div', 'shots');
  for (const s of p.shots) {
    const img = el('img');
    img.src = s.src;
    img.alt = s.alt;
    img.width = s.width;
    img.height = s.height;
    img.loading = 'lazy';
    box.append(img);
  }
  return box;
}

// ---------- Projects and the details panel ----------

function openDetails(p: Project): void {
  const dialog = byId<HTMLDialogElement>('project-dialog');
  if (!dialog) return;
  const set = (id: string, text: string): void => {
    const node = byId(id);
    if (node) node.textContent = text;
  };
  set('pd-kind', p.kind);
  set('pd-title', p.title);
  set('pd-summary', p.summary);
  set('pd-role', p.role);
  const fill = (id: string, content: HTMLElement[]): void => byId(id)?.replaceChildren(...content);
  fill('pd-highlights', Array.from(list('', p.highlights).children) as HTMLElement[]);
  fill('pd-tags', Array.from(list('', p.tags).children) as HTMLElement[]);
  const pictures = shots(p);
  fill('pd-shots', pictures ? Array.from(pictures.children) as HTMLElement[] : []);
  fill('pd-links', p.links.map((l, i) => link(l.label, l.href, i === 0)));
  if (typeof dialog.showModal === 'function') dialog.showModal();
}

function renderProject(p: Project, index: number): HTMLElement {
  const card = el('article', p.featured ? 'card card-featured reveal' : 'card reveal');
  card.dataset.tilt = '';
  const body = el('div', 'card-body');
  body.append(el('p', 'eyebrow', `Project ${String(index + 1).padStart(2, '0')} · ${p.kind}`), el('h3', undefined, p.title), el('p', 'summary', p.summary), list('tags', p.tags));

  const actions = el('div', 'actions');
  const details = el('button', 'btn', 'View details');
  details.type = 'button';
  details.addEventListener('click', () => openDetails(p));
  actions.append(details);
  if (p.links[0]) actions.append(link(p.links[0].label, p.links[0].href, true));
  body.append(actions);
  if (p.note) body.append(el('p', 'note', p.note));

  const pictures = shots(p);
  if (pictures) {
    card.append(pictures, body);
  } else {
    const cover = el('div', 'cover', p.title.charAt(0));
    cover.style.setProperty('--h', String(hueFor(p.title)));
    cover.setAttribute('aria-hidden', 'true');
    card.append(cover, body);
  }
  return card;
}

// ---------- Skills (tabs), education, profile ----------

function renderSkills(tab: 'software' | 'systems'): void {
  const root = byId('skills-list');
  if (!root) return;
  root.replaceChildren();
  for (const group of skills.filter((g) => g.tab === tab)) {
    const block = el('div', 'skill-group');
    block.append(el('h3', undefined, group.name), list('tags', group.items));
    root.append(block);
  }
}

function setupSkillTabs(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('.tab');
  tabs.forEach((btn) =>
    btn.addEventListener('click', () => {
      tabs.forEach((t) => {
        const on = t === btn;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
      });
      renderSkills(btn.dataset.tab === 'systems' ? 'systems' : 'software');
    }),
  );
  renderSkills('software');
}

function renderEducation(): void {
  const root = byId('timeline');
  for (const e of education) {
    const li = el('li', 'reveal');
    li.append(el('p', 'eyebrow', e.when), el('h3', undefined, e.title), el('p', 'place', e.place), el('p', 'note', e.note));
    root?.append(li);
  }
}

function renderProfile(): void {
  const glance = byId('glance');
  for (const [label, value] of profile.glance) {
    const li = el('li');
    li.append(el('span', 'label', label), el('span', undefined, value));
    glance?.append(li);
  }
}

// ---------- Page behaviour ----------

function setupNav(): void {
  const nav = byId('nav');
  const toggle = byId<HTMLButtonElement>('menu-toggle');
  toggle?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open') ?? false;
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
    }),
  );
  // On a phone the menu also closes with Escape or a tap anywhere outside the header.
  const closeMenu = (): void => {
    nav?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav?.classList.contains('open')) {
      closeMenu();
      toggle?.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (nav?.classList.contains('open') && !(e.target as HTMLElement).closest('.site-header')) closeMenu();
  });
  if (!('IntersectionObserver' in window)) return;
  const links = Array.from(nav?.querySelectorAll('a') ?? []);
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of links) {
          if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  document.querySelectorAll('main section[id]').forEach((s) => seen.observe(s));
}

function setupTheme(): void {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem('theme');
    root.dataset.theme = saved === 'light' ? 'light' : 'dark';
  } catch {
    /* storage can be blocked; the device setting is used then */
  }
  byId('theme-toggle')?.addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    const next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* ignore */
    }
  });
}

function setupDialog(): void {
  const dialog = byId<HTMLDialogElement>('project-dialog');
  byId('pd-close')?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}

function setupContact(): void {
  const emailLink = byId<HTMLAnchorElement>('email-link');
  if (emailLink) {
    emailLink.href = `mailto:${profile.email}`;
    emailLink.textContent = profile.email;
  }
  const github = byId<HTMLAnchorElement>('github-link');
  if (github) github.href = profile.github;
  const resume = byId<HTMLAnchorElement>('resume-link');
  if (resume) {
    resume.href = profile.resume;
    // Hide the button until the PDF has been added to the public folder.
    fetch(profile.resume, { method: 'HEAD' })
      .then((r) => {
        if (!r.ok) resume.hidden = true;
      })
      .catch(() => {
        resume.hidden = true;
      });
  }
  const copy = byId<HTMLButtonElement>('copy-email');
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      copy.textContent = 'Copied!';
    } catch {
      copy.textContent = 'Press Ctrl+C to copy';
    }
    window.setTimeout(() => (copy.textContent = 'Copy email'), 2000);
  });
  // The form posts to Formspree, which emails the message to me. Until an address is set in data.ts
  // it opens Gmail's compose page instead, because a mailto: link does nothing without a mail app.
  const form = byId<HTMLFormElement>('contact-form');
  if (!form) return;
  const status = byId('form-status');
  const note = byId('form-note');
  const say = (text: string, kind: 'ok' | 'err' | ''): void => {
    if (!status) return;
    status.textContent = text;
    status.className = kind ? `note wide form-status ${kind}` : 'note wide form-status';
  };
  if (note) {
    note.textContent = profile.formEndpoint
      ? 'Your message is sent straight to my inbox. Nothing is stored on this site.'
      : `This opens Gmail in a new tab with your message filled in. You can also write to ${profile.email} from any email app.`;
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get('_gotcha')) return; // a hidden field that only bots fill in
    const name = String(data.get('name') ?? '');
    const email = String(data.get('email') ?? '');
    const message = String(data.get('message') ?? '');
    const subject = `Message from ${name} (portfolio)`;
    if (!profile.formEndpoint) {
      const text = encodeURIComponent(`${message}\n\n${name}\n${email}`);
      const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(subject)}&body=${text}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      say('Gmail opened in a new tab. Press send there to finish.', 'ok');
      return;
    }
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending...';
    }
    say('', '');
    try {
      const res = await fetch(profile.formEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, _subject: subject }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      say('Thank you! Your message was sent.', 'ok');
    } catch {
      say(`Sorry, that did not send. Please email me at ${profile.email}.`, 'err');
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'Send message';
      }
    }
  });
}

function setupReveal(): void {
  const targets = document.querySelectorAll('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  targets.forEach((t) => observer.observe(t));
}

const projectRoot = byId('projects-list');
projects.forEach((p, i) => projectRoot?.append(renderProject(p, i)));
renderProfile();
setupSkillTabs();
renderEducation();
setupNav();
setupTheme();
setupDialog();
setupContact();
setupReveal();
particles();
typing();
tilt();
const year = byId('year');
if (year) year.textContent = String(new Date().getFullYear());
