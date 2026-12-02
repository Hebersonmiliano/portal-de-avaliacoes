import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const requireFile = file => {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Arquivo obrigatório ausente: ${file}`);
};
const requireText = (content, text, file) => {
  if (!content.includes(text)) throw new Error(`Conteúdo obrigatório ausente em ${file}: ${text}`);
};

const disciplines = [
  ['Banco de Dados', 'banco-dados.html'],
  ['Programação de Jogos Digitais', 'jogos-digitais.html'],
  ['Desenvolvimento Web', 'desenvolvimento-web.html'],
  ['Projeto de Vida', 'projeto-de-vida.html'],
  ['Mundo do Trabalho 4.0', 'mundo-trabalho-4.html'],
  ['Fundamentos de Redes de Computadores', 'fundamentos-redes.html'],
  ['Técnico em Manutenção de Máquinas Industriais', 'manutencao-maquinas.html'],
  ['Lógica de Programação e Python', 'logica-python.html'],
  ['Metodologias Ágeis', 'metodologias-ageis.html'],
  ['Fundamentos de Desenvolvimento de Sistemas', 'fundamentos-ds.html'],
];

const index = read('index.html');
requireText(index, '12 DISCIPLINAS', 'index.html');
requireText(index, '2ª etapa · Avaliação Diagnóstica SEDUC', 'index.html');
for (const file of ['jogos-diagnostica.html','jogos-diagnostica-trilha.html','jogos-diagnostica-simulado.html','jogos-diagnostica-prova.html','jogos-diagnostica-dados.js','jogos-diagnostica-trilha.js','jogos-diagnostica-simulado.js','jogos-diagnostica-prova.js','jogos-diagnostica.css']) requireFile(file);
for (const file of ['jogos-diagnostica-trilha.html','jogos-diagnostica-simulado.html','jogos-diagnostica-prova.html']) requireText(index, `href="${file}"`, 'index.html');
const seducProduction = read('jogos-diagnostica-prova.js');
for (const marker of ['jogos-diagnostica-seduc','https://provabd.hebersonmiliano.chatgpt.site','/api/start','/api/submit']) requireText(seducProduction, marker, 'jogos-diagnostica-prova.js');
for (const file of ['jogos-diagnostica.html','jogos-diagnostica-trilha.html','jogos-diagnostica-simulado.html','jogos-diagnostica-prova.html','jogos-diagnostica-trilha.js','jogos-diagnostica-simulado.js','jogos-diagnostica-prova.js']) {
  const content=read(file);
  if (content.includes('AMBIENTE DE TESTE')||content.includes('noindex,nofollow')||content.includes('portal-avaliacoes-homologacao')||content.includes('portal-teste-')||content.includes('correct:')) throw new Error(`Marcador de teste ou gabarito em produção: ${file}`);
}
requireText(read('painel-professor.html'), "id:'jogos-diagnostica-seduc'", 'painel-professor.html');
if (index.includes('6 DISCIPLINAS')) throw new Error('O portal voltou a informar apenas 6 disciplinas.');
for (const [name, file] of disciplines) {
  requireText(index, name, 'index.html');
  requireText(index, `href="${file}"`, 'index.html');
  requireFile(file);
}
for (const file of ['instrumentacao-trilha.html','instrumentacao-simulado.html','instrumentacao.html','instrumentacao-dados.js','instrumentacao-jornada.js','instrumentacao.css']) requireFile(file);
for (const file of ['instrumentacao-trilha.html','instrumentacao-simulado.html','instrumentacao.html']) requireText(index, `href="${file}"`, 'index.html');
if ((index.match(/href="instrumentacao\.html"/g) || []).length !== 1) throw new Error('O card de Instrumentação deve ter somente um botão de prova.');
requireText(index, 'Fundamentos da Instrumentação', 'index.html');
for (const file of ['instrumentacao-trilha.html','instrumentacao-simulado.html','instrumentacao.html','instrumentacao-jornada.js']) {
  const content=read(file);
  if (content.includes('AMBIENTE DE TESTE') || content.includes('portal-teste-instrumentacao') || content.includes('noindex,nofollow')) throw new Error(`Marcador de teste em produção: ${file}`);
}
const instrumentationExam = read('instrumentacao.html');
for (const marker of ["DISC='instrumentacao'", "const API='https://provabd.hebersonmiliano.chatgpt.site'", 'checkExamReady()', 'Mapa dos 40 desafios']) requireText(instrumentationExam, marker, 'instrumentacao.html');
if (instrumentationExam.includes('instrumentacao-dados.js') || instrumentationExam.includes('correct:')) throw new Error('A prova não pode expor o gabarito público do simulado.');
requireText(fs.readFileSync('server/api.mjs','utf8'), "'instrumentacao'", 'server/api.mjs');

for (const image of [
  'banco-dados-imagem.png',
  'jogos-programacao.png',
  'desenvolvimento-web-imagem.png',
  'projeto-de-vida-card.jpg',
  'mundo-trabalho-4.jpg',
  'fundamentos-redes.jpg',
  'manutencao-maquinas-card.jpg',
  'metodologias-ageis-hero.webp',
]) requireFile(image);

for (const marker of [
  'games-card-image',
  'web-card-image',
  'maintenance-card-image',
  'jogos-programacao.png',
  'desenvolvimento-web-imagem.png',
  'manutencao-maquinas-card.jpg',
]) requireText(index, marker, 'index.html');

for (const file of ['jogos-digitais-trilha.html', 'jogos-digitais-simulado.html']) requireFile(file);
for (const link of ['jogos-digitais-trilha.html', 'jogos-digitais-simulado.html', 'jogos-digitais.html']) requireText(index, `href="${link}"`, 'index.html');
const gamesTrailProduction = read('jogos-digitais-trilha.html');
for (const marker of ['Missão: Construa seu Primeiro Jogo', 'Chefão final: Bug Supremo', 'portal-jogos-trilha-v2']) requireText(gamesTrailProduction, marker, 'jogos-digitais-trilha.html');
const gamesSimulationProduction = read('jogos-digitais-simulado.html');
for (const marker of ['Arena dos Desafios', 'Poder: eliminar opção', 'portal-jogos-simulado-v2']) requireText(gamesSimulationProduction, marker, 'jogos-digitais-simulado.html');
const gamesExamProduction = read('jogos-digitais.html');
// A prova gamificada (23/11/2026) chama o mapa de "Mapa das fases"; a versão de teste ainda usa "Mapa dos 40 desafios".
for (const marker of ['Desafio Final: Portal dos 40 Códigos', 'Mapa das fases', "const API='https://provabd.hebersonmiliano.chatgpt.site'"]) requireText(gamesExamProduction, marker, 'jogos-digitais.html');
for (const [content,file] of [[gamesTrailProduction,'jogos-digitais-trilha.html'],[gamesSimulationProduction,'jogos-digitais-simulado.html'],[gamesExamProduction,'jogos-digitais.html']]) {
  if (content.includes('AMBIENTE DE TESTE') || content.includes('homologacao.hebersonmiliano')) throw new Error(`Conteúdo de homologação encontrado em produção: ${file}`);
}

const maintenance = read('manutencao-maquinas.html');
requireText(maintenance, 'manutencao-maquinas-card.jpg', 'manutencao-maquinas.html');
requireText(maintenance, 'max-width:none', 'manutencao-maquinas.html');

const panel = read('painel-professor.html');
for (const id of ['banco-dados','jogos-digitais','desenvolvimento-web','projeto-de-vida','mundo-trabalho-4','fundamentos-redes','manutencao-maquinas','logica-python','metodologias-ageis','instrumentacao']) requireText(panel, `id:'${id}'`, 'painel-professor.html');
for (const marker of ['Gerenciar professores','createTeacher','loadTeachers','setTeacherStatus']) requireText(panel, marker, 'painel-professor.html');

for (const file of ['teste/jogos-digitais-trilha.html', 'teste/jogos-digitais-simulado.html', 'teste/jogos-digitais.html']) requireFile(file);
const testIndex = read('teste/index.html');
for (const link of ['jogos-digitais-trilha.html', 'jogos-digitais-simulado.html', 'jogos-digitais.html']) requireText(testIndex, `href="${link}"`, 'teste/index.html');
const gamesTrail = read('teste/jogos-digitais-trilha.html');
for (const marker of ['const modules=', 'Planejamento e game design', 'GDevelop: cenas, objetos e instâncias', 'Testes, áudio, salvamento e publicação']) requireText(gamesTrail, marker, 'teste/jogos-digitais-trilha.html');
const gamesSimulation = read('teste/jogos-digitais-simulado.html');
for (const marker of ['const questions=', 'Arena dos Desafios', 'Floresta do Design', 'Poder: eliminar opção', 'jogos-digitais.html']) requireText(gamesSimulation, marker, 'teste/jogos-digitais-simulado.html');
const gamesExamTest = read('teste/jogos-digitais.html');
for (const marker of ['Desafio Final: Portal dos 40 Códigos', 'Mapa dos 40 desafios', 'Reino do Game Design', 'RANK ${rank}', 'portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site']) requireText(gamesExamTest, marker, 'teste/jogos-digitais.html');
for (const file of ['jogos-digitais-piloto-trilha.html','jogos-digitais-piloto-simulado.html','jogos-digitais-piloto-dados.js','jogos-digitais-piloto.css']) requireFile(`teste/${file}`);
requireText(testIndex, 'href="jogos-digitais-piloto-trilha.html"', 'teste/index.html');
requireText(read('teste/jogos-digitais-piloto-trilha.html'), '8 assuntos, uma sequência clara', 'teste/jogos-digitais-piloto-trilha.html');
requireText(read('teste/jogos-digitais-piloto-simulado.html'), 'Oito situações novas', 'teste/jogos-digitais-piloto-simulado.html');
for (const file of ['jogos-digitais-piloto-trilha.html','jogos-digitais-piloto-simulado.html','jogos-digitais-piloto-dados.js','jogos-digitais-piloto.css']) requireFile(file);
requireText(index, 'href="jogos-digitais-piloto-trilha.html"', 'index.html');
requireText(read('jogos-digitais-piloto-trilha.html'), '8 assuntos, uma sequência clara', 'jogos-digitais-piloto-trilha.html');
requireText(read('jogos-digitais-piloto-simulado.html'), 'Oito situações novas', 'jogos-digitais-piloto-simulado.html');
for (const file of ['jogos-digitais-piloto-trilha.html','jogos-digitais-piloto-simulado.html']) {
  const content = read(file);
  if (content.includes('AMBIENTE DE TESTE') || content.includes('noindex,nofollow') || content.includes('portal-teste-')) throw new Error(`Marcador de homologação em produção: ${file}`);
}

requireText(testIndex, '12 DISCIPLINAS', 'teste/index.html');
for (const file of ['jogos-diagnostica.html','jogos-diagnostica-trilha.html','jogos-diagnostica-simulado.html','jogos-diagnostica-prova.html','jogos-diagnostica-dados.js','jogos-diagnostica-trilha.js','jogos-diagnostica-simulado.js','jogos-diagnostica-prova.js','jogos-diagnostica.css']) requireFile(`teste/${file}`);
for (const file of ['jogos-diagnostica-trilha.html','jogos-diagnostica-simulado.html','jogos-diagnostica-prova.html']) requireText(testIndex, `href="${file}"`, 'teste/index.html');
requireText(testIndex, '2ª etapa · Avaliação Diagnóstica SEDUC', 'teste/index.html');
const seducExam = read('teste/jogos-diagnostica-prova.js');
for (const marker of ["jogos-diagnostica-seduc", 'portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site', '/api/start', '/api/submit']) requireText(seducExam, marker, 'teste/jogos-diagnostica-prova.js');
if (seducExam.includes('correct:') || read('teste/jogos-diagnostica-prova.html').includes('Painel do professor')) throw new Error('A prova diagnóstica expõe o gabarito ou o painel do professor.');
requireText(read('teste/painel-professor.html'), "id:'jogos-diagnostica-seduc'", 'teste/painel-professor.html');
requireFile('teste/fundamentos-ds.html');
requireText(testIndex, 'href="fundamentos-ds.html"', 'teste/index.html');
const dsExam = read('teste/fundamentos-ds.html');
for (const marker of ["DISC='fundamentos-ds'", 'portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site', '40 questões']) requireText(dsExam, marker, 'teste/fundamentos-ds.html');
if (dsExam.includes('correct:') || dsExam.includes('Acesso do Professor')) throw new Error('A prova de teste não deve expor o gabarito nem o acesso interno do professor.');
const productionDsExam = read('fundamentos-ds.html');
for (const marker of ["DISC='fundamentos-ds'", "const API='https://provabd.hebersonmiliano.chatgpt.site'", '40 questões']) requireText(productionDsExam, marker, 'fundamentos-ds.html');
if (productionDsExam.includes('correct:') || productionDsExam.includes('AMBIENTE DE TESTE') || productionDsExam.includes('noindex,nofollow') || productionDsExam.includes('portal-avaliacoes-homologacao')) throw new Error('A prova de produção contém gabarito ou marcador de teste.');
requireText(panel, "id:'fundamentos-ds'", 'painel-professor.html');
requireText(index, 'href="fundamentos-ds.html"', 'index.html');
for (const file of ['instrumentacao-trilha.html','instrumentacao-simulado.html','instrumentacao.html','instrumentacao-dados.js','instrumentacao-jornada.js','instrumentacao.css']) requireFile(`teste/${file}`);
for (const file of ['instrumentacao-trilha.html','instrumentacao-simulado.html','instrumentacao.html']) requireText(testIndex, `href="${file}"`, 'teste/index.html');
if ((testIndex.match(/href="instrumentacao\.html"/g) || []).length !== 1) throw new Error('O card de teste de Instrumentação deve ter somente um botão de prova.');
requireText(testIndex, 'Fundamentos da Instrumentação', 'teste/index.html');
requireText(read('teste/instrumentacao.html'), 'portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site', 'teste/instrumentacao.html');
requireText(read('teste/instrumentacao-simulado.html'), 'sem nota oficial', 'teste/instrumentacao-simulado.html');
for (const file of ['logica-python-trilha.html', 'logica-python-simulado.html', 'logica-python.html']) {
  requireFile(`teste/${file}`);
  requireText(testIndex, `href="${file}"`, 'teste/index.html');
}
const pythonTrail = read('teste/logica-python-trilha.html');
for (const marker of ['Python Quest: Jornada do Código', 'Algoritmos e pensamento lógico', 'Python avançado e qualidade', 'portal-teste-python-trilha-v2']) requireText(pythonTrail, marker, 'teste/logica-python-trilha.html');
const pythonSimulation = read('teste/logica-python-simulado.html');
for (const marker of ['Arena Python', 'Vale da Lógica', 'Torre Avançada', 'portal-teste-python-simulado-v2']) requireText(pythonSimulation, marker, 'teste/logica-python-simulado.html');
const pythonExam = read('teste/logica-python.html');
for (const marker of ['Desafio Final: Torre Python', "DISC='logica-python'", 'Mapa dos 40 desafios', 'portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site']) requireText(pythonExam, marker, 'teste/logica-python.html');
const testPanel = read('teste/painel-professor.html');
requireText(testPanel, "id:'logica-python'", 'teste/painel-professor.html');
requireText(testPanel, "id:'metodologias-ageis'", 'teste/painel-professor.html');
for (const file of ['metodologias-ageis-trilha.html','metodologias-ageis-simulado.html','metodologias-ageis.html','metodologias-ageis-dados.js','metodologias-ageis-jornada.js','metodologias-ageis.css','metodologias-ageis-hero.webp']) requireFile(`teste/${file}`);
for (const file of ['metodologias-ageis-trilha.html','metodologias-ageis-simulado.html','metodologias-ageis.html']) requireText(testIndex, `href="${file}"`, 'teste/index.html');
requireText(read('teste/metodologias-ageis.html'), "DISC='metodologias-ageis'", 'teste/metodologias-ageis.html');
requireText(read('teste/metodologias-ageis.html'), 'portal-avaliacoes-homologacao.hebersonmiliano.chatgpt.site', 'teste/metodologias-ageis.html');
for (const file of ['metodologias-ageis-trilha.html','metodologias-ageis-simulado.html','metodologias-ageis.html','metodologias-ageis-dados.js','metodologias-ageis-jornada.js','metodologias-ageis.css','metodologias-ageis-hero.webp']) requireFile(file);
for (const file of ['metodologias-ageis-trilha.html','metodologias-ageis-simulado.html','metodologias-ageis.html']) requireText(index, `href="${file}"`, 'index.html');
const agileExamProduction = read('metodologias-ageis.html');
requireText(agileExamProduction, "DISC='metodologias-ageis'", 'metodologias-ageis.html');
requireText(agileExamProduction, "const API='https://provabd.hebersonmiliano.chatgpt.site'", 'metodologias-ageis.html');
requireText(read('metodologias-ageis.css'), 'overflow-wrap:anywhere', 'metodologias-ageis.css');
for (const file of ['metodologias-ageis-trilha.html','metodologias-ageis-simulado.html','metodologias-ageis.html','metodologias-ageis-jornada.js']) {
  const content = read(file);
  if (content.includes('AMBIENTE DE TESTE') || content.includes('portal-avaliacoes-homologacao') || content.includes('portal-teste-ageis-') || content.includes('noindex,nofollow')) throw new Error(`Marcador de homologação em produção: ${file}`);
}
for (const file of ['logica-python-trilha.html', 'logica-python-simulado.html', 'logica-python.html']) {
  requireFile(file);
  requireText(index, `href="${file}"`, 'index.html');
  const content = read(file);
  if (content.includes('AMBIENTE DE TESTE') || content.includes('portal-avaliacoes-homologacao') || content.includes('portal-teste-python-') || content.includes('noindex,nofollow')) throw new Error(`Marcador de homologação em produção: ${file}`);
}
requireText(read('logica-python-trilha.html'), 'Conheça Python', 'logica-python-trilha.html');
requireText(read('logica-python.html'), "const API='https://provabd.hebersonmiliano.chatgpt.site'", 'logica-python.html');

// Trilha Dev: jogo de revisão que grava resultados no banco e aparece no painel.
requireFile('trilha-dev.html');
requireText(index, 'href="trilha-dev.html"', 'index.html');
const trilhaDev = read('trilha-dev.html');
for (const marker of ['var API = "https://provabd.hebersonmiliano.chatgpt.site"', 'JOGO_ID = "trilha-dev"', '/api/game/result']) requireText(trilhaDev, marker, 'trilha-dev.html');
for (const marker of ['gamePanel', 'loadGame', '/api/teacher/game-results']) requireText(panel, marker, 'painel-professor.html');
requireText(fs.readFileSync('server/games.mjs','utf8'), "'trilha-dev'", 'server/games.mjs');

console.log('Publicação aprovada: 12 disciplinas e recursos anteriores preservados.');


