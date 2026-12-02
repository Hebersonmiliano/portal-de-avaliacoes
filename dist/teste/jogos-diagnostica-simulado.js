const data = window.DIAG_DATA;
const key = 'portal-teste-jogos-diagnostica-simulado-v1';
const $ = id => document.getElementById(id);
const safe = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let state;
try { state = JSON.parse(localStorage.getItem(key)); } catch {}
if (!state || !Array.isArray(state.answers) || state.answers.length !== data.practice.length) state = {answers:Array(data.practice.length).fill(null),index:0};
state.index = Math.max(0, Math.min(data.practice.length, Number(state.index) || 0));
const save = () => localStorage.setItem(key, JSON.stringify(state));
const topicName = id => ({interface:'Interface e UX',documentacao:'Documentação',planilhas:'Planilhas',metodos:'Métodos',metodologias:'Métodos',arte:'Arte',audio:'Áudio',publicacao:'Publicação',testes:'Testes'})[id] || id;

function draw(){
  const answered = state.answers.filter(value => value !== null).length;
  const correct = state.answers.reduce((count, answer, index) => count + Number(answer === data.practice[index].correct), 0);
  $('answeredCount').textContent = `${answered} de ${data.practice.length} respondidos`;
  $('correctCount').textContent = `${correct} acertos`;
  $('xpCount').textContent = `${correct * 40} XP`;
  $('progressBar').style.width = `${100 * answered / data.practice.length}%`;
  $('questionMap').innerHTML = state.answers.map((answer, index) => `<span class="question-dot ${answer === null ? '' : 'done'} ${index === state.index ? 'current' : ''}" title="Desafio ${index + 1}"></span>`).join('');
  if (state.index >= data.practice.length) {showSummary();return;}
  $('summaryPanel').classList.add('hidden');$('questionPanel').classList.remove('hidden');
  const item = data.practice[state.index], choice = state.answers[state.index];
  $('questionPanel').innerHTML = `<div class="between"><span class="topic">${safe(topicName(item.topic))}</span><span class="pill">Desafio ${state.index + 1} de ${data.practice.length}</span></div><h2 style="margin-top:15px">Escolha a melhor solução</h2><p class="question-text">${safe(item.text)}</p><div class="choices">${item.options.map((option, index) => `<button class="choice ${choice === null ? '' : index === item.correct ? 'correct' : index === choice ? 'incorrect' : ''}" type="button" data-choice="${index}" ${choice === null ? '' : 'disabled'}>${String.fromCharCode(65 + index)}) ${safe(option)}</button>`).join('')}</div>${choice === null ? '<p class="muted">Escolha uma alternativa para ver a explicação.</p>' : `<div class="feedback ${choice === item.correct ? 'good' : 'bad'}">${choice === item.correct ? 'Acertou! +40 XP. ' : 'Revise este assunto. '}${safe(item.explain)}</div>`}<div class="actions" style="margin-top:20px"><button class="btn secondary" type="button" id="previous" ${state.index === 0 ? 'disabled' : ''}>Anterior</button><button class="btn gold" type="button" id="next" ${choice === null ? 'disabled' : ''}>${state.index === data.practice.length - 1 ? 'Ver resultado' : 'Próximo desafio'}</button></div>`;
  $('questionPanel').querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => answer(Number(button.dataset.choice))));
  $('previous').addEventListener('click', () => {state.index--;save();draw();});
  $('next').addEventListener('click', () => {state.index++;save();draw();window.scrollTo({top:0,behavior:'smooth'});});
}

function answer(choice){if(state.answers[state.index] !== null)return;state.answers[state.index] = choice;save();draw();}

function showSummary(){
  $('questionPanel').classList.add('hidden');$('summaryPanel').classList.remove('hidden');
  const count = data.practice.length,correct = state.answers.reduce((sum,choice,index) => sum + Number(choice === data.practice[index].correct),0),score = (10 * correct / count).toFixed(2);
  const byTopic = [...new Set(data.practice.map(item => item.topic))].map(topic => {const indexes=data.practice.map((item,index)=>item.topic===topic?index:-1).filter(index=>index>=0),hits=indexes.filter(index=>state.answers[index]===data.practice[index].correct).length;return {topic,hits,total:indexes.length};});
  $('summaryPanel').innerHTML = `<div class="topic">Arena concluída</div><h2>Resultado do treino</h2><div class="score">${score}</div><p>${correct} acertos em ${count} desafios. Esta nota é apenas para estudo.</p><div class="review-list">${byTopic.map(row=>`<div class="review-row"><strong>${safe(topicName(row.topic))}</strong> · ${row.hits} de ${row.total} acertos</div>`).join('')}</div><div class="actions" style="margin-top:22px"><a class="btn secondary" href="jogos-diagnostica-trilha.html">Revisar a trilha</a><a class="btn gold" href="jogos-diagnostica-prova.html">Ir para a prova</a></div>`;
}

$('resetButton').addEventListener('click', () => {if(!confirm('Recomeçar os 30 desafios do simulado?'))return;state={answers:Array(data.practice.length).fill(null),index:0};save();draw();});
draw();
