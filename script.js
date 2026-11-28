/* Interactions for Nikhil's portfolio. The site also works without JavaScript. */
'use strict';
const root = document.documentElement;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// THEME: The user's choice is saved in this browser when storage is available.
const themeButton = $('#theme-toggle');
function applyTheme(theme) {
  root.dataset.theme = theme;
  const next = theme === 'dark' ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${next} theme`);
  themeButton.querySelector('span').innerHTML = theme === 'dark' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 15.5A8 8 0 0 1 8.5 5 8 8 0 1 0 19 15.5Z"/></svg>';
  try { localStorage.setItem('nikhil-portfolio-vintage-theme', theme); } catch (_) {}
}
try { applyTheme(localStorage.getItem('nikhil-portfolio-vintage-theme') === 'dark' ? 'dark' : 'light'); } catch (_) { applyTheme('dark'); }
themeButton.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

// MOBILE MENU: touch, keyboard and Escape friendly.
const menuButton = $('#menu-toggle'), nav = $('#navigation');
function closeMenu() { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Open navigation'); }
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  nav.classList.toggle('open', open); menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); } });
window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });

// PROJECT FILTERS: hide only project cards, never remove their content.
$$('.filter').forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  $$('.filter').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
  $$('.project').forEach(card => { card.hidden = category !== 'all' && card.dataset.category !== category; if (!card.hidden) card.classList.add('visible'); });
}));

// REVEALS: enhancement only; without JavaScript all content remains visible.
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  root.classList.add('js');
  const revealObserver = new IntersectionObserver((entries, observer) => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), {threshold: .08, rootMargin: '0px 0px -25px 0px'});
  $$('.reveal').forEach(item => revealObserver.observe(item));
}

// NAVIGATION STATE AND READING PROGRESS.
const sections = $$('main section[id]');
const progressBar = $('.page-progress span');
function updateProgress() { const length = document.documentElement.scrollHeight - window.innerHeight; progressBar.style.width = `${length > 0 ? (window.scrollY / length) * 100 : 0}%`; }
window.addEventListener('scroll', updateProgress, {passive:true}); updateProgress();
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { $$('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`)); } }), {rootMargin:'-25% 0px -65% 0px'});
  sections.forEach(section => navObserver.observe(section));
}

// EDITOR TILT: standard system cursor stays visible; no custom cursor ring.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion.matches) {
  $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => { if (root.dataset.motion === 'off') return; const r = card.getBoundingClientRect(); const x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5; card.style.transform = `rotateX(${-y*4}deg) rotateY(${x*5}deg)`; });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

// COPY EMAIL: mailto links still work when clipboard permissions are unavailable.
let toastTimer;
function showToast(text) { const toast = $('#toast'); toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }
$('#copy-email').addEventListener('click', async e => {
  const email = e.currentTarget.dataset.email;
  try { if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(email); showToast('Email copied to clipboard.'); }
  catch (_) { showToast(`Email: ${email}`); }
});
$('#year').textContent = new Date().getFullYear();

// MOTION SETTINGS + TYPEWRITER: honor the visitor's reduced-motion preference.
const motionButton = $('#motion-toggle'), statusWord = $('#typed-status');
const phrases = ['building the web', 'designing with purpose', 'learning every day'];
let phraseIndex = 0, charIndex = phrases[0].length, deleting = true, typingTimer;
function animateStatus() {
  clearTimeout(typingTimer);
  if (root.dataset.motion === 'off' || reduceMotion.matches) { statusWord.textContent = phrases[0]; return; }
  const phrase = phrases[phraseIndex];
  charIndex += deleting ? -1 : 1;
  statusWord.textContent = phrase.slice(0, Math.max(0, charIndex));
  let delay = deleting ? 45 : 80;
  if (charIndex <= 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; delay = 250; }
  else if (!deleting && charIndex >= phrases[phraseIndex].length) { deleting = true; delay = 1800; }
  typingTimer = setTimeout(animateStatus, delay);
}
function setMotion(on) {
  const allowed = on && !reduceMotion.matches;
  root.dataset.motion = allowed ? 'on' : 'off';
  motionButton.setAttribute('aria-pressed', String(allowed));
  motionButton.setAttribute('aria-label', allowed ? 'Pause animations' : 'Enable animations');
  motionButton.title = reduceMotion.matches ? 'Animations disabled by your device settings' : allowed ? 'Pause animations' : 'Enable animations';
  motionButton.disabled = reduceMotion.matches;
  $$('.tilt-card').forEach(card => { card.style.transform = ''; });
  try { localStorage.setItem('nikhil-portfolio-motion', allowed ? 'on' : 'off'); } catch (_) {}
  clearTimeout(typingTimer);
  if (allowed) { phraseIndex = 0; charIndex = phrases[0].length; deleting = true; typingTimer = setTimeout(animateStatus, 1600); }
  else statusWord.textContent = phrases[0];
}
let motionStored = 'on';
try { motionStored = localStorage.getItem('nikhil-portfolio-motion') || 'on'; } catch (_) {}
setMotion(motionStored !== 'off'); motionButton.hidden = false;
motionButton.addEventListener('click', () => setMotion(root.dataset.motion !== 'on'));
if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', () => setMotion(!reduceMotion.matches));

