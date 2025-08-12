// Basic data loading and UI wiring
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

async function loadJSON(path){ const r = await fetch(path); return r.json(); }

let TEAMS = [], MATCHES = [], VIDEOS = [], PROMOS = [], SHOP = [], GAMES = [];

async function boot(){
  [TEAMS, MATCHES, VIDEOS, PROMOS, SHOP, GAMES] = await Promise.all([
    loadJSON('data/teams.json'),
    loadJSON('data/matches.json'),
    loadJSON('data/videos.json'),
    loadJSON('data/promos.json'),
    loadJSON('data/shop.json'),
    loadJSON('data/games.json'),
  ]);
  renderHome();
  renderMatches();
  renderCalendar(new Date());
  wireTabs();
}
boot();

function renderHome(){
  // promos
  const car = $('#promo-carousel');
  car.innerHTML = '';
  for(const p of PROMOS){
    const div = document.createElement('div');
    div.className = 'slide';
    div.innerHTML = `<img src="${p.img}" alt="${p.title}"><span class="badge">${p.badge||''}</span>`;
    car.appendChild(div);
  }

  // featured matches (next 3)
  const fm = $('#featured-matches');
  fm.innerHTML = '';
  const byDate = [...MATCHES].sort((a,b)=>new Date(a.dateUTC)-new Date(b.dateUTC));
  const upcoming = byDate.filter(m => m.status === 'upcoming').slice(0,3);
  for(const m of upcoming){
    fm.appendChild(matchCard(m));
  }

  // latest videos
  const lv = $('#latest-videos');
  lv.innerHTML = '';
  for(const v of VIDEOS.slice(0,3)){
    const card = document.createElement('a');
    card.className = 'card';
    card.href = v.url; card.target = '_blank';
    card.innerHTML = `<div style="position:relative"><img src="${v.cover}" alt="${v.title}"><span class="timechip">${v.length}</span></div>
      <div class="body"><div class="title">${v.title}</div><div class="muted">${new Date(v.date).toLocaleDateString()}</div></div>`;
    lv.appendChild(card);
  }

  // shop
  const sh = $('#shop-highlights');
  sh.innerHTML='';
  for(const s of SHOP.slice(0,3)){
    const card = document.createElement('a');
    card.className='card'; card.href=s.url; card.target='_blank';
    card.innerHTML = `<img src="${s.img}" alt="${s.title}"><div class="body"><div class="title">${s.title}</div></div>`;
    sh.appendChild(card);
  }
}

function matchCard(m){
  const A = TEAMS.find(t=>t.id===m.teamA)||{name:m.teamA,logo:''};
  const B = TEAMS.find(t=>t.id===m.teamB)||{name:m.teamB,logo:''};
  const div = document.createElement('div');
  div.className = 'match-card';
  const date = new Date(m.dateUTC);
  div.innerHTML = `<div class="league">${m.game}</div>
    <div class="match-teams">
      <img src="${A.logo}" alt="${A.name}" width="40" height="40" style="border-radius:10px;border:1px solid #444">
      <div>${A.name}</div>
      <div class="badge">Bo${m.bo}</div>
      <div style="opacity:.7">vs</div>
      <div>${B.name}</div>
      <img src="${B.logo}" alt="${B.name}" width="40" height="40" style="border-radius:10px;border:1px solid #444">
    </div>
    <div class="match-right">
      <div style="font-weight:800">${date.toLocaleDateString()} — ${date.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
      <div class="muted">${m.league || ''}</div>
      ${m.status==='done'?`<div class="title">${m.scoreA} - ${m.scoreB}</div>`:''}
    </div>`;
  return div;
}

function renderMatches(){
  // pills
  const pills = $('#games-pills');
  pills.innerHTML='';
  for(const g of GAMES){
    const b = document.createElement('button');
    b.className='pill' + (g.id==='RL'?' active':'');
    b.textContent = g.name;
    b.dataset.game = g.id;
    b.onclick = () => {
      $$('.pill').forEach(p=>p.classList.remove('active'));
      b.classList.add('active');
      filterMatches();
    };
    pills.appendChild(b);
  }
  filterMatches();

  // tabs
  $$('.tab').forEach(t=> t.onclick = () => {
    $$('.tab').forEach(x=>x.classList.remove('active'));
    t.classList.add('active');
    filterMatches();
  });
}

function filterMatches(){
  const status = $('.tab.active').dataset.filter;
  const activeGame = $('.pill.active')?.dataset.game || 'RL';
  const list = $('#matches-list');
  list.innerHTML='';
  const filtered = MATCHES.filter(m => (status==='all' || m.status===status) && m.game===activeGame);
  for(const m of filtered){
    list.appendChild(matchCard(m));
  }
  $('.empty').style.display = filtered.length? 'none':'block';
}

function renderCalendar(date){
  const grid = $('#calendar-grid');
  grid.innerHTML='';
  const y=date.getFullYear(), m=date.getMonth();
  const first = new Date(y,m,1);
  const startDay = first.getDay() || 7; // Monday=1..Sunday=7
  const daysInMonth = new Date(y,m+1,0).getDate();
  for(let i=1;i<startDay;i++){ grid.appendChild(dayCell(null)); }
  for(let d=1; d<=daysInMonth; d++){ grid.appendChild(dayCell(new Date(y,m,d))); }
  $('#todayBtn').onclick = () => {
    document.querySelectorAll('.day').forEach(el=>el.classList.remove('today'));
    const today = new Date();
    if(today.getMonth()===m && today.getFullYear()===y){
      const idx = (startDay-1) + today.getDate()-1;
      grid.children[idx].classList.add('today');
    }
  };
}

function dayCell(date){
  const div = document.createElement('div');
  div.className='day';
  if(!date){ div.style.visibility='hidden'; return div; }
  div.innerHTML = `<div style="position:absolute;left:8px;top:6px;font-weight:800;opacity:.8">${date.getDate()}</div>`;
  // add a slot if a match exists that day
  const iso = date.toISOString().slice(0,10);
  const has = MATCHES.find(m => m.dateUTC.startsWith(iso));
  if(has){ const s = document.createElement('div'); s.className='slot'; s.textContent='Match'; div.appendChild(s); }
  return div;
}

function wireTabs(){
  $$('.tab-btn').forEach(btn => {
    btn.onclick = () => {
      $$('.tab-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.target;
      $$('.screen').forEach(s=>s.classList.remove('active'));
      document.getElementById(target).classList.add('active');
      if(target==='matches'){ filterMatches(); }
    };
  });
}
