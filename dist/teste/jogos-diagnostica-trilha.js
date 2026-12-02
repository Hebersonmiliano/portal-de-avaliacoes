const data = window.DIAG_DATA;
const key = 'portal-teste-jogos-diagnostica-trilha-v1';
const avatars = [
  ['👩🏽‍💻', 'Lia, desenvolvedora'],
  ['👩🏿‍🎨', 'Maya, artista'],
  ['👩🏻‍🎤', 'Tainá, técnica de áudio'],
  ['🧑🏽‍🔧', 'Davi, testador'],
];
const $ = id => document.getElementById(id);
const safe = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let state;
try { state = JSON.parse(localStorage.getItem(key)); } catch {}
if (!state || !Array.isArray(state.completed) || state.completed.length !== data.missions.length) state = {completed:Array(data.missions.length).fill(false),active:0,avatar:0};
state.active = Math.max(0, Math.min(data.missions.length - 1, Number(state.active) || 0));
state.avatar = Math.max(0, Math.min(avatars.length - 1, Number(state.avatar) || 0));
const save = () => localStorage.setItem(key, JSON.stringify(state));

function draw(){
  const done = state.completed.filter(Boolean).length;
  $('heroProgress').textContent = `${done} de ${data.missions.length} missões`;
  $('heroXP').textContent = `${done * 100} XP`;
  $('badgeCount').textContent = `${done} insígnia${done === 1 ? '' : 's'}`;
  $('progressText').textContent = done === data.missions.length ? 'Todas as missões concluídas. Você está pronto para a arena.' : `Conclua a missão ${done + 1} para ganhar a próxima insígnia.`;
  $('progressBar').style.width = `${100 * done / data.missions.length}%`;
  $('avatarIcon').textContent = avatars[state.avatar][0];
  $('avatarName').textContent = avatars[state.avatar][1];
  document.querySelectorAll('.avatar-choice').forEach(button => button.classList.toggle('active', Number(button.dataset.avatar) === state.avatar));
  $('missionMap').innerHTML = data.missions.map((mission, index) => `<button class="mission-node ${index === state.active ? 'active' : ''} ${state.completed[index] ? 'done' : ''}" type="button" data-index="${index}" ${index > done ? 'disabled' : ''}><span>${mission.icon}</span><strong>Missão ${index + 1}: ${safe(mission.title)}</strong></button>`).join('');
  $('missionMap').querySelectorAll('button').forEach(button => button.addEventListener('click', () => {state.active = Number(button.dataset.index);save();draw();$('missionPanel').scrollIntoView({behavior:'smooth',block:'start'});}));
  const mission = data.missions[state.active];
  $('missionPanel').innerHTML = `<div class="topic">${mission.icon} Missão ${state.active + 1} de ${data.missions.length}</div><h2>${safe(mission.title)}</h2><p>${safe(mission.subtitle)}</p><p class="note">${safe(mission.story)}</p><div class="lesson">${mission.concepts.map(concept => `<article class="concept"><h3>${safe(concept[0])}</h3><p>${safe(concept[1])}</p><p class="example">${safe(concept[2])}</p></article>`).join('')}</div><div class="card" style="margin:20px 0 0"><div class="topic">Desafio da missão</div><p class="question-text">${safe(mission.check.text)}</p><div class="choices">${mission.check.options.map((option, index) => `<button class="choice" type="button" data-choice="${index}">${String.fromCharCode(65 + index)}) ${safe(option)}</button>`).join('')}</div><div id="missionFeedback" aria-live="polite"></div></div><div class="actions" style="margin-top:18px"><button class="btn secondary" type="button" id="previousMission" ${state.active === 0 ? 'disabled' : ''}>Missão anterior</button><button class="btn gold" type="button" id="nextMission" ${state.active === data.missions.length - 1 || !state.completed[state.active] ? 'disabled' : ''}>Próxima missão</button></div>`;
  $('missionPanel').querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => check(Number(button.dataset.choice))));
  $('previousMission').addEventListener('click', () => {state.active--;save();draw();});
  $('nextMission').addEventListener('click', () => {state.active++;save();draw();$('missionPanel').scrollIntoView({behavior:'smooth',block:'start'});});
  if (state.completed[state.active]) $('missionFeedback').innerHTML = `<div class="feedback good">Insígnia conquistada! ${safe(mission.check.explanation)}</div>`;
}

function check(choice){
  const mission = data.missions[state.active];
  const correct = choice === mission.check.correct;
  const feedback = $('missionFeedback');
  if (correct) {
    state.completed[state.active] = true;
    save();
    draw();
    $('missionFeedback').innerHTML = `<div class="feedback good">Resposta certa. +100 XP e insígnia conquistada! ${safe(mission.check.explanation)}</div>`;
  } else {
    feedback.innerHTML = `<div class="feedback bad">Ainda não. Releia os exemplos e tente outra alternativa. ${safe(mission.check.explanation)}</div>`;
    $('missionPanel').querySelectorAll('[data-choice]').forEach(button => button.classList.toggle('selected', Number(button.dataset.choice) === choice));
  }
}

document.querySelectorAll('.avatar-choice').forEach(button => button.addEventListener('click', () => {state.avatar = Number(button.dataset.avatar);save();draw();}));
draw();