// MINI TERMINAL: a safe, pre-defined portfolio demo; never executes system commands.
const terminalForm = $('#terminal-form'), terminalInput = $('#terminal-input'), terminalOutput = $('#terminal-output');
const commands = {
  help: 'Available: help, about, skills, projects, contact, clear. Use the buttons or type a command.',
  about: 'Nikhil Bakaya — CSE diploma student and web developer based in Jammu, India.',
  skills: 'HTML5, CSS3, JavaScript, UI design, Canva, graphic design and video editing. Currently learning React.',
  projects: 'Amazon Clone · Netflix Clone · Sonic Edition · Technical Edition. Visit Selected work for project links.',
  contact: 'Email: rajmachawal0009@gmail.com · GitHub: github.com/Nikhil7897'
};
// TODO: When editing contact or skills in index.html, update the matching command response above too.
const history = []; let historyPosition = 0;
function runCommand(raw) {
  const command = raw.trim().toLowerCase();
  if (!command) return;
  history.push(command); historyPosition = history.length;
  if (command === 'clear') { terminalOutput.replaceChildren(); terminalInput.value=''; return; }
  const line = document.createElement('div'), prompt = document.createElement('span'), typed = document.createElement('span'), result = document.createElement('p');
  prompt.className = 'prompt-green'; prompt.textContent = 'visitor@nikhil:~$ '; typed.className = 'terminal-command'; typed.textContent = command;
  result.textContent = Object.prototype.hasOwnProperty.call(commands, command) ? commands[command] : `Unknown command: ${command}. Type help to see available commands.`;
  line.append(prompt, typed); terminalOutput.append(line, result);
  while (terminalOutput.children.length > 24) terminalOutput.firstElementChild.remove();
  terminalOutput.scrollTop = terminalOutput.scrollHeight; terminalInput.value = '';
}
terminalForm.addEventListener('submit', e => { e.preventDefault(); runCommand(terminalInput.value); });
$$('[data-cmd]').forEach(button => button.addEventListener('click', () => runCommand(button.dataset.cmd)));
terminalInput.addEventListener('keydown', e => { if (!history.length) return; if (e.key === 'ArrowUp') { e.preventDefault(); historyPosition = Math.max(0, historyPosition - 1); terminalInput.value = history[historyPosition]; } else if (e.key === 'ArrowDown') { e.preventDefault(); historyPosition = Math.min(history.length, historyPosition + 1); terminalInput.value = historyPosition === history.length ? '' : history[historyPosition]; } });

// SEARCHABLE QUICK NAVIGATION — Ctrl/Cmd+K and / for keyboard users.
const palette = $('#command-dialog'), searchInput = $('#command-search'), actionButtons = $$('#palette-list button');
const commandTrigger = $('#command-trigger'); commandTrigger.hidden = false;
function filterActions() { const q = searchInput.value.trim().toLowerCase(); actionButtons.forEach(b => { b.hidden = !b.textContent.toLowerCase().includes(q); }); $('#palette-empty').hidden = actionButtons.some(b => !b.hidden); }
function openPalette() { if (!palette.open) { closeMenu(); searchInput.value = ''; filterActions(); palette.showModal(); searchInput.focus(); } }
commandTrigger.addEventListener('click', openPalette);
searchInput.addEventListener('input', filterActions);
searchInput.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); actionButtons.find(b=>!b.hidden)?.focus(); } else if (e.key === 'Enter') { const first = actionButtons.find(b=>!b.hidden); if (first) { e.preventDefault(); first.click(); } } });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
  else if (e.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName) && !palette.open && !$('#case-dialog').open) { e.preventDefault(); openPalette(); }
});
actionButtons.forEach(button => button.addEventListener('click', () => {
  const action = button.dataset.action; palette.close();
  if (action === 'theme') themeButton.click();
  else if (action === 'motion') { if (motionButton.disabled) showToast('Motion is reduced in your device settings.'); else motionButton.click(); }
  else { const target = document.getElementById(action); target?.scrollIntoView({behavior:root.dataset.motion === 'off' ? 'auto':'smooth'}); }
}));

