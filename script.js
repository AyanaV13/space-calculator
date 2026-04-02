/* ════════════════════════════════════════════
   SPACE CALCULATOR — script.js
════════════════════════════════════════════ */

// ── Planet Data ──────────────────────────────
// radius: avg distance from Sun in AU
// period: orbital period in Earth years (for age calc)
const PLANETS = [
  { name: 'Mercury', symbol: '☿',  radius: 0.387,  period: 0.2409,  color: '#aaa8a0' },
  { name: 'Venus',   symbol: '♀',  radius: 0.723,  period: 0.6152,  color: '#e8c97e' },
  { name: 'Earth',   symbol: '🌍', radius: 1.000,  period: 1.0000,  color: '#4ca3dd' },
  { name: 'Mars',    symbol: '♂',  radius: 1.524,  period: 1.8809,  color: '#c1440e' },
  { name: 'Jupiter', symbol: '♃',  radius: 5.203,  period: 11.862,  color: '#c88b3a' },
  { name: 'Saturn',  symbol: '🪐', radius: 9.537,  period: 29.457,  color: '#e4d191' },
  { name: 'Uranus',  symbol: '⛢',  radius: 19.191, period: 84.011,  color: '#7de8e8' },
  { name: 'Neptune', symbol: '♆',  radius: 30.069, period: 164.796, color: '#5b7fde' },
  { name: 'Pluto',   symbol: '♇',  radius: 39.482, period: 248.09,  color: '#bfb8b0' },
];

// ── Hohmann Transfer Time ──────────────────────
// Transfer ellipse semi-major axis: a = (r1 + r2) / 2
// Orbital period of ellipse (Kepler): T = a^1.5  (in years, AU)
// Transfer = half the period → T/2
function hohmannYears(r1, r2) {
  const a = (r1 + r2) / 2;
  return 0.5 * Math.pow(a, 1.5);
}

function formatDuration(years) {
  if (years < (1 / 12)) {
    const days = Math.round(years * 365.25);
    return `≈ ${days} Earth day${days !== 1 ? 's' : ''}`;
  }
  if (years < 1) {
    const months = (years * 12).toFixed(1);
    const days   = Math.round(years * 365.25);
    return `≈ ${months} months  (${days} days)`;
  }
  const yrs  = Math.floor(years);
  const mos  = Math.round((years - yrs) * 12);
  const yStr = `${yrs} year${yrs !== 1 ? 's' : ''}`;
  const mStr = mos > 0 ? `, ${mos} month${mos !== 1 ? 's' : ''}` : '';
  return `≈ ${yStr}${mStr}`;
}

// ── Stars Canvas ───────────────────────────────
(function initStars() {
  const canvas = document.getElementById('stars-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, stars = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function mkStars(n) {
    stars = [];
    for (let i = 0; i < n; i++) {
      const r = Math.random() * 1.6 + 0.2;
      stars.push({
        x:    Math.random() * W,
        y:    Math.random() * H,
        r,
        base: Math.random(),
        speed: Math.random() * 0.6 + 0.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.012;
    stars.forEach(s => {
      const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 220, 255, ${alpha.toFixed(2)})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); mkStars(250); });
  resize();
  mkStars(250);
  draw();
})();

// ── Populate Travel Selects ────────────────────
const fromSel = document.getElementById('from-planet');
const toSel   = document.getElementById('to-planet');

PLANETS.forEach(p => {
  [fromSel, toSel].forEach(sel => {
    const opt = document.createElement('option');
    opt.value = p.name;
    opt.textContent = `${p.symbol}  ${p.name}`;
    sel.appendChild(opt);
  });
});

// ── Populate Age Planet Buttons ────────────────
const planetGrid = document.getElementById('planet-grid');

PLANETS.forEach(p => {
  const btn = document.createElement('button');
  btn.className     = 'planet-btn';
  btn.dataset.name  = p.name;
  btn.textContent   = `${p.symbol} ${p.name}`;
  btn.title         = `1 Earth year = ${(1 / p.period).toFixed(2)} ${p.name} years`;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.planet-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
  });
  planetGrid.appendChild(btn);
});

// ── Countdown Helper ───────────────────────────
function runCountdown(onFinish) {
  const overlay     = document.getElementById('overlay');
  const countNum    = document.getElementById('count-num');
  const blastWrap   = document.getElementById('blastoff-wrap');
  const rocketIcon  = document.getElementById('rocket-icon');

  // Reset state
  blastWrap.classList.remove('show');
  rocketIcon.classList.remove('launch');
  countNum.textContent = '3';

  overlay.classList.add('show');

  function popNum(val) {
    countNum.classList.remove('pop');
    // Force reflow to restart animation
    void countNum.offsetWidth;
    countNum.textContent = String(val);
    countNum.classList.add('pop');
  }

  popNum(3);
  let n = 2;

  const tick = setInterval(() => {
    if (n >= 0) {
      popNum(n);
      n--;
    } else {
      clearInterval(tick);
      // Brief pause at 0, then blast off
      setTimeout(() => {
        countNum.textContent = '';
        blastWrap.classList.add('show');
        setTimeout(() => rocketIcon.classList.add('launch'), 150);

        // Hide overlay → show result
        setTimeout(() => {
          overlay.classList.remove('show');
          blastWrap.classList.remove('show');
          rocketIcon.classList.remove('launch');
          onFinish();
        }, 1800);
      }, 500);
    }
  }, 900);
}

