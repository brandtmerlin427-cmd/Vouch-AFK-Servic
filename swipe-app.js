const deck = document.querySelector('#deck');
const pages = Array.from(document.querySelectorAll('.swipe-page'));
const navButtons = Array.from(document.querySelectorAll('.swipe-nav button[data-slide]'));
const dotsHost = document.querySelector('#deckDots');
const toast = document.querySelector('#toast');
let toastTimer;
let activeIndex = 0;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function goToPage(id) {
  const index = pages.findIndex(page => page.dataset.page === id);
  if (index < 0) return;
  deck.scrollTo({left: index * deck.clientWidth, behavior: 'smooth'});
  setActive(index);
}
function setActive(index) {
  activeIndex = Math.max(0, Math.min(index, pages.length - 1));
  navButtons.forEach((button, i) => {
    const active = i === activeIndex;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  Array.from(dotsHost.children).forEach((dot, i) => dot.classList.toggle('active', i === activeIndex));
  document.querySelector('#prevSlide').disabled = activeIndex === 0;
  document.querySelector('#nextSlide').disabled = activeIndex === pages.length - 1;
  history.replaceState(null, '', `#${pages[activeIndex].dataset.page}`);
}
pages.forEach((page, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Bereich ${index + 1} öffnen`);
  dot.addEventListener('click', () => goToPage(page.dataset.page));
  dotsHost.append(dot);
});
navButtons.forEach(button => button.addEventListener('click', () => goToPage(button.dataset.slide)));
document.querySelectorAll('[data-go], [data-next]').forEach(button => button.addEventListener('click', () => goToPage(button.dataset.go || button.dataset.next)));
document.querySelector('#prevSlide').addEventListener('click', () => goToPage(pages[Math.max(0, activeIndex - 1)].dataset.page));
document.querySelector('#nextSlide').addEventListener('click', () => goToPage(pages[Math.min(pages.length - 1, activeIndex + 1)].dataset.page));
let scrollFrame = 0;
deck.addEventListener('scroll', () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(() => setActive(Math.round(deck.scrollLeft / deck.clientWidth)));
}, {passive: true});
window.addEventListener('keydown', event => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return;
  if (event.key === 'ArrowRight') goToPage(pages[Math.min(pages.length - 1, activeIndex + 1)].dataset.page);
  if (event.key === 'ArrowLeft') goToPage(pages[Math.max(0, activeIndex - 1)].dataset.page);
});

const accountKey = 'vouchafk-demo-accounts';
const selectedKey = 'vouchafk-demo-selected';
let accounts = JSON.parse(localStorage.getItem(accountKey) || '[]');
let selectedAccount = localStorage.getItem(selectedKey) || '';
const accountList = document.querySelector('#accountList');
const previewList = document.querySelector('#previewAccounts');
const countNode = document.querySelector('#profileCount');
function persistAccounts() {
  localStorage.setItem(accountKey, JSON.stringify(accounts));
  localStorage.setItem(selectedKey, selectedAccount);
  renderAccounts();
}
function makeProfileRow(name, detailed) {
  const row = document.createElement('div');
  row.className = `account${name === selectedAccount ? ' selected' : ''}`;
  row.setAttribute('role', 'button');
  row.setAttribute('tabindex', '0');
  const avatar = document.createElement('div');
  avatar.className = 'player-icon';
  avatar.textContent = name.slice(0, 1).toUpperCase();
  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = name;
  const subtitle = document.createElement('small');
  subtitle.textContent = `${name === selectedAccount ? 'Ausgewählt · ' : ''}Vorschau-Profil · nicht angemeldet`;
  info.append(title, subtitle);
  const tag = document.createElement('span');
  tag.className = 'tag';
  tag.textContent = 'JAVA';
  const select = () => { selectedAccount = name; persistAccounts(); };
  row.addEventListener('click', select);
  row.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') select(); });
  row.append(avatar, info);
  if (detailed) {
    const choose = document.createElement('button');
    choose.type = 'button';
    choose.className = 'select-profile';
    choose.textContent = name === selectedAccount ? 'AKTIV' : 'WÄHLEN';
    choose.addEventListener('click', event => { event.stopPropagation(); select(); });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-profile';
    remove.setAttribute('aria-label', `${name} aus der Vorschau entfernen`);
    remove.textContent = '×';
    remove.addEventListener('click', event => {
      event.stopPropagation();
      accounts = accounts.filter(account => account !== name);
      if (selectedAccount === name) selectedAccount = accounts[0] || '';
      persistAccounts();
    });
    row.append(choose, remove);
  } else row.append(tag);
  return row;
}
function renderAccounts() {
  accountList.replaceChildren();
  previewList.replaceChildren();
  if (!accounts.length) {
    selectedAccount = '';
    const empty = document.createElement('div');
    empty.className = 'account';
    empty.innerHTML = '<div class="player-icon">+</div><div><strong>Kein Account ausgewählt</strong><small>Füge in Accounts einen Vorschau-Namen hinzu.</small></div>';
    accountList.append(empty);
    const previewEmpty = document.createElement('div');
    previewEmpty.className = 'empty-account';
    previewEmpty.innerHTML = '<span class="empty-avatar">+</span><strong>Noch kein Profil</strong><small>Füge einen Anzeigenamen zum Testen hinzu.</small>';
    previewList.append(previewEmpty);
  } else {
    if (!accounts.includes(selectedAccount)) selectedAccount = accounts[0];
    accounts.forEach(name => {
      accountList.append(makeProfileRow(name, false));
      previewList.append(makeProfileRow(name, true));
    });
  }
  if (countNode) {
    countNode.replaceChildren();
    const num = document.createElement('span');
    num.textContent = String(accounts.length);
    const label = document.createElement('span');
    label.textContent = ' / mehrere';
    countNode.append(num, label);
  }
  const chatStatus = document.querySelector('#chatAccountStatus');
  if (chatStatus) chatStatus.textContent = selectedAccount || 'Keiner ausgewählt';
  localStorage.setItem(selectedKey, selectedAccount);
}
document.querySelector('#previewAccountForm').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#previewAccountName');
  const name = input.value.trim();
  if (!name) { input.focus(); return; }
  if (accounts.some(account => account.toLowerCase() === name.toLowerCase())) {
    showToast('Dieser Anzeigename ist schon in der Vorschau vorhanden.');
    return;
  }
  accounts.push(name);
  selectedAccount = name;
  input.value = '';
  persistAccounts();
  showToast(`${name} als Vorschau-Profil hinzugefügt.`);
});
renderAccounts();

document.querySelector('#connectBtn').addEventListener('click', () => showToast(selectedAccount ? 'Verbindung noch nicht möglich: Client-Backend fehlt.' : 'Wähle zuerst einen Account in der Vorschau aus.'));
document.querySelectorAll('.demo-action').forEach(button => button.addEventListener('click', () => showToast(button.dataset.message || 'Diese Funktion braucht noch den Backend-Service.')));
document.querySelectorAll('.toggle[role="switch"]').forEach(button => button.addEventListener('click', () => {
  const active = button.getAttribute('aria-checked') === 'true';
  button.setAttribute('aria-checked', String(!active));
  showToast('Vorschau-Einstellung geändert · noch nicht mit Minecraft verbunden.');
}));
document.querySelector('.icon-btn').addEventListener('click', () => document.querySelector('.screen').requestFullscreen?.());

const chatForm = document.querySelector('#chatForm');
const chatInput = document.querySelector('#chatInput');
const chatFeed = document.querySelector('#chatFeed');
chatForm.addEventListener('submit', event => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  if (/^\/afk(?:\s|$)/i.test(text)) {
    showToast('Dieser Befehl ist deaktiviert. Vouch bleibt außerhalb der /afk-Zone.');
    return;
  }
  chatFeed.querySelector('.chat-empty')?.remove();
  const message = document.createElement('article');
  message.className = 'chat-message';
  const meta = document.createElement('div');
  meta.className = 'chat-meta';
  const sender = document.createElement('strong');
  sender.textContent = 'Du · Vorschau';
  const time = document.createElement('time');
  time.textContent = new Intl.DateTimeFormat('de-DE', {hour:'2-digit',minute:'2-digit'}).format(new Date());
  const body = document.createElement('p');
  body.textContent = text;
  const state = document.createElement('small');
  state.className = 'not-sent';
  state.textContent = 'Nicht gesendet · Client offline';
  meta.append(sender, time);
  message.append(meta, body, state);
  chatFeed.append(message);
  chatFeed.scrollTop = chatFeed.scrollHeight;
  chatInput.value = '';
});
document.querySelectorAll('.command-chip').forEach(button => button.addEventListener('click', () => {
  chatInput.value = button.textContent.trim();
  chatInput.focus();
}));

const clipFrames = Array.from(document.querySelectorAll('.clip-scene'));
const clipPlay = document.querySelector('#clipPlay');
const clipReplay = document.querySelector('#clipReplay');
const clipProgress = document.querySelector('#clipProgress');
const clipTime = document.querySelector('#clipTime');
const clipCounter = document.querySelector('#clipCounter');
const clipCaption = document.querySelector('#clipCaption');
const clipTitles = ['Ein Dashboard. Einfach wischen.', 'Wähle deinen Account.', 'Befehle direkt eintippen.', 'Nur die Funktionen, die du nutzt.', 'Login braucht einen Client-Host.'];
let clipSeconds = 0;
let clipInterval = null;
function renderClip() {
  const sceneIndex = Math.min(clipFrames.length - 1, Math.floor(clipSeconds / 5));
  clipFrames.forEach((frame, index) => frame.classList.toggle('is-active', index === sceneIndex));
  clipCounter.textContent = `${String(sceneIndex + 1).padStart(2, '0')} / 05`;
  clipCaption.textContent = clipTitles[sceneIndex];
  clipProgress.style.width = `${Math.min(100, clipSeconds / 25 * 100)}%`;
  const shown = Math.min(25, Math.floor(clipSeconds));
  clipTime.textContent = `00:${String(shown).padStart(2, '0')} / 00:25`;
}
function stopClip() {
  clearInterval(clipInterval);
  clipInterval = null;
  clipPlay.textContent = clipSeconds >= 25 ? '↺' : '▶';
  clipPlay.setAttribute('aria-label', clipSeconds >= 25 ? 'Tutorial neu starten' : 'Tutorial abspielen');
}
clipPlay.addEventListener('click', () => {
  if (clipInterval) { stopClip(); return; }
  if (clipSeconds >= 25) clipSeconds = 0;
  clipPlay.textContent = 'Ⅱ';
  clipPlay.setAttribute('aria-label', 'Tutorial pausieren');
  renderClip();
  clipInterval = setInterval(() => {
    clipSeconds += 0.1;
    if (clipSeconds >= 25) { clipSeconds = 25; renderClip(); stopClip(); }
    else renderClip();
  }, 100);
});
clipReplay.addEventListener('click', () => {
  stopClip();
  clipSeconds = 0;
  renderClip();
});
renderClip();

const initialPage = window.location.hash.slice(1);
if (pages.some(page => page.dataset.page === initialPage)) {
  const targetIndex = pages.findIndex(page => page.dataset.page === initialPage);
  deck.scrollLeft = targetIndex * deck.clientWidth;
  setActive(targetIndex);
} else setActive(0);