// PROJECT NOTES: populated from the visible card, so edits to a card stay in sync.
const caseDialog = $('#case-dialog');
$$('.project').forEach(card => {
  const button = document.createElement('button'); button.type='button'; button.className='case-toggle'; button.textContent='Details +';
  button.setAttribute('aria-label', `More details about ${card.querySelector('h3').textContent}`);
  card.querySelector('.project-info').append(button);
  button.addEventListener('click', () => {
    $('#case-title').textContent=card.querySelector('h3').textContent;
    $('#case-description').textContent=card.querySelector('.project-info p').textContent;
    $('#case-tags').replaceChildren(...[...card.querySelectorAll('.tags span')].map(tag => tag.cloneNode(true)));
    const link = card.querySelector('a.project-link'); const caseLink = $('#case-link');
    caseLink.hidden = !link; $('#case-unavailable').hidden=!!link;
    if (link) caseLink.href=link.href; else caseLink.removeAttribute('href');
    caseDialog.showModal();
  });
});
$$('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
[palette,caseDialog].forEach(dialog => dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }));

// ATLAS: a friendly, on-page guide to existing sections; it is not a chatbot.
const guide = $('#atlas-guide'), guidePanel = $('#guide-panel'), guideToggle = $('#guide-toggle');
const flyer = $('#flying-guide');
guide.hidden = false;
function setGuideOpen(open) {
  guidePanel.hidden = !open;
  guideToggle.setAttribute('aria-expanded', String(open));
  guideToggle.setAttribute('aria-label', open ? 'Close Atlas navigation guide' : 'Open Atlas navigation guide');
}
guideToggle.addEventListener('click', () => setGuideOpen(guidePanel.hidden));
$('#guide-close').addEventListener('click', () => { setGuideOpen(false); guideToggle.focus(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !guidePanel.hidden) { setGuideOpen(false); guideToggle.focus(); } });
function flyToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  setGuideOpen(false);
  if (!reduceMotion.matches && root.dataset.motion !== 'off' && flyer.animate) {
    const from = guideToggle.getBoundingClientRect();
    const x = from.left + from.width / 2, y = from.top + from.height / 2;
    const endX = Math.min(window.innerWidth - 65, Math.max(50, window.innerWidth * .5));
    const endY = Math.max(120, Math.min(window.innerHeight * .35, 260));
    flyer.style.left = `${x}px`; flyer.style.top = `${y}px`;
    flyer.animate([
      {transform:'translate(-50%, -50%) scale(.65) rotate(0deg)', opacity:0},
      {transform:`translate(${(endX-x)*.35-20}px, ${(endY-y)*.75-40}px) scale(1.2) rotate(130deg)`, opacity:1, offset:.5},
      {transform:`translate(${endX-x}px, ${endY-y}px) scale(.5) rotate(260deg)`, opacity:0}
    ], {duration:1000, easing:'ease-in-out'});
  }
  target.scrollIntoView({behavior:root.dataset.motion === 'off' || reduceMotion.matches ? 'auto' : 'smooth', block:'start'});
  // A temporary tabindex lets keyboard users continue at their destination.
  target.setAttribute('tabindex', '-1');
  target.focus({preventScroll:true});
  showToast(`Exploring ${target.id === 'lab' ? 'the terminal' : target.id}.`);
}
$$('[data-guide]').forEach(button => button.addEventListener('click', () => flyToSection(button.dataset.guide)));
// Fly for ordinary internal navigation links too, without touching external/project links.
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const id = link.getAttribute('href').slice(1);
  if (!['about','skills','lab','projects','learning','contact'].includes(id)) return;
  e.preventDefault(); closeMenu(); flyToSection(id);
  try { window.history.replaceState(null, '', `#${id}`); } catch (_) {}
});
