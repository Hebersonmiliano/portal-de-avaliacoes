'use strict';
const API = 'https://portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site';
const DISC = 'jogos-diagnostica-seduc';
const STORAGE = 'portal-teste-jogos-diagnostica-prova-v1';
const $ = id => document.getElementById(id);
let attempt = null, questions = [], answers = [], current = 0, exits = 0, active = false, sending = false, lastExit = 0;
function safe(value){return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function state(){return {attempt,answers,current,exits};}
function save(){if(active)sessionStorage.setItem(STORAGE,JSON.stringify(state()));}
function status(id,message){$(id).textContent=message;}
async function api(path,options={}){const response=await fetch(API+path,options);let data={};try{data=await response.json();}catch{}if(!response.ok)throw Error(data.error||'Falha de comunicação com o servidor.');return data;}
function nonce(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');}
async function init(){
  try{const [health,classes]=await Promise.all([api('/api/health?discipline='+DISC),api('/api/classes')]);
    $('studentClass').innerHTML='<option value="">Selecione sua turma</option>'+classes.classes.map(name=>`<option value="${safe(name)}">${safe(name)}</option>`).join('');
    if(!health.ready||health.count!==30)throw Error('As 30 questões ainda não estão disponíveis. Aguarde o professor.');
    $('startButton').disabled=false;$('startButton').textContent='Começar prova';
    const saved=JSON.parse(sessionStorage.getItem(STORAGE)||'null');
    if(saved?.attempt?.nonce&&Array.isArray(saved.answers)&&saved.answers.length===30){
      $('studentName').value=saved.attempt.name;$('studentClass').value=saved.attempt.turma;$('studentCode').value=saved.attempt.codigo;
      status('startStatus','Tentativa em andamento encontrada. Clique em “Retomar prova” para continuar.');
      $('startButton').textContent='Retomar prova';
    }
  }catch(error){$('startButton').disabled=true;$('startButton').textContent='Prova indisponível';status('startStatus',error.message);}
}
async function begin(event){
  event.preventDefault();if(sending)return;
  const name=$('studentName').value.trim(),turma=$('studentClass').value,codigo=$('studentCode').value.trim().toUpperCase();
  if(name.length<3||!turma||!codigo)return status('startStatus','Preencha nome, turma e código individual.');
  const saved=JSON.parse(sessionStorage.getItem(STORAGE)||'null');
  const resume=saved?.attempt?.name===name&&saved.attempt.turma===turma&&saved.attempt.codigo===codigo;
  if(saved&&!resume)return status('startStatus','Há uma prova em andamento neste navegador. Retome a tentativa antes de usar outro código.');
  const student={discipline:DISC,name,turma,codigo,nonce:resume?saved.attempt.nonce:nonce()};
  sending=true;$('startButton').disabled=true;status('startStatus','Abrindo sua prova…');
  try{const data=await api('/api/start',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(student)});
    if(data.questions.length!==30)throw Error('A prova recebida está incompleta. Procure o professor.');
    attempt={...student,id:data.id,token:data.token};questions=data.questions;
    answers=resume?saved.answers:Array(30).fill(null);current=resume?Math.max(0,Math.min(29,saved.current||0)):0;exits=resume?saved.exits||0:0;
    active=true;save();$('studentLabel').textContent=name+' · '+turma;
    $('startPanel').classList.add('hidden');$('examPanel').classList.remove('hidden');render();window.scrollTo(0,0);
  }catch(error){status('startStatus',error.message);}finally{sending=false;$('startButton').disabled=false;}
}
function render(){
  const done=answers.filter(value=>value!==null).length;
  $('answeredCount').textContent=`${done} de 30 respondidas`;$('shieldCount').textContent=`${Math.max(0,2-exits)} aviso(s) disponível(is)`;
  $('progressBar').style.width=`${done/30*100}%`;$('submitButton').disabled=done!==30||sending;
  $('examMap').innerHTML=questions.map((_,i)=>`<button type="button" class="exam-node ${answers[i]!==null?'done':''} ${i===current?'active':''}" data-index="${i}" aria-label="Questão ${i+1}${answers[i]!==null?', respondida':''}">${i+1}</button>`).join('');
  $('examMap').querySelectorAll('[data-index]').forEach(button=>button.addEventListener('click',()=>{current=Number(button.dataset.index);save();render();}));
  const question=questions[current];
  $('questionPanel').innerHTML=`<span class="topic">Questão ${current+1} de 30 · ${safe(question.sourceId||'SEDUC')}</span><h2 style="margin-top:12px">Escolha uma alternativa</h2><p class="question-text">${safe(question.text)}</p><div class="choices">${question.options.map((option,index)=>`<label class="choice"><input type="radio" name="answer" value="${index}" ${answers[current]===index?'checked':''}> ${String.fromCharCode(65+index)}) ${safe(option)}</label>`).join('')}</div><div class="actions" style="margin-top:20px"><button type="button" id="previousQuestion" class="btn secondary" ${current===0?'disabled':''}>← Anterior</button><button type="button" id="nextQuestion" class="btn" ${current===29?'disabled':''}>Próxima →</button></div>`;
  $('questionPanel').querySelectorAll('input[name=answer]').forEach(input=>input.addEventListener('change',()=>{answers[current]=Number(input.value);save();render();}));
  $('previousQuestion').addEventListener('click',()=>{current--;save();render();});$('nextQuestion').addEventListener('click',()=>{current++;save();render();});
}
async function submit(){
  if(!active||sending)return;if(answers.some(value=>value===null))return status('examStatus','Responda todas as 30 questões antes de enviar.');
  if(!confirm('Enviar a prova e encerrar a tentativa?'))return;
  sending=true;$('submitButton').disabled=true;status('examStatus','Enviando respostas ao professor…');
  try{const data=await api('/api/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...attempt,answers,saidas:exits,forced:false})});
    active=false;sessionStorage.removeItem(STORAGE);$('examPanel').classList.add('hidden');$('resultPanel').classList.remove('hidden');
    $('resultPanel').innerHTML=`<span class="topic">Missão concluída</span><h2>Prova enviada</h2><p>${safe(attempt.name)}, seu resultado foi registrado para o professor responsável.</p><div class="score">${Number(data.score).toFixed(2)}</div><p>Nota de 0 a 10 · Protocolo: <strong>${safe(data.id)}</strong></p><a class="btn secondary" href="jogos-diagnostica.html">Voltar à jornada</a>`;window.scrollTo(0,0);
  }catch(error){status('examStatus',error.message);}finally{sending=false;$('submitButton').disabled=false;}
}
async function recordExit(){
  if(!active||sending||Date.now()-lastExit<1200)return;lastExit=Date.now();exits++;save();
  const alert=$('securityAlert');alert.textContent=exits<2?'Atenção: mantenha a página da prova aberta. Mais uma saída bloqueará a tentativa.':'A tentativa foi bloqueada. Procure o professor.';alert.classList.remove('hidden');setTimeout(()=>alert.classList.add('hidden'),4500);
  if(exits<2){render();return;}
  active=false;try{await api('/api/block',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...attempt,saidas:exits})});sessionStorage.removeItem(STORAGE);$('examPanel').classList.add('hidden');$('resultPanel').classList.remove('hidden');$('resultPanel').innerHTML='<h2>Prova bloqueada</h2><p>Procure seu professor para liberar uma nova tentativa com o mesmo código.</p>';}catch(error){active=true;status('examStatus',error.message);}
}
$('startForm').addEventListener('submit',begin);$('submitButton').addEventListener('click',submit);
document.addEventListener('visibilitychange',()=>{if(document.hidden)recordExit();});init();
