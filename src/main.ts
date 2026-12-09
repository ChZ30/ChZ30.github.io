import './style.css';
import { profile, projects, skills } from './data';
import type { Project } from './data';

// A tiny helper to build elements. It uses textContent, so text from data.ts can never
// be run as HTML.
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Each card gets its own colour, worked out from the title, so the covers look different.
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

function renderProject(p: Project): HTMLElement {
  const card = el('article', p.featured ? 'card card-featured reveal' : 'card reveal');

  const body = el('div', 'card-body');
  body.append(el('p', 'eyebrow', p.kind), el('h3', undefined, p.title), el('p', 'summary', p.summary));

  const list = el('ul', 'highlights');
  for (const h of p.highlights) list.append(el('li', undefined, h));
  body.append(list);

  const tags = el('ul', 'tags');
  for (const t of p.tags) tags.append(el('li', undefined, t));
  body.append(tags);

  if (p.links.length > 0) {
    const actions = el('div', 'actions');
    p.links.forEach((l, i) => actions.append(link(l.label, l.href, i === 0)));
    body.append(actions);
  }
  if (p.note) body.append(el('p', 'note', p.note));

  if (p.shots && p.shots.length > 0) {
    const shots = el('div', 'shots');
    for (const s of p.shots) {
      const img = el('img');
      img.src = s.src;
      img.alt = s.alt;
      img.width = s.width;
      img.height = s.height;
      img.loading = 'lazy';
      shots.append(img);
    }
    card.append(shots, body);
  } else {
    // No screenshot yet: show a coloured cover with the first letter instead.
    const cover = el('div', 'cover', p.title.charAt(0));
    cover.style.setProperty('--h', String(hueFor(p.title)));
    cover.setAttribute('aria-hidden', 'true');
    card.append(cover, body);
  }
  return card;
}

function renderSkills(): void {
  const root = document.getElementById('skills-list');
  if (!root) return;
  for (const group of skills) {
    const block = el('div', 'skill-group reveal');
    block.append(el('h3', undefined, group.name));
    const items = el('ul', 'tags');
    for (const item of group.items) items.append(el('li', undefined, item));
    block.append(items);
    root.append(block);
  }
}

function setupReveal(): void {
  const targets = document.querySelectorAll('.reveal');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !('IntersectionObserver' in window)) {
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

function setupContact(): void {
  const emailLink = document.getElementById('email-link') as HTMLAnchorElement | null;
  const copyBtn = document.getElementById('copy-email') as HTMLButtonElement | null;
  const githubLink = document.getElementById('github-link') as HTMLAnchorElement | null;
  const resumeLink = document.getElementById('resume-link') as HTMLAnchorElement | null;
  if (emailLink) {
    emailLink.href = `mailto:${profile.email}`;
    emailLink.textContent = profile.email;
  }
  if (githubLink) githubLink.href = profile.github;
  if (resumeLink) {
    resumeLink.href = profile.resume;
    // Hide the button until the PDF has actually been added to the public folder.
    fetch(profile.resume, { method: 'HEAD' })
      .then((r) => {
        if (!r.ok) resumeLink.hidden = true;
      })
      .catch(() => {
        resumeLink.hidden = true;
      });
  }

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      copyBtn.textContent = 'Copied!';
    } catch {
      copyBtn.textContent = 'Press Ctrl+C to copy';
    }
    window.setTimeout(() => (copyBtn.textContent = 'Copy email'), 2000);
  });
}

const projectRoot = document.getElementById('projects-list');
if (projectRoot) for (const p of projects) projectRoot.append(renderProject(p));
renderSkills();
setupContact();
setupReveal();

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
