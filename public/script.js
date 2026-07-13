// ================= STATE =================
const state = {
  currentToken: 105,
  remaining: 15,
  wait: 12,
  visitors: 1250,
  queues: 12,
  aiLen: 42,
};

// ================= NAV / THEME =================
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.innerHTML = document.body.classList.contains('dark')
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
});
menuToggle?.addEventListener('click', () => nav.classList.toggle('open'));

document.querySelectorAll('nav a, .sidebar a').forEach(a => {
  a.addEventListener('click', () => {
    document.querySelectorAll('nav a').forEach(x => x.classList.remove('active'));
    if (a.parentElement.tagName === 'NAV') a.classList.add('active');
    nav.classList.remove('open');
  });
});

// ================= TOAST =================
function toast(msg, icon = 'fa-circle-info') {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.querySelector('i').className = 'fa-solid ' + icon;
  t.classList.add('show');
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => t.classList.remove('show'), 3200);
}

// ================= QUEUE =================
function fmtToken(n) { return 'A-' + String(n).padStart(3, '0'); }

function renderQueue() {
  document.getElementById('nowServing').textContent = fmtToken(state.currentToken);
  document.getElementById('nextToken').textContent = fmtToken(state.currentToken + 1);
  document.getElementById('remaining').textContent = state.remaining;
  document.getElementById('estWait').textContent = state.wait;
  document.getElementById('statToken').textContent = fmtToken(state.currentToken);
  document.getElementById('statWait').textContent = state.wait;
  document.getElementById('heroNow').textContent = fmtToken(state.currentToken);
  document.getElementById('barRemaining').style.width = Math.min(100, state.remaining * 4) + '%';
  document.getElementById('barWait').style.width = Math.min(100, state.wait * 5) + '%';
}

function advanceQueue() {
  state.currentToken++;
  state.remaining = Math.max(0, state.remaining - 1);
  state.wait = Math.max(1, state.wait - 1);
  renderQueue();
  toast('Now serving ' + fmtToken(state.currentToken), 'fa-forward');
}
function increaseQueue() {
  state.remaining++;
  state.wait += 1;
  renderQueue();
  toast('Queue increased', 'fa-plus');
}
function decreaseQueue() {
  state.remaining = Math.max(0, state.remaining - 1);
  state.wait = Math.max(1, state.wait - 1);
  renderQueue();
  toast('Queue decreased', 'fa-minus');
}
function updateStatus() {
  renderQueue();
  toast('Queue status updated', 'fa-rotate');
}
window.advanceQueue = advanceQueue;
window.increaseQueue = increaseQueue;
window.decreaseQueue = decreaseQueue;
window.updateStatus = updateStatus;

// ================= TOKEN BOOKING =================
document.getElementById('tokenForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('fName').value.trim();
  state.remaining++;
  const pos = state.remaining;
  const wait = pos * 2 + 4;
  const token = fmtToken(state.currentToken + pos);
  document.getElementById('rToken').textContent = token;
  document.getElementById('rPos').textContent = pos;
  document.getElementById('rWait').textContent = wait + ' min';
  document.getElementById('tokenResult').classList.remove('hidden');
  renderQueue();
  toast('Token ' + token + ' generated for ' + name, 'fa-ticket');
});

// ================= AI PREDICTION =================
function runAI() {
  const levels = [
    { level: 'Low', tag: 'tag-ok', pred: 'Queue is calm. No action needed.', conf: 88 },
    { level: 'Medium', tag: 'tag-warn', pred: 'Peak crowd expected in 30 minutes.', conf: 95 },
    { level: 'High', tag: 'tag-bad', pred: 'Overcrowding detected. Open extra counters now.', conf: 97 },
  ];
  const pick = levels[Math.floor(Math.random() * levels.length)];
  state.aiLen = 30 + Math.floor(Math.random() * 40);
  document.getElementById('aiLen').textContent = state.aiLen;
  const crowd = document.getElementById('aiCrowd');
  crowd.textContent = pick.level;
  crowd.className = 'tag ' + pick.tag;
  document.getElementById('aiPred').textContent = pick.pred;
  document.getElementById('cbar').style.width = pick.conf + '%';
  document.getElementById('cVal').textContent = pick.conf + '%';
  document.getElementById('aiOutput').classList.remove('hidden');
  toast('AI prediction complete · ' + pick.level + ' crowd', 'fa-brain');
}
window.runAI = runAI;

// ================= CHARTS =================
const grid = { color: 'rgba(120,140,180,.15)' };
const tick = { color: '#7a8aad', font: { family: 'Inter' } };
const commonOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#7a8aad', font: { family: 'Inter' } } } },
  scales: {
    x: { grid, ticks: tick },
    y: { grid, ticks: tick, beginAtZero: true },
  },
};

function grad(ctx, c1, c2) {
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  return g;
}

window.addEventListener('load', () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const cv = document.getElementById('chartVisitors').getContext('2d');
  new Chart(cv, {
    type: 'line',
    data: { labels: days, datasets: [{
      label: 'Visitors', data: [820, 940, 1100, 1250, 1400, 980, 720],
      borderColor: '#1e63ff', backgroundColor: grad(cv, 'rgba(30,99,255,.35)', 'rgba(30,99,255,0)'),
      fill: true, tension: .4, borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#1e63ff'
    }]},
    options: commonOpts,
  });

  new Chart(document.getElementById('chartWait'), {
    type: 'bar',
    data: { labels: days, datasets: [{
      label: 'Avg Wait (min)', data: [14, 16, 20, 18, 24, 12, 9],
      backgroundColor: '#0ea5ff', borderRadius: 8
    }]},
    options: commonOpts,
  });

  const cl = document.getElementById('chartLength').getContext('2d');
  new Chart(cl, {
    type: 'line',
    data: { labels: ['9am','10am','11am','12pm','1pm','2pm','3pm','4pm'],
      datasets: [{ label: 'Queue Length', data: [12,22,35,48,42,38,50,30],
      borderColor: '#7c3aed', backgroundColor: grad(cl,'rgba(124,58,237,.35)','rgba(124,58,237,0)'),
      fill: true, tension: .4, borderWidth: 2.5 }] },
    options: commonOpts,
  });

  new Chart(document.getElementById('chartPeak'), {
    type: 'doughnut',
    data: { labels: ['Morning','Afternoon','Evening','Night'],
      datasets: [{ data: [35, 40, 20, 5],
      backgroundColor: ['#1e63ff','#0ea5ff','#7c3aed','#f59e0b'], borderWidth: 0 }] },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#7a8aad' } } } },
  });

  new Chart(document.getElementById('chartCounter'), {
    type: 'bar',
    data: { labels: ['Counter 1','Counter 2','Counter 3','Counter 4','Counter 5'],
      datasets: [
        { label: 'Served', data: [120, 145, 98, 160, 130], backgroundColor: '#12b76a', borderRadius: 8 },
        { label: 'Pending', data: [15, 8, 22, 5, 12], backgroundColor: '#f59e0b', borderRadius: 8 },
      ] },
    options: commonOpts,
  });
});

// ================= LIVE SIM =================
setInterval(() => {
  if (Math.random() > .6) {
    state.wait = Math.max(3, Math.min(30, state.wait + (Math.random() > .5 ? 1 : -1)));
    renderQueue();
  }
}, 5000);

renderQueue();