// ── Travel Calculator Submit ───────────────────
document.getElementById('travel-submit').addEventListener('click', () => {
  const fromName = fromSel.value;
  const toName   = toSel.value;

  if (!fromName || !toName) {
    flashError(fromName ? toSel : fromSel);
    return;
  }
  if (fromName === toName) {
    setTravelOutput(`<span class="result-line">You're already there, astronaut! 🚀</span>`, true);
    return;
  }

  const from = PLANETS.find(p => p.name === fromName);
  const to   = PLANETS.find(p => p.name === toName);
  const yrs  = hohmannYears(from.radius, to.radius);
  const dur  = formatDuration(yrs);

  runCountdown(() => {
    const html = `
      <span class="result-line">
        ${from.symbol} <strong>${from.name}</strong>
        &nbsp;→&nbsp;
        ${to.symbol} <strong>${to.name}</strong>
        <br>
        <span class="highlight">${dur}</span>
        &nbsp;<small style="color:#6880bb;font-size:0.72em;">(minimum-energy Hohmann transfer)</small>
      </span>`;
    setTravelOutput(html, true);
    document.getElementById('travel-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
});

function setTravelOutput(html, lit) {
  const box = document.getElementById('travel-output');
  box.innerHTML = html;
  box.classList.toggle('lit', lit);
}

function flashError(el) {
  el.style.transition = 'box-shadow 0.1s';
  el.style.boxShadow  = '0 0 16px rgba(255, 50, 80, 0.7)';
  setTimeout(() => { el.style.boxShadow = ''; }, 800);
}

// ── Numpad Logic ───────────────────────────────
let ageStr = '';

const ageDisplay = document.getElementById('age-display');

document.querySelectorAll('.key').forEach(key => {
  key.addEventListener('click', () => {
    const val = key.dataset.val;

    if (val === 'C') {
      ageStr = '';
    } else if (val === 'back') {
      ageStr = ageStr.slice(0, -1);
    } else {
      // Max 3 digits (age up to 999, realistic is ≤ 150 but let's not restrict hard)
      if (ageStr.length < 3) {
        ageStr += val;
        // Strip leading zeros
        ageStr = String(parseInt(ageStr, 10));
      }
    }

    ageDisplay.textContent = ageStr || '0';
  });
});

// ── Age Calculator Submit ──────────────────────
document.getElementById('age-submit').addEventListener('click', () => {
  const age    = parseInt(ageStr, 10);
  const selBtn = document.querySelector('.planet-btn.selected');

  if (!age || age <= 0 || age > 150) {
    const disp = document.getElementById('age-display');
    disp.style.transition  = 'box-shadow 0.1s';
    disp.style.boxShadow   = '0 0 18px rgba(255, 50, 80, 0.7)';
    setTimeout(() => { disp.style.boxShadow = ''; }, 800);
    return;
  }

  if (!selBtn) {
    document.querySelectorAll('.planet-btn').forEach(b => {
      b.style.boxShadow = '0 0 10px rgba(255, 50, 80, 0.55)';
      setTimeout(() => { b.style.boxShadow = ''; }, 800);
    });
    return;
  }

  const planet = PLANETS.find(p => p.name === selBtn.dataset.name);
  const planetAge = (age / planet.period).toFixed(2);

  const funFacts = {
    Mercury: 'Mercury zips around the Sun every 88 days — the fastest planet!',
    Venus:   'A day on Venus is longer than its year. Time is truly relative here.',
    Earth:   "You're already an Earthling — no conversion needed!",
    Mars:    'Mars takes 687 Earth days for one orbit — a longer birthday wait.',
    Jupiter: 'Jupiter is so massive it barely counts the years.',
    Saturn:  'Saturn\'s rings have been spinning for longer than life on Earth.',
    Uranus:  'Uranus rotates on its side — seasons last 21 Earth years each.',
    Neptune: 'Since its discovery in 1846, Neptune has completed only ~1 full orbit.',
    Pluto:   'Pluto has completed less than one orbit since it was discovered in 1930.',
  };

  const html = `
    <span class="result-line">
      At <span class="highlight">${age}</span> Earth years old,
      you would be <span class="highlight">${planetAge}</span> years old on
      ${planet.symbol} <strong>${planet.name}</strong>
      <br><small style="color:#6676aa;font-size:0.78em;">${funFacts[planet.name]}</small>
    </span>`;

  const box = document.getElementById('age-output');
  box.innerHTML = html;
  box.classList.add('lit');
  document.getElementById('age-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
