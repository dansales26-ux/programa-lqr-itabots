{
/* ================= dados fixos ================= */
const TEAMS=[
 {id:'itabots',nome:'Itabots',img:'img/itabots.jpg'},
 {id:'high-class',nome:'High Class',img:'img/high-class.jpg'},
 {id:'itabots-kids',nome:'Itabots Kids',img:'img/itabots-kids.jpg'},
 {id:'itabotinhos',nome:'Itabotinhos',img:'img/itabotinhos.jpg'}];
const PAD={K_Y:6.9,K_TH:3,K_I:0,SINAL:1,CM_ROT:17.5,V_MIN:20,RAMPA:8,U_MAX:25};
const VKEYS=[['K_Y','K_Y (% por cm)'],['K_TH','K_TH (% por grau)'],['K_I','K_I (integral)'],['SINAL','SINAL (1 ou −1)'],['CM_ROT','CM_ROT (cm por rotação)'],['V_MIN','V_MIN (%)'],['RAMPA','RAMPA (cm)'],['U_MAX','U_MAX (%)']];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=1)=>Number.isFinite(x)?x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
let toastT;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
const S={ganhos:null,equipes:{},diretrizes:[],codigos:[],resultados:[]};
let db=null,user=null,canEdit=false,canWrite=false,uid=null,fbMissing=false;
let team=null;try{team=localStorage.getItem('lqr-team')}catch(e){}
if(!TEAMS.some(t=>t.id==team))team=null;
const teamName=id=>(TEAMS.find(t=>t.id==id)||{}).nome||'—';
const vals=()=>Object.assign({},PAD,S.ganhos||{},team&&S.equipes[team]||{});

/* ================= blocos SPIKE ================= */
const I=x=>`<span class="in">${x}</span>`,Vv=x=>`<span class="v">${x}</span>`,Ar=x=>`<span class="a">${x}</span>`,O=x=>`<span class="o">${x}</span>`,Bo=x=>`<span class="bo">${x}</span>`,Se=x=>`<span class="s">${x}</span>`,Mo=x=>`<span class="m">${x}</span>`,Dd=x=>`<span class="dd">${x} ▾</span>`;
const fn=(f,x)=>O(`${Dd(f)} de ${x}`);
const CC={var:'var(--var)',ctl:'var(--ctl)',mot:'var(--mot)',mov:'var(--mov)',sen:'var(--sen)',my:'var(--my)',evt:'var(--evt)',luz:'#9b6bd6'};
const blk=(c,h,cl='')=>`<div class="brow"><span class="blk ${cl}" style="background:${CC[c]}">${h}</span></div>`;
const wrap=(c,head,inner)=>`<div class="capb" style="--c:${CC[c]}">${blk(c,head)}<div class="ind">${inner}</div><div class="brow"><span class="blk" style="background:${CC[c]};min-width:90px;padding:4px 12px">&nbsp;</span></div></div>`;
const set=(v,x)=>blk('var',`altera ${Dd(v)} para ${x}`);
const yaw=Se(`${Dd('guinada')} ângulo`);
const dist=Se(`${Dd('D')} distância em ${Dd('cm')}`);
const errR=blk('my','Erro de rumo');
const start=blk('evt','▶ quando o programa iniciar','def')+blk('mov',`definir motores de movimento como ${Dd('A+E')}`);
const B={
 setup(v,rumo=true){return start+VKEYS.map(([k])=>set(k,I(esc(v[k])))).join('')+(rumo?set('RUMO',I('0'))+blk('sen','definir o ângulo de guinada como 0')+blk('ctl',`espera ${I('0.2')} s`):'')},
 erro(){return blk('my','Define Erro de rumo','def')+set('ERRO',O(`${yaw} − ${Vv('RUMO')}`))+
  wrap('ctl',`se ${Bo(`${Vv('ERRO')} &gt; ${I('180')}`)} , então`,set('ERRO',O(`${Vv('ERRO')} − ${I('360')}`)))+
  wrap('ctl',`se ${Bo(`${Vv('ERRO')} &lt; ${I('-180')}`)} , então`,set('ERRO',O(`${Vv('ERRO')} + ${I('360')}`)))},
 loop(mode){const objeto=mode=='objeto',linha=mode=='linha',v1=mode=='reto1',cp=mode!='reto'&&!v1,sx=(v,x)=>cp?blk('var',`altera ${Dd(v)} para ${x}`,'chg'):set(v,x);
  const vel=Ar('Velocidade');
  const r1=O(`${Vv('V_MIN')} + ${O(`${O(`${vel} − ${Vv('V_MIN')}`)} × ${O(`${Vv('lqr_s')} / ${Vv('RAMPA')}`)}`)}`);
  const resto=objeto?O(`${dist} − ${Ar('Distancia')}`):O(`${Vv('lqr_alvo')} − ${Vv('lqr_s')}`);
  const r2=O(`${Vv('V_MIN')} + ${O(`${O(`${vel} − ${Vv('V_MIN')}`)} × ${O(`${resto} / ${Vv('RAMPA')}`)}`)}`);
  return set('lqr_s',O(`${O(`${fn('o valor absoluto',Mo(`${Dd('A')} posição relativa`))} + ${fn('o valor absoluto',Mo(`${Dd('E')} posição relativa`))}`)} × ${O(`${Vv('CM_ROT')} / ${I('720')}`)}`))+
  set('lqr_ds',O(`${Vv('lqr_s')} − ${Vv('lqr_s_ant')}`))+set('lqr_s_ant',Vv('lqr_s'))+(v1?set('lqr_th',yaw):errR+set('lqr_th',Vv('ERRO')))+
  (linha?blk('var',`altera ${Dd('lqr_y')} para ${O(`${Vv('LADO')} × ${O(`${O(`${O(`${Se(`${Dd('C')} luz refletida`)} − ${O(`${O(`${Vv('PRETO')} + ${Vv('BRANCO')}`)} / ${I('2')}`)}`)} / ${O(`${Vv('BRANCO')} − ${Vv('PRETO')}`)}`)} × ${Vv('LARG')}`)}`)}`,'chg'):set('lqr_y',O(`${Vv('lqr_y')} + ${O(`${Vv('lqr_dir')} × ${O(`${Vv('lqr_ds')} × ${fn('o seno',Vv('lqr_th'))}`)}`)}`)))+
  set('lqr_iy',O(`${Vv('lqr_iy')} + ${O(`${Vv('lqr_y')} × ${Vv('lqr_ds')}`)}`))+
  set('lqr_u',O(`${Vv('SINAL')} × ${O(`${O(`${Vv('lqr_dir')} × ${O(`${O(`${Vv('K_Y')} × ${Vv('lqr_y')}`)} + ${O(`${Vv('K_I')} × ${Vv('lqr_iy')}`)}`)}`)} + ${O(`${Vv('K_TH')} × ${Vv('lqr_th')}`)}`)}`))+
  wrap('ctl',`se ${Bo(`${Vv('lqr_u')} &gt; ${Vv('U_MAX')}`)} , então`,set('lqr_u',Vv('U_MAX')))+
  wrap('ctl',`se ${Bo(`${Vv('lqr_u')} &lt; ${O(`${I('0')} − ${Vv('U_MAX')}`)}`)} , então`,set('lqr_u',O(`${I('0')} − ${Vv('U_MAX')}`)))+
  sx('lqr_v',vel)+wrap('ctl',`se ${Bo(`${Vv('lqr_s')} &lt; ${Vv('RAMPA')}`)} , então`,sx('lqr_v',r1))+
  sx('lqr_f',r2)+wrap('ctl',`se ${Bo(`${Vv('lqr_f')} &lt; ${Vv('lqr_v')}`)} , então`,set('lqr_v',Vv('lqr_f')))+
  blk('mov',`iniciar movimento com velocidade de ${O(`${O(`${Vv('lqr_dir')} × ${Vv('lqr_v')}`)} − ${Vv('lqr_u')}`)} ${O(`${O(`${Vv('lqr_dir')} × ${Vv('lqr_v')}`)} + ${Vv('lqr_u')}`)} %`)+
  blk('var',`adiciona a ${Dd('lqr_n')} o valor ${I('1')}`)},
 zera(){return ['lqr_y','lqr_iy','lqr_s','lqr_s_ant','lqr_n'].map(v=>set(v,I('0'))).join('')},
 reto(v1){return blk('my',`Define LQR reto ${Ar('Rotacoes')} ${Ar('Velocidade')}`,'def')+(v1?blk('sen','definir o ângulo de guinada como 0'):'')+blk('mot',`${Dd('A+E')} definir posição relativa para ${I('0')}`)+
  set('lqr_dir',I('1'))+wrap('ctl',`se ${Bo(`${Ar('Rotacoes')} &lt; ${I('0')}`)} , então`,set('lqr_dir',I('-1')))+
  set('lqr_alvo',O(`${fn('o valor absoluto',Ar('Rotacoes'))} × ${Vv('CM_ROT')}`))+this.zera()+
  wrap('ctl',`até que ${Bo(`${Vv('lqr_s')} &gt; ${Vv('lqr_alvo')}`)} , repete`,this.loop(v1?'reto1':'reto'))+blk('mov','parar de mover')},
 objeto(){return blk('my',`Define LQR até objeto ${Ar('Distancia')} ${Ar('Velocidade')} ${Ar('Maximo')}`,'def')+blk('mot',`${Dd('A+E')} definir posição relativa para ${I('0')}`)+
  set('lqr_dir',I('1'))+`<div class="brow"><span class="blk del" style="background:${CC.ctl}">se ${Ar('Rotacoes')} &lt; 0 , então … ✕ apagar este bloco</span></div>`+
  blk('var',`altera ${Dd('lqr_alvo')} para ${O(`${Ar('Maximo')} × ${Vv('CM_ROT')}`)}`,'chg')+this.zera()+
  `<div class="capb" style="--c:${CC.ctl}">${blk('ctl',`até que ${Bo(`${Bo(`${dist} &lt; ${Ar('Distancia')}`)} ou ${Bo(`${Vv('lqr_s')} &gt; ${Vv('lqr_alvo')}`)}`)} , repete`,'chg')}<div class="ind">${this.loop('objeto')}</div><div class="brow"><span class="blk" style="background:${CC.ctl};min-width:90px;padding:4px 12px">&nbsp;</span></div></div>`+blk('mov','parar de mover')},
 linha(){return blk('my',`Define LQR na linha ${Ar('Rotacoes')} ${Ar('Velocidade')}`,'def')+blk('mot',`${Dd('A+E')} definir posição relativa para ${I('0')}`)+
  set('lqr_dir',I('1'))+`<div class="capb" style="--c:${CC.ctl}">${blk('ctl',`se ${Bo(`${Ar('Rotacoes')} &lt; ${I('0')}`)} , então`,'chg')}<div class="ind">${set('lqr_dir',I('-1'))}</div><div class="brow"><span class="blk" style="background:${CC.ctl};min-width:90px;padding:4px 12px">&nbsp;</span></div></div>`+
  blk('var',`altera ${Dd('lqr_alvo')} para ${O(`${fn('o valor absoluto',Ar('Rotacoes'))} × ${Vv('CM_ROT')}`)}`,'chg')+this.zera()+
  wrap('ctl',`até que ${Bo(`${Vv('lqr_s')} &gt; ${Vv('lqr_alvo')}`)} , repete`,this.loop('linha'))+blk('mov','parar de mover')},
 gyro(){const gd=(n)=>blk('mov',`iniciar movimento com velocidade de ${O(`${I(n)} × ${Vv('g_dir')}`)} ${O(`${I('-'+n)} × ${Vv('g_dir')}`)} %`);
  return blk('my',`Define Gyro turn ${Ar('Degree')}`,'def')+set('RUMO',O(`${Vv('RUMO')} + ${O(`${Vv('SINAL')} × ${Ar('Degree')}`)}`))+
  wrap('ctl',`se ${Bo(`${Vv('RUMO')} &gt; ${I('180')}`)} , então`,set('RUMO',O(`${Vv('RUMO')} − ${I('360')}`)))+
  wrap('ctl',`se ${Bo(`${Vv('RUMO')} &lt; ${I('-180')}`)} , então`,set('RUMO',O(`${Vv('RUMO')} + ${I('360')}`)))+
  errR+set('g_dir',Vv('SINAL'))+wrap('ctl',`se ${Bo(`${Vv('ERRO')} &gt; ${I('0')}`)} , então`,set('g_dir',O(`${I('0')} − ${Vv('SINAL')}`)))+
  gd('25')+wrap('ctl',`até que ${Bo(`${fn('o valor absoluto',Vv('ERRO'))} &lt; ${I('15')}`)} , repete`,errR)+
  gd('10')+wrap('ctl',`até que ${Bo(`${fn('o valor absoluto',Vv('ERRO'))} &lt; ${I('2')}`)} , repete`,errR)+blk('mov','parar de mover')}
};
const T=(...rows)=>rows.join('');
const dots=t=>blk('ctl',`… ${t}`);

/* ================= fases ================= */
const F=[
 {t:'Preparação do projeto',obj:'Projeto limpo, motores de movimento A+E e todas as variáveis criadas.',
  montar:()=>`<p class="sm">Crie as variáveis: <b>K_Y, K_TH, K_I, SINAL, CM_ROT, V_MIN, RAMPA, U_MAX, teste, lqr_dir, lqr_alvo, lqr_s, lqr_s_ant, lqr_ds, lqr_th, lqr_y, lqr_iy, lqr_u, lqr_v, lqr_f, lqr_n</b>. Depois monte o início do programa (os números são os da sua equipe):</p><div class="stack">${B.setup(vals(),false)}</div><p class="note">As variáveis RUMO, ERRO e g_dir entram na fase 6 (Cenário C).</p>`,
  testes:[{n:'Projeto limpo',p:['Botão direito numa área vazia → <b>Limpar blocos</b>.','Confira que existe <b>um único</b> “quando o programa iniciar”.','Apague pilhas de testes antigos ou salve-as em outro projeto.'],m:''}],semMedida:true,cen:'Base',
  crit:'Uma só pilha de início e todas as variáveis criadas.',fix:['Duas pilhas de início fazem tudo rodar duas vezes ao mesmo tempo (foi a causa da “volta a mais”).']},
 {t:'Calibração do robô',cen:'Base',obj:'Descobrir quanto o robô anda por rotação e para que lado o giroscópio conta.',
  montar:()=>`<h4>Teste do CM_ROT</h4><div class="stack">${T(start,blk('mov',`definir velocidade de movimento a ${I('50')} %`),blk('ctl',`espera ${I('1')} s`),blk('mov',`mover ${Dd('↑')} por ${I('10')} ${Dd('rotações')}`))}</div>
  <h4>Teste do SINAL</h4><div class="stack">${T(blk('evt','▶ quando o programa iniciar','def'),blk('sen','definir o ângulo de guinada como 0'),blk('ctl',`espera ${I('4')} s`),blk('luz',`escrever ${yaw}`))}</div>
  <h4>Teste da velocidade do motor</h4><div class="stack">${T(start,blk('mov',`iniciar movimento com velocidade de ${I('50')} ${I('50')} %`),blk('ctl',`espera ${I('0.5')} s`),blk('mot',`${Dd('E')} definir posição relativa para ${I('0')}`),blk('ctl',`espera ${I('1')} s`),set('teste',fn('o valor absoluto',Mo(`${Dd('E')} posição relativa`))),blk('mov','parar de mover'),blk('luz',`escrever ${Vv('teste')}`))}</div>`,
  testes:[{n:'Passo 1 · Conferir cm por rotação (CM_ROT)',p:['No <b>tapete de competição</b>, rode o teste 3 vezes.','Meça com trena quanto o robô andou.','CM_ROT = distância ÷ 10. Use a média.'],m:'As 3 distâncias em cm (ex.: 174; 175,5; 175)'},
   {n:'Passo 2 · Descobrir o SINAL do giroscópio',p:['Rode o teste e, durante os 4 s, gire o robô ~30° com a mão <b>para a direita</b> (horário).','Número positivo → SINAL = 1. Negativo → SINAL = −1.','Obrigatório: com o sinal errado o robô gira para o lado contrário e sai da reta.'],m:'O número que apareceu no hub'},
   {n:'Passo 3 · Medir a bitola',p:['Meça em cm a distância entre o meio da roda esquerda e o meio da roda direita, no ponto onde o pneu toca o tapete.','Coloque o valor na calculadora de Coeficientes.'],m:'A bitola em cm'},
   {n:'Passo 4 · Medir a velocidade real do motor',p:['Rode o teste da velocidade (ao lado) 3 vezes, com o robô no tapete e uns 60 cm livres.','O número é graus/s a 50%: multiplique por 2 e coloque em “Graus/s do motor a 100%” na calculadora.'],m:'As 3 leituras do hub (graus em 1 s a 50%)'}],
  crit:'CM_ROT medido 3 vezes com diferença menor que 0,5 cm, SINAL definido, bitola e graus/s colocados na calculadora. Salve CM_ROT e SINAL em “Coeficientes”.',fix:['Medidas muito diferentes: a roda está patinando. Teste a 30% e confira os pneus.']},
 {t:'LQR reto',cen:'Cenário A',obj:'Montar o bloco principal e ver o robô voltar para a linha depois de um desvio.',
  montar:()=>`<h4>Bloco LQR reto (Cenário A)</h4><p class="sm">Em <b>Meus Blocos → Criar um Bloco</b>, crie <b>LQR reto</b> com as entradas <b>Rotacoes</b> e <b>Velocidade</b> e monte:</p><div class="stack">${B.reto(true)}</div><p class="note">Esta versão zera o giroscópio no início de cada reta, igual ao Gyro turn atual de vocês. Na fase 6 (Cenário C) ela ganha o rumo absoluto.</p>
  <h4>Teste do período do loop</h4><div class="stack">${T(dots('início do programa'),blk('sen','reiniciar temporizador'),blk('my',`LQR reto ${I('6')} ${I('50')}`),blk('luz',`escrever ${O(`${O(`${Se('temporizador')} × ${I('1000')}`)} / ${Vv('lqr_n')}`)}`))}</div>
  <h4>Teste do empurrão</h4><div class="stack">${T(dots('início do programa'),blk('my',`LQR reto ${I('8')} ${I('50')}`),blk('luz',`escrever ${fn('arredondado para baixo',O(`${Vv('lqr_y')} × ${I('10')}`))}`))}</div>`,
  testes:[{n:'Passo 5 · Montar o bloco com ganhos iniciais',p:['Monte o LQR reto ao lado.','Ponha os ganhos da calculadora em K_Y e K_TH. Deixe K_I = 0, U_MAX = 25, V_MIN = 20, RAMPA = 8.','Rode LQR reto 2 50 só para ver o robô andar.'],m:''},
   {n:'Passo 6 · Medir o período do loop',p:['Rode 3 vezes. O hub mostra milissegundos por volta do loop.','Normal: entre 10 e 40 ms (o nosso deu 13,3 ms).','Divida por 1000, coloque em “Período do loop” na calculadora e atualize K_Y e K_TH.'],m:'As 3 leituras em ms'},
   {n:'Passo 7 · Teste do empurrão',p:['Fita reta de 160 cm no tapete, robô alinhado em cima.','No meio do caminho, pressione de leve a <b>quina da frente</b> para o robô girar ~10° sem arrastar os pneus.','No fim, anote o número do hub (mm) e meça na trena a distância até a fita.'],m:'Distância final até a fita em cm (+ direita, − esquerda), uma por largada'}],
  crit:'O robô volta para cima da fita com no máximo uma passada do ponto, e termina a até 1 cm da fita.',fix:['Gira e se afasta: troque o SINAL.','Ziguezague rápido: diminua K_TH (ex.: 3,0 → 2,0).','Curvas largas em S: diminua K_Y (ex.: 6,9 → 4,5).','Fica paralelo ao lado da fita: confira o bloco lqr_y (seno, lqr_dir, lqr_ds).','Empurrão pela traseira arrasta os pneus de lado: esse escorregão nenhum sensor vê. Empurre pela quina da frente.']},
 {t:'Comparação: mover × LQR reto',cen:'Cenário A',obj:'Provar com números quanto o LQR melhora a reta.',
  montar:()=>`<h4>Programa A · mover comum</h4><div class="stack">${T(start,blk('mov',`definir velocidade de movimento a ${I('50')} %`),blk('ctl',`espera ${I('1')} s`),blk('mov',`mover ${Dd('↑')} por ${I('8')} ${Dd('rotações')}`))}</div>
  <h4>Programa B · LQR reto</h4><div class="stack">${T(dots('início do programa'),blk('ctl',`espera ${I('1')} s`),blk('my',`LQR reto ${I('8')} ${I('50')}`))}</div>`,
  testes:[{n:'Passo 8 · 10 largadas · mover comum',p:['Use um gabarito de largada: o robô sai sempre do mesmo lugar e direção.','Intercale A e B. Meça a marca do robô até a fita no fim (+ direita, − esquerda).','Faça 5 a 50% e 5 a 80%.'],m:'Os 10 desvios em cm'},{n:'Passo 8 · 10 largadas · LQR reto',p:['Mesmo procedimento, com o programa B.'],m:'Os 10 desvios em cm'},{n:'Passo 8 · Largada 2° torta',p:['Repita 5 largadas de cada programa com o robô saindo 2° torto do gabarito.','Os dois vão terminar deslocados: o LQR mantém a direção em que o robô largou (ele zera o giroscópio na largada). Isso mostra por que o gabarito de largada importa.'],m:'Desvios em cm (LQR)'}],
  crit:'LQR com maior desvio de até 1,0 cm e dispersão (desvio padrão) até 0,5 cm. Referência da equipe de desenvolvimento: mover 5,5 cm × LQR 1,0 cm.',fix:['LQR sempre para o mesmo lado (média longe de 0): a fase 5 liga a integral (cenário B).','Dispersão alta nos dois: o gabarito de largada não está segurando a direção.']},
 {t:'Ajustar e repetir com carga',cen:'Ajuste fino',obj:'Ajustar os coeficientes e repetir os testes com o robô carregando os objetos das missões, na velocidade real de cada trecho.',
  montar:()=>`<p class="sm">Faça com <b>bateria carregada</b>, no <b>tapete oficial</b> e com os <b>anexos montados</b>. O peso dos objetos muda como o robô freia, acelera e escorrega.</p>
  <h4>Reta com carga</h4><div class="stack">${T(dots('início do programa'),blk('ctl',`espera ${I('1')} s`),blk('my',`LQR reto ${I('8')} ${I('80')}`))}</div>
  <h4>Trecho real da rota com carga</h4><p class="sm">Use o trecho do programa de missões em que o robô leva aquele objeto, na velocidade real, com LQR reto no lugar do mover.</p>
  <h4>Como ajustar</h4><ol class="st sm"><li>Rode o teste e compare com o resultado sem carga (fase 3).</li><li>Use a tabela <a href="#ajustes">“O que fazer quando…”</a> em Coeficientes para escolher <b>um</b> valor para mudar.</li><li>Mude <b>só um valor por vez</b>, salve em Coeficientes e repita o mesmo teste.</li><li>Anote na observação do resultado o que mudou (ex.: “K_TH 3,0 → 2,4”).</li></ol>`,
  testes:[{n:'Passo 9 · Reta com carga (10 largadas a 80%)',p:['Carregue os objetos da missão que essa reta leva (blocos geométricos ou carrinho).','Mesmo gabarito e fita da fase 3. Meça o desvio final (+ direita, − esquerda).'],m:'Os 10 desvios em cm'},
   {n:'Passo 9 · Trecho real com carga (5×)',p:['Rode o trecho da rota 5 vezes com o objeto.','Meça quanto o robô parou fora do ponto certo (ex.: do encaixe).'],m:'As 5 distâncias em cm'},
   {n:'Passo 9 · Ajuste de coeficiente',p:['Registre cada mudança de valor e o resultado do teste repetido depois dela.'],m:'Desvios do teste repetido em cm'}],
  crit:'Com carga: maior desvio na reta de até 1,5 cm, trecho real terminando a até 2 cm do ponto certo e nenhum ziguezague. São metas iniciais; o técnico pode ajustar pelas diretrizes.',
  fix:['Ziguezague só com carga: diminua K_TH em 30%.','Curvas largas em S: diminua K_Y.','Distância final errada com carga: aumente RAMPA ou reduza a velocidade daquele trecho.','Termina sempre do mesmo lado: siga para a fase 5 (integral).','Curvas passando do ponto com carga: a fase 6 (rumo absoluto) faz a reta seguinte corrigir a sobra.']},
 {t:'Ligar a integral',cen:'Cenário B',obj:'Eliminar o desvio que sobra sempre para o mesmo lado (um motor mais fraco, carga de um lado).',
  montar:()=>`<p class="sm"><b>Quando usar:</b> se nas 10 largadas (fase 3 ou 4) a <b>média</b> ficar longe de zero, por exemplo 0,5 cm ou mais sempre para o mesmo lado. Se o erro varia para os dois lados, a integral não ajuda.</p>
  <p class="sm">O bloco LQR reto <b>já tem</b> a integral: a parte <b>K_I × lqr_iy</b> do lqr_u. Hoje ela está desligada porque K_I = 0. Não é preciso montar nada novo.</p>
  <h4>Como ligar</h4><ol class="st sm"><li>Em <a href="#ajustes">Coeficientes</a>, na calculadora, marque <b>“Usar integral (LQI)”</b>.</li><li>A calculadora recalcula os <b>três</b> ganhos juntos (com a integral, K_Y e K_TH também mudam). Com os valores de exemplo dá cerca de K_Y 8,2, K_TH 3,0 e K_I 0,06.</li><li>Clique em <b>“Usar estes ganhos na minha equipe”</b> e salve.</li><li>Atualize os três blocos no início do programa:</li></ol>
  <div class="stack">${T(blk('var',`altera ${Dd('K_Y')} para ${I('8.2')}`),blk('var',`altera ${Dd('K_TH')} para ${I('3.0')}`),blk('var',`altera ${Dd('K_I')} para ${I('0.06')}`))}</div><p class="note">Use os números que a calculadora der para o seu robô; estes são só o exemplo.</p>`,
  testes:[{n:'Passo 10 · 10 largadas com integral',p:['Mesmo procedimento da fase 3 (ou da 4, se o problema aparece com carga).','Compare a média com a de antes: deve chegar perto de zero.'],m:'Os 10 desvios em cm'},
   {n:'Passo 10 · Ondulação',p:['Observe uma reta longa (8 rotações a 80%).','Anote se o robô ondula devagar de um lado para o outro.'],m:'Desvio final em cm'}],
  crit:'Média das 10 largadas entre −0,3 e +0,3 cm, sem ondulação, e dispersão igual ou menor que antes.',
  fix:['Começou a ondular: reduza K_I pela metade.','A média quase não mudou: na calculadora, diminua o “Peso da integral” (10 → 5) para a integral agir mais forte.','Piorou nas retas curtas: a integral precisa de distância para agir; nas retas de 1–2 rotações o efeito é pequeno, e tudo bem.']},
 {t:'Gyro turn absoluto',cen:'Cenário C',obj:'Curvas que não acumulam erro: cada reta corrige a sobra da curva anterior.',
  montar:()=>`<p class="sm">Até aqui, cada reta e cada curva zeram o giroscópio, e a sobra de uma curva vira o novo “reto”. Agora o giroscópio é zerado <b>uma vez só, na base</b>, e a variável <b>RUMO</b> guarda para onde o robô deveria apontar. Crie as variáveis <b>RUMO, ERRO, g_dir</b>.</p>
  <h4>1 · Bloco novo: Erro de rumo</h4><p class="sm"><b>Meus Blocos → Criar um Bloco → Erro de rumo</b> (sem entradas).</p><div class="stack">${B.erro()}</div>
  <h4>2 · Gyro turn absoluto (substitui o antigo)</h4><div class="stack">${B.gyro()}</div>
  <h4>3 · Mudanças no LQR reto (em vermelho)</h4><div class="stack">${T(blk('sen','definir o ângulo de guinada como 0 … ✕ apagar do LQR reto','del'),blk('var',`altera ${Dd('lqr_th')} para ${yaw} … ✕ trocar pelas 2 linhas abaixo`,'del'),blk('my','Erro de rumo','chg'),blk('var',`altera ${Dd('lqr_th')} para ${Vv('ERRO')}`,'chg'))}</div>
  <details style="margin-top:6px"><summary class="sm" style="cursor:pointer;font-weight:800;min-height:36px">Ver o LQR reto completo depois das mudanças</summary><div class="stack">${B.reto(false)}</div></details>
  <h4>4 · Início do programa: 3 blocos novos</h4><div class="stack">${T(dots('os altera de sempre (K_Y, K_TH, SINAL…)'),blk('var',`altera ${Dd('RUMO')} para ${I('0')}`,'chg'),blk('sen','definir o ângulo de guinada como 0','chg'),blk('ctl',`espera ${I('0.2')} s`,'chg'))}</div>
  <p class="note">Regra de ouro: depois do início do programa, nenhum bloco pode ter “definir o ângulo de guinada como 0”.</p>
  <h4>Teste do quadrado</h4><div class="stack">${T(dots('início do programa'),wrap('ctl',`repete ${I('4')} vezes`,blk('my',`LQR reto ${I('4')} ${I('50')}`)+blk('my',`Gyro turn ${I('90')}`)))}</div>`,
  testes:[{n:'ERRO no início de cada curva',p:['Coloque temporariamente <b>escrever (ERRO)</b> + <b>espera 1 s</b> logo depois do “Erro de rumo” do Gyro turn.','Com SINAL = 1 deve aparecer cerca de −90 nas 4 curvas.','Tire os dois blocos depois do teste.'],m:'Os 4 valores do hub'},
   {n:'Quadrado: distância final',p:['Marque a largada com fita. Faça 5 voltas.','Meça a distância da marca do robô até a marca de largada.'],m:'As 5 distâncias em cm'}],
  crit:'As 4 curvas para o lado certo (ERRO entre −93 e −87) e o robô terminando a até 3 cm da largada.',fix:['Uma curva vai pelo lado longo: falta ou está errada a correção de ±360 no Erro de rumo.','Loop roda a mais: há outra pilha de início no projeto (Limpar blocos).','Robô gira sem parar: o Erro de rumo não está dentro do “até que… repete”.']},
 {t:'LQR até objeto',cen:'Extra',obj:'Aproximar de uma montagem pelo sensor de distância, reto e parando na distância certa.',
  montar:()=>`<h4>Passo 1 · Crie primeiro o My Block</h4><ol class="st sm"><li><b>Meus Blocos → Criar um Bloco</b>.</li><li>Nome: <b>LQR até objeto</b>.</li><li>Adicione 3 entradas numéricas, nesta ordem: <b>Distancia</b>, <b>Velocidade</b>, <b>Maximo</b>. Clique OK.</li></ol>
  <div class="stack">${blk('my',`Define LQR até objeto ${Ar('Distancia')} ${Ar('Velocidade')} ${Ar('Maximo')}`,'def')}</div>
  <h4>Passo 2 · Copie o código do LQR reto</h4><ol class="st sm"><li>No <b>Define LQR reto</b>, clique com o botão direito no primeiro bloco embaixo dele (<b>A+E definir posição relativa para 0</b>) → <b>Duplicar</b>.</li><li>A pilha inteira vem junto. Encaixe embaixo do <b>Define LQR até objeto</b>.</li></ol>
  <h4>Passo 3 · Mude só os blocos com <span class="redk">contorno vermelho</span></h4><ol class="st sm">
  <li><b>Apague</b> o <b>se Rotacoes &lt; 0</b> (riscado): este bloco só anda para frente.</li>
  <li><b>lqr_alvo</b>: troque “valor absoluto de Rotacoes” por <b>Maximo</b>.</li>
  <li><b>até que</b>: troque a condição por <b>(D distância em cm &lt; Distancia) ou (lqr_s &gt; lqr_alvo)</b>, com o hexágono <b>ou</b> de Operadores.</li>
  <li><b>lqr_f</b>: troque <b>lqr_alvo − lqr_s</b> por <b>(D distância em cm) − Distancia</b>.</li>
  <li><b>Bolinhas rosa</b>: nos blocos de <b>lqr_v</b> e <b>lqr_f</b>, arraste a <b>Velocidade</b> deste Define por cima da antiga. As bolinhas do LQR reto não funcionam aqui.</li></ol>
  <div class="stack">${B.objeto()}</div><p class="note">Use “menor que”, nunca “exatamente em”: o sensor pode pular de 5 para 3 cm. Abaixo de uns 4–5 cm ele perde a leitura.</p>
  <h4>Teste</h4><div class="stack">${T(dots('início do programa'),blk('my',`LQR até objeto ${I('5')} ${I('30')} ${I('3')}`))}</div>`,
  testes:[{n:'Parada no objeto',p:['Objeto a 40 cm, 5 largadas.','Meça a distância final entre o sensor e o objeto.'],m:'As 5 distâncias finais em cm'},{n:'Sem objeto',p:['Tire o objeto e rode. O robô deve parar sozinho no Maximo (3 rotações ≈ 52 cm).'],m:'Distância andada em cm'}],
  crit:'Para a 5 ± 1 cm do objeto nas 5 largadas e respeita o Maximo sem objeto.',fix:['Para mais perto que o pedido: some 1 cm na Distancia ou reduza a Velocidade.','Para logo no começo: o sensor está vendo o chão ou um anexo. Olhe o valor de D no painel com o robô parado.']},
 {t:'Integração e robustez',cen:'Integração',obj:'Levar tudo para a rota real, no tapete oficial, com carga e com o tempo de uma partida.',
  montar:()=>`<h4>Teste de deriva do giroscópio</h4><div class="stack">${T(blk('evt','▶ quando o programa iniciar','def'),blk('sen','definir o ângulo de guinada como 0'),blk('ctl',`espera ${I('150')} s`),blk('luz',`escrever ${yaw}`))}</div>
  <p class="sm">Depois troque todos os <b>mover</b> da rota por <b>LQR reto</b> (80% em retas longas, 40–50% perto das montagens) e os encostes por sensor por <b>LQR até objeto</b>.</p>`,
  testes:[{n:'Deriva em 150 s',p:['Robô parado durante toda a espera.'],m:'O ângulo mostrado (graus)'},{n:'Rota completa (10×)',p:['Rode a rota inteira 10 vezes no tapete oficial.','Anote quantas missões cumpriu em cada rodada.'],m:'Missões cumpridas por rodada'}],
  crit:'Deriva de até ±3° em 150 s e a rota cumprindo as mesmas missões em pelo menos 8 das 10 rodadas.',fix:['Deriva maior que 3°: planejar um alinhamento em parede no meio da rota, com RUMO = 0 e guinada zerada.','Com carga o robô se comporta diferente: volte à fase 4 (ajuste com carga) e à fase 5 (integral).']},
 {t:'LQR na linha',cen:'Cenário D · opcional',op:1,obj:'Usar uma linha preta reta do tapete para medir o desvio lateral de verdade, inclusive escorregões que o giroscópio não vê.',
  montar:()=>`<div class="fix" style="margin-top:0"><b>Antes de começar:</b> precisa de um <b>sensor de cor</b> baixo (0,5 a 1 cm do tapete), na frente do robô. Hoje as 6 portas estão ocupadas (A, B, C, E, F motores; D distância): será preciso liberar uma. Os blocos usam a porta <b>C</b> como exemplo; troque pela porta real.</div>
  <p class="sm">O robô segue a <b>borda</b> de uma linha preta reta, alinhada com o RUMO. Crie as variáveis <b>PRETO, BRANCO, LARG, LADO</b>.</p>
  <h4>Calibração do sensor</h4><div class="stack">${T(blk('evt','▶ quando o programa iniciar','def'),blk('ctl',`espera ${I('3')} s`),blk('luz',`escrever ${Se(`${Dd('C')} luz refletida`)}`))}</div>
  <p class="sm">Rode com o sensor em cima do preto (anote em PRETO) e depois do branco (BRANCO). Comece com <b>LARG = 1,2</b> (largura da faixa de transição, em cm) e <b>LADO = 1</b>.</p>
  <h4>Passo 1 · Crie o My Block</h4><p class="sm"><b>Meus Blocos → Criar um Bloco</b> → <b>LQR na linha</b>, com entradas <b>Rotacoes</b> e <b>Velocidade</b>.</p>
  <h4>Passo 2 · Copie o LQR reto e mude os blocos com <span class="redk">contorno vermelho</span></h4>
  <p class="sm">A única mudança de lógica é o <b>lqr_y</b>: em vez de estimar o desvio pelo seno do ângulo, ele passa a ser <b>medido</b> pelo sensor. Os outros blocos marcados só precisam da troca das bolinhas rosa (Rotacoes e Velocidade deste Define).</p>
  <div class="stack">${B.linha()}</div>`,
  testes:[{n:'Calibração PRETO/BRANCO',p:['Leia o sensor 3 vezes em cima do preto e 3 em cima do branco.','A diferença BRANCO − PRETO deve ser maior que 40.'],m:'PRETO; BRANCO'},
   {n:'Sinal do LADO',p:['Coloque o robô 1 cm ao lado da borda, alinhado com a linha, e rode LQR na linha 4 50.','Se ele se afastar da borda, troque LADO para −1.'],m:'Distância final até a borda em cm'},
   {n:'Escorregão',p:['O teste que o LQR reto não resolvia: no meio do caminho, empurre a traseira de lado, arrastando os pneus.','Meça no fim a distância entre o sensor e a borda. 5 largadas.'],m:'As 5 distâncias em cm'}],
  crit:'Volta para a borda depois do escorregão e termina a até 0,5 cm dela nas 5 largadas.',fix:['Ziguezague: a medida do sensor é mais “nervosa” que a estimativa. Reduza K_Y em 30%.','Não volta: confira LADO e se PRETO e BRANCO não estão invertidos.','Perde a linha: o empurrão passou da faixa de transição. O sensor só mede cerca de ±LARG/2 em volta da borda.','Só funciona em linhas retas, alinhadas com o RUMO: em curvas, o termo do ângulo atrapalha.']},
 {t:'O mesmo LQR em Python',cen:'Cenário E · opcional',op:1,obj:'Rodar os três blocos em Python, com giroscópio em décimos de grau e loop mais rápido.',
  montar:()=>`<p class="sm">No SPIKE App 3, crie um projeto em <b>Python</b>. O código já vem com os valores da sua equipe. Ele traz <b>lqr_reto</b>, <b>gyro_turn</b> (rumo absoluto) e <b>lqr_ate_objeto</b>, com a mesma lógica dos blocos.</p>
  <h4>Teste do SINAL em Python</h4><p class="note">Em Python o sinal da guinada pode ser o contrário dos blocos: refaça o teste.</p><div class="pyw"><button class="small gold" type="button" data-copy="pySinal">Copiar teste</button><pre>${esc(PYS)}</pre></div>
  <h4>Programa LQR em Python</h4><div class="pyw"><button class="small gold" type="button" data-copy="py">Copiar código</button><pre>${esc(pyCode())}</pre></div>
  <p class="note">Confira na fase 1 os graus/s do motor a 100% e coloque em VMAX. Na simulação, a resolução de 0,1° reduz o desvio final de cerca de 1 cm para poucos milímetros; os testes desta fase confirmam isso no robô.</p>`,
  testes:[{n:'SINAL em Python',p:['Rode o teste e gire o robô para a direita.','Valores positivos no console → SINAL = 1. Negativos → SINAL = −1.'],m:'Um valor do console depois de girar'},
   {n:'Período do loop (Python)',p:['Rode o programa: o console mostra “periodo do loop (ms)”.'],m:'O período em ms'},
   {n:'10 largadas · Python',p:['Mesmo procedimento da fase 3, com lqr_reto(8, 50) em Python.'],m:'Os 10 desvios em cm'}],
  crit:'Dispersão e maior desvio menores que os do LQR em blocos na fase 3, com as curvas do quadrado no sentido certo.',fix:['Robô gira para o lado errado: troque o SINAL do Python.','Anda devagar ou rápido demais: ajuste VMAX.','Erro de import: confira se o projeto é do SPIKE App 3 (Python), não do 2.']}
];
const PYS=(document.getElementById('pySinal')||{}).textContent||'';
function pyCode(){const v=vals();return ((document.getElementById('pyCode')||{}).textContent||'').replace(/@(\w+)@/g,(m,k)=>k in v?String(v[k]):m)}

/* ================= estatística ================= */
const parseNums=s=>(String(s).match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>parseFloat(x.replace(',','.'))).filter(Number.isFinite);
function stats(a){if(!a.length)return null;const n=a.length,m=a.reduce((s,x)=>s+x,0)/n,sd=n>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(n-1)):0;return{n,m,sd,max:Math.max(...a.map(Math.abs))}}
const statTxt=st=>st?`${st.n} medidas · média ${nf(st.m,2)} · desvio padrão ${nf(st.sd,2)} · maior |valor| ${nf(st.max,2)}`:'sem números';

/* ================= render: equipes / cabeçalho ================= */
function renderTeams(){
 $('teams').innerHTML=TEAMS.map(t=>`<button type="button" class="team" data-t="${t.id}" aria-pressed="${t.id==team}"><img src="${t.img}" alt="">${esc(t.nome)}</button>`).join('');
 $('teamHint').innerHTML=team?`Registrando como <b>${esc(teamName(team))}</b>. Troque a equipe no topo da página.`:'<b>Escolha sua equipe no topo da página</b> antes de registrar resultados.';
}
$('teams').addEventListener('click',e=>{const b=e.target.closest('.team');if(!b)return;team=b.dataset.t;try{localStorage.setItem('lqr-team',team)}catch(_){}renderTeams();renderFases();renderVals();renderQuadro()});
function renderWho(){const w=$('who'),b=$('bLogin');
 document.querySelectorAll('.coach').forEach(el=>el.hidden=!canEdit);
 if(fbMissing){w.textContent='Banco de dados não configurado (veja o README)';b.hidden=true;return}
 if(!db){w.textContent='Conectando…';b.hidden=true;return}
 b.hidden=false;b.textContent=user?'Sair':'Entrar';
 w.textContent=user?(canEdit?'Técnico · ':'Aluno · ')+(user.displayName||user.email||''):'Visitante · entre para registrar';
 $('centralIntro').textContent=canEdit?'Você está como técnico: publique diretrizes e versões de código, ajuste os valores padrão e acompanhe os resultados.':user?'Diretrizes e códigos publicados pelo técnico. Registre os testes na Trilha.':'Diretrizes e códigos publicados pelo técnico. Entre com sua conta para ver os resultados registrados.';
}

/* ================= render: fases ================= */
function progresso(eq,i){const r=S.resultados.filter(x=>x.equipe==eq&&x.fase==i);if(r.some(x=>x.resultado=='Aprovado'||x.resultado=='Feito'))return'ok';return r.length?'run':'no'}
const pillP=s=>s=='ok'?'<span class="pill p-ok">Aprovada</span>':s=='run'?'<span class="pill p-run">Em teste</span>':'<span class="pill p-no">Pendente</span>';
function verOpts(i,sel){const cs=S.codigos.filter(c=>c.status!='Descartado'&&(c.fase==null||c.fase==i||c.fase===''));return '<option value="">Versão padrão da trilha</option>'+cs.map(c=>`<option value="${esc(c.id)}" ${c.id==sel?'selected':''}>${esc(c.titulo)} · v${esc(c.versao)}</option>`).join('')}
function renderFases(){
 const open=new Set([...document.querySelectorAll('details.fase[open]')].map(d=>d.dataset.i));
 if(!open.size&&!renderFases.done)open.add('0');renderFases.done=1;
 $('fases').innerHTML=F.map((f,i)=>{const st=team?progresso(team,i):'no';const mine=S.resultados.filter(r=>r.fase==i&&(!team||r.equipe==team)).slice(0,6);
 return `<details class="fase" data-i="${i}" id="fase-${i}" ${open.has(String(i))?'open':''}><summary><span class="num">${i}</span><span><h3 style="margin:0">${esc(f.t)}<span class="cen ${f.op?'op':''}">${esc(f.cen||'')}</span></h3><span class="sm mut">${esc(f.obj)}</span></span>${pillP(st)}</summary>
 <div class="fbody"><div>${f.montar()}</div><div>
 ${f.testes.map(t=>`<h4>Teste · ${esc(t.n)}</h4><ol class="st">${t.p.map(x=>`<li>${x}</li>`).join('')}</ol>${t.m?`<p class="note">Registrar: ${esc(t.m)}</p>`:''}`).join('')}
 <div class="crit"><b>Critério para passar:</b> ${esc(f.crit)}</div>
 <div class="fix"><b>Se não passar:</b><ul style="margin:4px 0;padding-left:18px">${f.fix.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <form class="f fres" data-i="${i}"><b>Registrar resultado${team?' · '+esc(teamName(team)):''}</b>
 <div class="row2"><label class="l">Teste<select name="teste">${f.testes.map(t=>`<option>${esc(t.n)}</option>`).join('')}</select></label><label class="l">Versão do código<select name="versao">${verOpts(i)}</select></label></div>
 ${f.semMedida?'':'<label class="l">Medidas<input name="medidas" placeholder="Separe por ponto e vírgula: 0,5; -1; 0" maxlength="400"></label>'}
 <div class="row2"><label class="l">${f.semMedida?'A ação foi feita?':'Resultado'}<select name="resultado">${f.semMedida?'<option>Feito</option><option>Não feito</option>':'<option>Aprovado</option><option>Repetir</option><option>Reprovado</option>'}</select></label><label class="l">Observação<input name="obs" maxlength="300" placeholder="Tapete, velocidade, o que ajustou…"></label></div>
 <button type="submit">Salvar resultado</button><span class="msg"></span></form>
 ${mine.length?`<h4>Últimos registros</h4><div class="board">${mine.map(resItem).join('')}</div>`:''}
 </div></div></details>`}).join('');
}
function resItem(r){return `<div class="item"><b>${esc(teamName(r.equipe))}</b> · ${esc(r.teste)} · ${r.resultado=='Aprovado'||r.resultado=='Feito'?`<span class="pill p-ok">${esc(r.resultado)}</span>`:r.resultado=='Reprovado'||r.resultado=='Não feito'?`<span class="pill p-bad">${esc(r.resultado)}</span>`:'<span class="pill p-run">Repetir</span>'}
 <div class="meta">${r.autorNome?esc(r.autorNome)+' · ':''}${(r.medidas||[]).length?esc(statTxt(stats(r.medidas)))+' · ':''}${r.versaoNome?esc(r.versaoNome)+' · ':''}${new Date(r.criado||0).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</div>${r.obs?`<div class="sm">${esc(r.obs)}</div>`:''}</div>`}
$('fases').addEventListener('submit',async e=>{const f=e.target.closest('form.fres');if(!f)return;e.preventDefault();const m=f.querySelector('.msg');
 if(!team){m.textContent='Escolha sua equipe no topo da página.';return}
 if(!db){m.textContent='Sem conexão com o banco de dados.';return}
 if(!uid){m.textContent='Entre com sua conta (botão Entrar, no topo) para registrar.';return}
 const i=+f.dataset.i,fd=new FormData(f),vid=fd.get('versao'),c=S.codigos.find(x=>x.id==vid);
 const doc={equipe:team,fase:i,teste:String(fd.get('teste')),medidas:parseNums(fd.get('medidas')||''),resultado:String(fd.get('resultado')),obs:String(fd.get('obs')||'').slice(0,300),versao:vid||'',versaoNome:c?`${c.titulo} v${c.versao}`:'',autor:uid||'',autorNome:String((user&&(user.displayName||(user.email||'').split('@')[0]))||'').slice(0,60),criado:Date.now()};
 m.textContent='Salvando…';
 try{await db.collection('resultados').add(doc);f.reset();m.textContent='';toast('Resultado salvo para '+teamName(team))}catch(err){m.textContent=err&&err.code=='invalid_argument'?'Sem permissão para registrar. Saia e entre de novo.':'Não foi possível salvar agora. Tente de novo.'}
});

document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;const txt=b.dataset.copy=='py'?pyCode():PYS;try{await navigator.clipboard.writeText(txt);toast('Código copiado')}catch(err){toast('Selecione o código e copie manualmente')}});
/* ================= quadro do técnico (na trilha) ================= */
function renderQuadro(){
 const ds=S.diretrizes.filter(d=>d.status!='Concluída'&&(!team||!d.equipes||!d.equipes.length||d.equipes.includes(team)));
 const cs=S.codigos.filter(c=>c.status=='Em teste');
 if(!ds.length&&!cs.length){$('quadro').innerHTML='';return}
 $('quadro').innerHTML=`<div class="card" style="border-color:var(--ouro);margin:10px 0 18px"><h3>Quadro do técnico</h3><div class="grid2">
 <div><b class="sm">Diretrizes abertas${team?' para '+esc(teamName(team)):''}</b><div class="board" style="margin-top:6px">${ds.map(dirItem).join('')||'<p class="sm mut">Nenhuma.</p>'}</div></div>
 <div><b class="sm">Códigos para testar</b><div class="board" style="margin-top:6px">${cs.map(c=>codItem(c,false)).join('')||'<p class="sm mut">Nenhum.</p>'}</div></div></div></div>`;
}
const faseNome=i=>i===''||i==null?'Geral':`Fase ${i} · ${F[i]?F[i].t:''}`;
function dirItem(d){return `<div class="item"><b>${esc(d.titulo)}</b> ${d.status=='Concluída'?'<span class="pill p-ok">Concluída</span>':'<span class="pill p-run">Aberta</span>'}
 <div class="meta">${esc(faseNome(d.fase))} · ${d.equipes&&d.equipes.length?esc(d.equipes.map(teamName).join(', ')):'Todas as equipes'}${d.prazo?' · até '+esc(new Date(d.prazo+'T12:00').toLocaleDateString('pt-BR')):''}</div>
 ${d.descricao?`<div class="sm" style="white-space:pre-wrap;margin-top:4px">${esc(d.descricao)}</div>`:''}
 ${canEdit?`<div style="margin-top:8px;display:flex;gap:6px"><button class="small ghost" type="button" data-dir="${esc(d.id)}" data-a="toggle">${d.status=='Concluída'?'Reabrir':'Marcar concluída'}</button><button class="small ghost" type="button" data-dir="${esc(d.id)}" data-a="del">Excluir</button></div>`:''}</div>`}
function codItem(c,full=true){const sit=c.status=='Aprovado'?'p-ok':c.status=='Descartado'?'p-bad':'p-run';const n=S.resultados.filter(r=>r.versao==c.id);
 return `<div class="item"><b>${esc(c.titulo)}</b> · v${esc(c.versao)} <span class="pill ${sit}">${esc(c.status)}</span>
 <div class="meta">${esc(faseNome(c.fase))} · ${n.length} teste(s) registrado(s)${n.length?' · '+n.filter(r=>r.resultado=='Aprovado').length+' aprovado(s)':''}</div>
 ${c.descricao?`<div class="sm" style="white-space:pre-wrap;margin-top:4px">${esc(c.descricao)}</div>`:''}
 ${c.codigo?`<details style="margin-top:6px"><summary class="sm" style="cursor:pointer;font-weight:800;min-height:32px">Ver blocos</summary><pre>${esc(c.codigo)}</pre></details>`:''}
 ${full&&canEdit?`<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${['Em teste','Aprovado','Descartado'].filter(s=>s!=c.status).map(s=>`<button class="small ghost" type="button" data-cod="${esc(c.id)}" data-s="${s}">${s=='Em teste'?'Voltar para teste':s=='Aprovado'?'Aprovar':'Descartar'}</button>`).join('')}<button class="small ghost" type="button" data-cod="${esc(c.id)}" data-s="del">Excluir</button></div>`:''}</div>`}

/* ================= coeficientes ================= */
function renderVals(){
 const v=vals(),own=team&&S.equipes[team],ae=document.activeElement;
 $('setupBlk').innerHTML=B.setup(v);
 const busyV=ae&&$('fVals').contains(ae),busyP=ae&&$('fPad').contains(ae);
 $('valsNote').textContent=!team?'Escolha sua equipe no topo para salvar valores próprios. Mostrando os padrões do técnico.':own?`Valores salvos pela equipe ${teamName(team)}.`:`${teamName(team)} ainda usa os valores padrão do técnico.`;
 if(!busyV)$('fVals').innerHTML=VKEYS.map(([k,l])=>`<div class="f2"><label for="val-${k}">${l}</label><input id="val-${k}" name="${k}" type="number" step="any" value="${esc(v[k])}"></div>`).join('')+`<div><button type="submit">Salvar para ${esc(team?teamName(team):'minha equipe')}</button> <span class="msg" id="mVals"></span></div>`;
 const p=Object.assign({},PAD,S.ganhos||{});
 if(!busyP)$('fPad').innerHTML=VKEYS.map(([k,l])=>`<div class="f2"><label for="pad-${k}">${l}</label><input id="pad-${k}" name="${k}" type="number" step="any" value="${esc(p[k])}"></div>`).join('')+'<div><button type="submit">Salvar padrão</button> <span class="msg" id="mPad"></span></div>';
}
function readForm(f){const o={};for(const [k] of VKEYS){const x=parseFloat(String(f.elements[k].value).replace(',','.'));if(!Number.isFinite(x))return null;o[k]=x}return o}
$('fVals').addEventListener('submit',async e=>{e.preventDefault();const m=$('mVals');if(!team){m.textContent='Escolha a equipe no topo.';return}if(!db){m.textContent='Sem conexão com o banco de dados.';return}if(!uid){m.textContent='Entre com sua conta (botão Entrar) para salvar.';return}
 const o=readForm(e.target);if(!o){m.textContent='Preencha todos os campos com números.';return}
 try{await db.doc('equipes/'+team).set(Object.assign(o,{atualizado:Date.now(),autor:uid||''}));m.textContent='Salvo.';toast('Valores salvos')}catch(err){m.textContent='Não foi possível salvar (permissão ou conexão).'}});
$('fPad').addEventListener('submit',async e=>{e.preventDefault();const m=$('mPad');const o=readForm(e.target);if(!o){m.textContent='Preencha todos os campos.';return}
 try{await db.doc('config/ganhos').set(Object.assign(o,{atualizado:Date.now()}));m.textContent='Salvo.';toast('Padrão atualizado')}catch(err){m.textContent='Não foi possível salvar.'}});

/* ================= calculadora LQR ================= */
const mm=(A,Bm)=>A.map(r=>Bm[0].map((_,j)=>r.reduce((s,a,k)=>s+a*Bm[k][j],0)));const tr=A=>A[0].map((_,j)=>A.map(r=>r[j]));
const add=(A,Bm,s=1)=>A.map((r,i)=>r.map((a,j)=>a+s*Bm[i][j]));const sc=(A,s)=>A.map(r=>r.map(a=>a*s));const eye=n=>[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>+(i==j)));
function lqr(p){const kv=p.vmax/100*p.cm/360,V=p.vel*kv,g=2*kv/p.b*180/Math.PI,n=p.integ?3:2;
 const A=eye(n).map(r=>r.map(()=>0)),Bm=[...Array(n)].map(()=>[0]);A[0][1]=V*Math.PI/180;Bm[1][0]=g;if(p.integ)A[2][0]=1;
 const Q=eye(n);Q[0][0]=1/p.ymax**2;Q[1][1]=1/p.thmax**2;if(p.integ)Q[2][2]=1/p.imax**2;const R=1/p.umax**2,dt=p.dt,A2=mm(A,A);
 const Ad=add(add(eye(n),sc(A,dt)),sc(A2,dt*dt/2)),Bd=mm(add(add(sc(eye(n),dt),sc(A,dt*dt/2)),sc(A2,dt**3/6)),Bm);let P=Q,K=[[0,0,0]];
 for(let i=0;i<2500;i++){const BtP=mm(tr(Bd),P),s=R+mm(BtP,Bd)[0][0];K=sc(mm(BtP,Ad),1/s);P=add(Q,add(mm(mm(tr(Ad),P),Ad),mm(mm(tr(Ad),tr(BtP)),K),-1))}
 return{KY:K[0][0],KT:K[0][1],KI:p.integ?K[0][2]/V:0,kv}}
function simRun(o){const p=Object.assign({cm:17.5,b:14,vmax:1000,dt:0.0133,vel:50,dist:150,th0:0,bias:1,res:1,KY:6.9,KT:3,KI:0,mode:2,pushAt:-1,pushTh:0,sample:0.04},o);
 const kv=p.vmax/100*p.cm/360,pts=[];let x=0,y=0,th=p.th0,pL=0,pR=0,s=0,sa=0,yh=0,iy=0,t=0,pushed=false,ts=0;
 while(s<p.dist&&t<40){s=(pL+pR)/2*p.cm/360;const ds=s-sa;sa=s;if(!pushed&&p.pushAt>=0&&s>=p.pushAt){th+=p.pushTh;pushed=true}
  const thm=Math.round(th/p.res)*p.res;yh+=ds*Math.sin(thm*Math.PI/180);iy+=yh*ds;
  let u=p.mode==0?0:p.mode==1?p.KT*thm:p.KY*yh+p.KT*thm+p.KI*iy;u=Math.max(-25,Math.min(25,u));
  let v=p.vel;if(s<8)v=20+(p.vel-20)*s/8;const f=20+(p.vel-20)*(p.dist-s)/8;if(p.dist-s<8&&f<v)v=f;
  const L=v-u,Rc=v+u,R=Rc*(1-p.bias/100);pL+=L*p.vmax/100*p.dt;pR+=Rc*p.vmax/100*p.dt;
  const vl=(L+R)/2*kv,om=(L-R)*kv/p.b*180/Math.PI;x+=vl*Math.cos(th*Math.PI/180)*p.dt;y+=vl*Math.sin(th*Math.PI/180)*p.dt;th+=om*p.dt;t+=p.dt;
  if(t>=ts){pts.push({t,x,y,th,u});ts+=p.sample}}
 pts.push({t,x,y,th,u:0});return pts}
const CIN=[['cm','cm por rotação',17.5,.1],['b','Bitola (cm entre rodas)',14,.5],['vmax','Graus/s do motor a 100%',1000,10],['dt','Período do loop (s)',0.0133,.001],['vel','Velocidade (%)',50,5],['ymax','Desvio lateral tolerado (cm)',2,.5],['thmax','Erro de ângulo tolerado (°)',5,.5],['umax','Correção máxima (%)',15,1],['imax','Peso da integral (cm·s)',10,1],['th0','Simulação: largada torta (°)',2,.5],['bias','Simulação: roda direita anda menos (%)',1,.5]];
$('calcIn').innerHTML='<p class="note" style="margin-top:0">Não sabe de onde vem um valor? Clique em <b>como obter</b> ao lado dele.</p>'+CIN.map(([k,l,v,s])=>`<div class="f2"><label for="c-${k}">${l} <button type="button" class="ajuda" data-guia="${k}">como obter</button></label><input id="c-${k}" type="number" step="${s}" value="${v}"></div>`).join('')+'<label class="check" style="margin-top:6px"><label><input type="checkbox" id="c-integ"> Usar integral (LQI)</label></label> <button type="button" class="ajuda" data-guia="integ">quando marcar?</button>';
document.addEventListener('click',e=>{const b=e.target.closest('[data-guia]');if(!b)return;const d=document.getElementById('g-'+b.dataset.guia);if(!d)return;d.open=true;d.scrollIntoView({behavior:'smooth',block:'center'});d.classList.add('pisca');setTimeout(()=>d.classList.remove('pisca'),1600)});
const SER=[{n:'Mover comum',c:'#8b8f9c',d:'6 5'},{n:'Só giroscópio',c:'var(--mot)'},{n:'LQR',c:'var(--mag)'}];let res=[],G=null;
function calc(){const p={};for(const [k,,d] of CIN){const v=parseFloat($('c-'+k).value);p[k]=Number.isFinite(v)&&(v!==0||k=='th0'||k=='bias')?v:d}
 p.integ=$('c-integ').checked;p.dt=Math.min(.2,Math.max(.002,p.dt));p.dist=150;G=lqr(p);
 $('oKY').textContent=nf(G.KY,2);$('oKT').textContent=nf(G.KT,2);$('oKI').textContent=G.KI?nf(G.KI,3):'0';
 res=[0,1,2].map(m=>simRun(Object.assign({},p,{mode:m,KY:G.KY,KT:G.KT,KI:G.KI})));
 $('leg').innerHTML=SER.map((s,i)=>`<span><i style="background:${s.c}"></i>${s.n}: termina ${res[i].at(-1).y>=0?'+':''}${nf(res[i].at(-1).y,1)} cm</span>`).join('');drawSim()}
const svg=$('sim');
function drawSim(){const W=svg.clientWidth,H=svg.clientHeight;if(!W||!res.length)return;const pl=W<520?34:48,pr=12,pt=14,pb=28;
 const xm=Math.max(...res.map(r=>r.at(-1).x),10),ym=Math.max(1,...res.flatMap(r=>r.map(q=>Math.abs(q.y))))*1.15;
 const X=v=>pl+v/xm*(W-pl-pr),Y=v=>pt+(H-pt-pb)/2-v/ym*(H-pt-pb)/2;const st=ym>12?5:ym>6?2:ym>2.5?1:.5;let g='';
 for(let v=-Math.floor(ym/st)*st;v<=ym;v+=st){g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity="${v?.1:.35}"/>`;g+=`<text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${v>0?'+':''}${+v.toFixed(1)}</text>`}
 for(let v=0;v<=xm;v+=50)g+=`<text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">${v} cm</text>`;
 res.forEach((r,i)=>{let d='';r.forEach((q,k)=>d+=(k?'L':'M')+X(q.x).toFixed(1)+','+Y(q.y).toFixed(1));g+=`<path d="${d}" fill="none" stroke="${SER[i].c}" stroke-width="${i==2?4:3}" ${SER[i].d?`stroke-dasharray="${SER[i].d}"`:''} stroke-linecap="round"/>`});
 svg.innerHTML=`<g style="color:var(--ink)">${g}</g>`}
const roSim=new ResizeObserver(drawSim);roSim.observe(svg);
$('calcIn').addEventListener('input',calc);calc();
$('bAplicar').addEventListener('click',()=>{if(!G)return;const r=n=>Math.round(n*100)/100;
 const set1=(k,v)=>{const el=document.getElementById('val-'+k);if(el)el.value=v};set1('K_Y',r(G.KY));set1('K_TH',r(G.KT));set1('K_I',Math.round(G.KI*1000)/1000);
 $('mAplicar').textContent='Copiado para o formulário acima. Clique em “Salvar” para gravar.';$('fVals').scrollIntoView({behavior:'smooth',block:'center'})});

/* ================= vídeo animado ================= */
const cv=$('cv'),cx=cv.getContext('2d');
const P={none:simRun({mode:0,th0:2,bias:0.2,vel:50,dist:150}),push1:simRun({mode:1,th0:0,bias:0.2,pushAt:60,pushTh:12}),push2:simRun({mode:2,th0:0,bias:0.2,pushAt:60,pushTh:12}),pushN:simRun({mode:0,th0:0,bias:0.2,pushAt:60,pushTh:12})};
const SC=[
 {t:'O desafio',d:9,cap:'No tapete, 1 ou 2 centímetros decidem se a peça encaixa. A pergunta é: o robô sabe que saiu da linha?',voz:'No tapete de missões, um ou dois centímetros decidem se a peça encaixa ou não. A pergunta deste vídeo é simples: o robô sabe quando saiu da linha?'},
 {t:'Mover comum',d:13,cap:'O mover só sincroniza as rodas. Largada 2° torta e um pneu um pouco diferente viram centímetros de erro no fim da reta.',voz:'O bloco mover só mantém as duas rodas sincronizadas. Ele não sabe para onde o robô aponta. Uma largada dois graus torta e um pneu um pouco diferente viram centímetros de erro no fim da reta.'},
 {t:'Só giroscópio (P / PID)',d:14,cap:'Com o giroscópio, o robô endireita depois do empurrão… mas segue paralelo, ao lado da linha. Ele corrigiu o ângulo, não a posição.',voz:'Com um controle só pelo giroscópio, como um P ou um PID, o robô endireita depois do empurrão. Mas repare: ele segue paralelo, ao lado da linha. Ele corrigiu o ângulo, não a posição.'},
 {t:'LQR: ângulo + posição',d:15,cap:'O LQR olha o ângulo θ e o desvio lateral y ao mesmo tempo: u = K_Y·y + K_TH·θ. Depois do empurrão ele volta para a linha original.',voz:'O LQR olha duas coisas ao mesmo tempo: o ângulo, pelo giroscópio, e o desvio lateral, calculado com os encoders. A correção é K Y vezes o desvio mais K T H vezes o ângulo. Depois do empurrão, ele volta para a linha original.'},
 {t:'Os três lado a lado',d:13,cap:'Mesmo empurrão de 12° no meio da reta. Só o LQR termina em cima da linha.',voz:'Aqui estão os três com o mesmo empurrão de doze graus no meio da reta. O mover segue torto, o giroscópio fica paralelo, e só o LQR termina em cima da linha.'},
 {t:'Rumo absoluto',d:16,cap:'Com o giroscópio zerado a cada curva, 3° de sobra por curva se acumulam. Com RUMO, cada reta corrige a curva anterior e o quadrado fecha.',voz:'Nas curvas, se o giroscópio é zerado a cada curva, a sobra de cada uma se acumula. Com o rumo absoluto, o robô lembra para onde deveria apontar desde a base, e cada reta corrige a sobra da curva anterior. O quadrado fecha.'},
 {t:'LQR até objeto',d:14,cap:'“Exatamente em 4 cm” pode nunca acontecer se a leitura pular. O LQR até objeto anda reto, freia perto e para em “menor que 5 cm”.',voz:'Para encostar numa montagem, esperar exatamente quatro centímetros é arriscado: a leitura do sensor pode pular de cinco para três. O LQR até objeto anda reto, freia nos últimos centímetros e para quando a distância fica menor que cinco.'},
 {t:'O resultado',d:11,cap:'Nos nossos testes: maior desvio caiu de 5,5 cm para 1,0 cm em 140 cm. Agora é a sua vez: siga a trilha.',voz:'Nos testes da equipe, o maior desvio em cento e quarenta centímetros caiu de cinco vírgula cinco para um centímetro. Agora é a sua vez: siga a trilha de implementação.'}];
const TOT=SC.reduce((s,x)=>s+x.d,0);const starts=[];{let a=0;for(const s of SC){starts.push(a);a+=s.d}}
let vt=0,playing=false,last=0,voz=false,tts=null,curScene=-1,falando=-1;
let ftok=0;function falar(si){if(!(playing&&voz&&tts))return;falando=si;const k=++ftok;const done=()=>{if(ftok==k)falando=-1};tts.speak(SC[si].voz,{language:'pt-BR'}).then(done,done)}
$('chap').innerHTML=SC.map((s,i)=>`<button type="button" data-s="${i}">${i+1}. ${esc(s.t)}</button>`).join('');
$('prog').innerHTML='<i id="progI"></i>'+starts.slice(1).map(a=>`<b style="left:${a/TOT*100}%"></b>`).join('');
function fit(){const r=cv.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,r.width*d);cv.height=Math.max(1,r.height*d);cx.setTransform(d,0,0,d,0,0);draw()}
const roCv=new ResizeObserver(fit);roCv.observe(cv);
const at=(arr,f)=>{const i=Math.min(arr.length-1,Math.max(0,Math.floor(f*(arr.length-1))));return arr[i]};
const ease=x=>x<0?0:x>1?1:x<.5?2*x*x:1-(-2*x+2)**2/2;
function robot(x,y,th,col,sz=1){cx.save();cx.translate(x,y);cx.rotate(th*Math.PI/180);const w=34*sz,h=28*sz;cx.fillStyle='rgba(0,0,0,.25)';cx.fillRect(-w/2+3,-h/2+4,w,h);
 cx.fillStyle=col;cx.beginPath();cx.roundRect?cx.roundRect(-w/2,-h/2,w,h,6*sz):cx.rect(-w/2,-h/2,w,h);cx.fill();cx.fillStyle='#111';cx.fillRect(-w/2+4*sz,-h/2-4*sz,12*sz,5*sz);cx.fillRect(-w/2+4*sz,h/2-1*sz,12*sz,5*sz);
 cx.fillStyle='#f2c318';cx.beginPath();cx.moveTo(w/2-2,0);cx.lineTo(w/2-10*sz,-6*sz);cx.lineTo(w/2-10*sz,6*sz);cx.fill();cx.fillStyle='#fff';cx.fillRect(-w/2+14*sz,-6*sz,10*sz,12*sz);cx.restore()}
function mat(W,H){const gr=cx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#eadfc7');gr.addColorStop(1,'#dccfb2');cx.fillStyle=gr;cx.fillRect(0,0,W,H);cx.strokeStyle='rgba(120,90,40,.12)';cx.lineWidth=1;for(let i=0;i<W;i+=40){cx.beginPath();cx.moveTo(i,0);cx.lineTo(i,H);cx.stroke()}for(let j=0;j<H;j+=40){cx.beginPath();cx.moveTo(0,j);cx.lineTo(W,j);cx.stroke()}}
function label(txt,x,y,col='#2b0d5e',size=15,align='left'){cx.font=`800 ${size}px Nunito,sans-serif`;cx.textAlign=align;const w=cx.measureText(txt).width;const px=align=='center'?x-w/2:align=='right'?x-w:x;cx.fillStyle='rgba(255,255,255,.88)';cx.fillRect(px-6,y-size,w+12,size+8);cx.fillStyle=col;cx.fillText(txt,x,y)}
function lane(W,y0,hL,paths,f,ex,names){const mx=Math.max(.5,...paths.flatMap(p=>p.d.map(q=>Math.abs(q.y))));ex=Math.min(ex,hL*.42/mx);const x0=60,x1=W-50,sx=(x1-x0)/150;cx.strokeStyle='#2b0d5e';cx.lineWidth=3;cx.setLineDash([]);cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y0);cx.stroke();
 cx.fillStyle='rgba(43,13,94,.12)';cx.fillRect(x1,y0-hL/2,6,hL);
 paths.forEach((p,i)=>{const n=Math.max(1,Math.floor(f*(p.d.length-1)));cx.strokeStyle=p.c;cx.lineWidth=3;cx.setLineDash(p.dash||[]);cx.beginPath();for(let k=0;k<=n;k++){const q=p.d[k];const X=x0+q.x*sx,Y=y0+q.y*ex;k?cx.lineTo(X,Y):cx.moveTo(X,Y)}cx.stroke();cx.setLineDash([]);
  const q=p.d[n];robot(x0+q.x*sx,y0+q.y*ex,q.th,p.c,Math.min(1,hL/90));if(f>=1&&names)label(`${q.y>=0?'+':''}${nf(q.y,1)} cm`,x1-4,y0+q.y*ex-18,p.c,14,'right')});}
const SQ=(()=>{const L=40,mk=(over,fix)=>{const pts=[{x:0,y:0}];let h=0,x=0,y=0;for(let k=0;k<4;k++){const hs=h;for(let s=1;s<=20;s++){const hh=fix?(k*90+(hs-k*90)*Math.exp(-s/4)):hs;x+=L/20*Math.cos(hh*Math.PI/180);y+=L/20*Math.sin(hh*Math.PI/180);pts.push({x,y,h:hh})}h=fix?(k+1)*90+over*.4:hs+90+over}return pts};return{v1:mk(3,false),v2:mk(3,true)}})();
function draw(){const r=cv.getBoundingClientRect(),W=r.width,H=r.height;if(!W)return;let si=0;while(si<SC.length-1&&vt>=starts[si+1])si++;const f=(vt-starts[si])/SC[si].d;
 if(si!=curScene){curScene=si;$('cap').textContent=SC[si].cap;document.querySelectorAll('#chap button').forEach((b,i)=>b.setAttribute('aria-current',i==si));falar(si)}
 mat(W,H);const ex=Math.max(6,H/28);if(si>=1&&si<=4)label("escala lateral ampliada",W-12,H-12,"#5d5373",12,"right");
 if(si==0){cx.fillStyle='rgba(27,6,64,.82)';cx.fillRect(0,0,W,H);const g=ease(f*2);cx.globalAlpha=g;cx.fillStyle='#f2c318';cx.font=`900 italic ${Math.max(22,W/16)}px "Exo 2",sans-serif`;cx.textAlign='center';cx.fillText('LQR no robô Itabots',W/2,H*.42);
  cx.fillStyle='#fff';cx.font=`700 ${Math.max(14,W/40)}px Nunito,sans-serif`;cx.fillText('reta reta · curva certa · parada precisa',W/2,H*.42+Math.max(30,W/22));cx.globalAlpha=1;
  const x=W*.15+W*.7*ease(Math.max(0,f*1.2-.2));robot(x,H*.75,0,'#e536c9',1.2)}
 else if(si==1){lane(W,H*.5,H*.6,[{d:P.none,c:'#6b6f7c',dash:[8,6]}],ease(f*1.15),ex,true);label('Mover comum · largada 2° torta',16,30)}
 else if(si==2){lane(W,H*.5,H*.6,[{d:P.push1,c:'#3d8be6'}],ease(f*1.15),ex,true);label('Só giroscópio · empurrão de 12° no meio',16,30);if(f>.35&&f<.6)label('empurrão!',W*.45,H*.18,'#dc2626')}
 else if(si==3){const ff=ease(f*1.15);lane(W,H*.45,H*.5,[{d:P.push2,c:'#e536c9'}],ff,ex,true);label('LQR · mesmo empurrão',16,30);const q=at(P.push2,ff);
  const bx=16,by=H-62,bw=Math.min(260,W*.4);label(`θ = ${nf(q.th,1)}°`,bx+6,by,'#3d8be6',14);label(`y = ${nf(q.y,1)} cm`,bx+120,by,'#e536c9',14);cx.fillStyle='rgba(255,255,255,.85)';cx.fillRect(bx,by+12,bw,14);cx.fillStyle='#f2c318';const uw=q.u/25*bw/2;cx.fillRect(bx+bw/2+Math.min(0,uw),by+12,Math.abs(uw),14);cx.fillStyle='#2b0d5e';cx.fillRect(bx+bw/2-1,by+10,2,18);label('correção u',bx+bw+10,by+26,'#2b0d5e',13)}
 else if(si==4){const ff=ease(f*1.2);const hh=H/3.4;lane(W,H*.2,hh,[{d:P.pushN,c:'#6b6f7c',dash:[8,6]}],ff,ex*.8,true);lane(W,H*.52,hh,[{d:P.push1,c:'#3d8be6'}],ff,ex*.8,true);lane(W,H*.84,hh,[{d:P.push2,c:'#e536c9'}],ff,ex*.8,true);
  label('Mover',12,H*.2-22,'#6b6f7c',13);label('Só giroscópio',12,H*.52-22,'#3d8be6',13);label('LQR',12,H*.84-22,'#e536c9',13)}
 else if(si==5){const ff=ease(f*1.15);[[SQ.v1,'#3d8be6','Giroscópio zerado a cada curva',W*.27],[SQ.v2,'#e536c9','Rumo absoluto',W*.73]].forEach(([pts,c,t,cxp])=>{const s=Math.min(W*.4,H*.62)/46,ox=cxp-20*s,oy=H*.2;
  cx.strokeStyle='rgba(43,13,94,.35)';cx.setLineDash([5,5]);cx.strokeRect(ox,oy,40*s,40*s);cx.setLineDash([]);cx.fillStyle='#2b0d5e';cx.beginPath();cx.arc(ox,oy,5,0,7);cx.fill();
  const n=Math.max(1,Math.floor(ff*(pts.length-1)));cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();for(let k=0;k<=n;k++){const q=pts[k];k?cx.lineTo(ox+q.x*s,oy+q.y*s):cx.moveTo(ox+q.x*s,oy+q.y*s)}cx.stroke();const q=pts[n];robot(ox+q.x*s,oy+q.y*s,q.h||0,c,.8);
  label(t,cxp,H*.12,c,14,'center');if(ff>=1)label(`termina a ${nf(Math.hypot(q.x,q.y),1)} cm da largada`,cxp,H*.95,c,13,'center')})}
 else if(si==6){const ff=Math.min(1,f*1.15),x0=60,x1=W-80,sx=(x1-x0)/60;[[H*.32,'#3d8be6','Espera até “exatamente em 4 cm”',false],[H*.72,'#e536c9','LQR até objeto (menor que 5 cm)',true]].forEach(([yy,c,t,ok])=>{
  cx.fillStyle='#2b0d5e';cx.fillRect(x1,yy-40,14,80);label(t,16,yy-46,c,14);let d;
  if(!ok){d=Math.min(60,ff*1.25*60);const leit=[6,5,3];const left=60-d;if(left<7){const k=left>5?0:left>3.5?1:2;label(`leitura: ${leit[k]} cm`,x1-150,yy+58,c,13)}if(d>=60&&ff>.85)label('bateu!',x1-120,yy-30,'#dc2626',15)}
  else{const tt=ff*1.4;d=tt<.55?tt/.55*45:Math.min(55,45+(tt-.55)/.6*10);const left=60-d;label(`sensor: ${nf(left,1)} cm`,x1-150,yy+58,c,13);if(d>=55)label('parou a 5,0 cm',x1-260,yy-30,'#1f9d55',15)}
  robot(x0+d*sx-17,yy,0,c,1)})}
 else{cx.fillStyle='rgba(27,6,64,.85)';cx.fillRect(0,0,W,H);const g=ease(f*1.6);cx.globalAlpha=g;cx.textAlign='center';cx.fillStyle='#fff';cx.font=`800 ${Math.max(14,W/42)}px Nunito,sans-serif`;cx.fillText('Maior desvio em 140 cm',W/2,H*.22);
  const bw=W*.32,bh=H*.12;[['Mover comum',5.5,'#9aa0ad'],['LQR',1.0,'#e536c9']].forEach(([n,v,c],i)=>{const y=H*.34+i*(bh+H*.1);cx.fillStyle='rgba(255,255,255,.1)';cx.fillRect(W*.3,y,bw*1.3,bh);cx.fillStyle=c;cx.fillRect(W*.3,y,bw*1.3*v/5.5*g,bh);cx.fillStyle='#fff';cx.textAlign='right';cx.fillText(n,W*.28,y+bh*.68);cx.textAlign='left';cx.fillText(nf(v,1)+' cm',W*.3+bw*1.3*v/5.5*g+10,y+bh*.68)});
  cx.textAlign='center';cx.fillStyle='#f2c318';cx.font=`900 italic ${Math.max(18,W/26)}px "Exo 2",sans-serif`;cx.fillText('Agora é com a sua equipe!',W/2,H*.9);cx.globalAlpha=1}
 $('progI').style.width=(vt/TOT*100)+'%';const sct=Math.floor(vt);$('tm').textContent=`${Math.floor(sct/60)}:${String(sct%60).padStart(2,'0')} / ${Math.floor(TOT/60)}:${String(Math.round(TOT%60)).padStart(2,'0')}`}
function loop(ts){if(!playing)return;const dt=Math.min(.1,(ts-last)/1000);last=ts;let si=0;while(si<SC.length-1&&vt>=starts[si+1])si++;const fim=si<SC.length-1?starts[si+1]:TOT;let nv=vt+dt;if(voz&&falando==si&&nv>=fim-.02)nv=fim-.02;vt=nv;if(vt>=TOT){vt=TOT;setPlay(false)}draw();if(playing)requestAnimationFrame(loop)}
function setPlay(on){playing=on;$('bPlay').textContent=on?'❚❚ Pausar':vt>=TOT?'↺ Ver de novo':'▶ Assistir';$('bPlay').setAttribute('aria-label',on?'Pausar':'Reproduzir');
 if(on){if(vt>=TOT)vt=0;curScene=-1;last=performance.now();requestAnimationFrame(loop)}else{falando=-1;if(tts)try{tts.stop()}catch(e){}}}
$('bPlay').addEventListener('click',()=>setPlay(!playing));
function seek(t){vt=Math.max(0,Math.min(TOT-.01,t));curScene=-1;falando=-1;ftok++;if(tts)try{tts.stop()}catch(e){}draw()}
$('chap').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;seek(starts[+b.dataset.s]);if(!playing)setPlay(true)});
$('prog').addEventListener('click',e=>{const r=$('prog').getBoundingClientRect();seek((e.clientX-r.left)/r.width*TOT)});
$('prog').addEventListener('keydown',e=>{if(e.key=='ArrowRight')seek(vt+5);if(e.key=='ArrowLeft')seek(vt-5)});
$('bVoz').addEventListener('click',()=>{voz=!voz;$('bVoz').setAttribute('aria-pressed',voz);$('bVoz').textContent=voz?'🔊 Narração ligada':'🔈 Narração';if(!voz){falando=-1;if(tts)try{tts.stop()}catch(e){}}else if(playing)falar(curScene)});

/* ================= vídeo MP4 (narração ElevenLabs) ================= */
{const v=$('vid');if(v){const VS=[0,12.01,26.5,40.84,59.17,72.17,89.66,107.68];
 const cena=t=>{let i=0;while(i<VS.length-1&&t>=VS[i+1])i++;return i};let ult=-1;
 const marca=()=>{const i=cena(v.currentTime);if(i==ult)return;ult=i;$('cap').textContent=SC[i]?SC[i].cap:'';document.querySelectorAll('#chap button').forEach((b,k)=>b.setAttribute('aria-current',k==i))};
 v.addEventListener('timeupdate',marca);v.addEventListener('loadedmetadata',marca);marca();
 $('chap').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();v.currentTime=VS[+b.dataset.s]||0;v.play().catch(()=>{});marca()},true);
 addEventListener('hashchange',()=>{if(location.hash.slice(1)!='inicio'&&location.hash)v.pause()});}}
/* ================= central ================= */
function renderCentral(){
 const fo='<option value="">Geral</option>'+F.map((f,i)=>`<option value="${i}">Fase ${i} · ${esc(f.t)}</option>`).join('');
 for(const id of ['dFase','cFase']){const s=$(id),v=s.value;s.innerHTML=fo;s.value=v}
 if(!$('dEq').children.length)$('dEq').innerHTML=TEAMS.map(t=>`<label><input type="checkbox" value="${t.id}"> ${esc(t.nome)}</label>`).join('');
 const re=$('rEq'),rf=$('rFase'),a=re.value,b=rf.value;re.innerHTML='<option value="">Todas</option>'+TEAMS.map(t=>`<option value="${t.id}">${esc(t.nome)}</option>`).join('');re.value=a;rf.innerHTML='<option value="">Todas</option>'+F.map((f,i)=>`<option value="${i}">Fase ${i}</option>`).join('');rf.value=b;
 $('tProg').innerHTML=`<thead><tr><th>Equipe</th>${F.map((f,i)=>`<th title="${esc(f.t)}">F${i}</th>`).join('')}<th>Registros</th></tr></thead><tbody>${TEAMS.map(t=>`<tr><td><b>${esc(t.nome)}</b></td>${F.map((f,i)=>{const s=progresso(t.id,i);return `<td>${s=='ok'?'<span class="pill p-ok">✓</span>':s=='run'?'<span class="pill p-run">…</span>':'<span class="pill p-no">–</span>'}</td>`}).join('')}<td class="n">${S.resultados.filter(r=>r.equipe==t.id).length}</td></tr>`).join('')}</tbody>`;
 $('lDir').innerHTML=S.diretrizes.map(dirItem).join('')||'<p class="sm mut">Nenhuma diretriz publicada ainda.</p>';
 $('lCod').innerHTML=S.codigos.map(c=>codItem(c,true)).join('')||'<p class="sm mut">Nenhuma versão publicada ainda.</p>';
 renderRes()}
function renderRes(){const e=$('rEq').value,f=$('rFase').value;const rs=S.resultados.filter(r=>(!e||r.equipe==e)&&(f===''||r.fase==+f));
 $('tRes').innerHTML=`<thead><tr><th>Quando</th><th>Equipe</th><th>Fase · teste</th><th>Medidas</th><th>Resultado</th><th>Obs.</th>${canEdit?'<th></th>':''}</tr></thead><tbody>${rs.map(r=>{const st=stats(r.medidas||[]);return `<tr><td>${new Date(r.criado||0).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</td><td>${esc(teamName(r.equipe))}${r.autorNome?'<br><span class="note">'+esc(r.autorNome)+'</span>':''}</td><td>F${esc(r.fase)} · ${esc(r.teste)}${r.versaoNome?'<br><span class="note">'+esc(r.versaoNome)+'</span>':''}</td><td>${st?`média ${nf(st.m,2)} · máx ${nf(st.max,2)}<br><span class="note">${esc((r.medidas||[]).map(x=>nf(x,2)).join('; '))}</span>`:'–'}</td><td>${esc(r.resultado)}</td><td>${esc(r.obs)}</td>${canEdit?`<td><button class="small ghost" type="button" data-res="${esc(r.id)}">Excluir</button></td>`:''}</tr>`}).join('')||`<tr><td colspan="7" class="mut">${!uid?'Entre com sua conta para ver os resultados.':'Nenhum resultado '+(e||f!==''?'com esse filtro':'registrado ainda')+'.'}</td></tr>`}</tbody>`}
$('rEq').addEventListener('change',renderRes);$('rFase').addEventListener('change',renderRes);
$('fDir').addEventListener('submit',async e=>{e.preventDefault();const m=$('mDir');const eq=[...$('dEq').querySelectorAll('input:checked')].map(x=>x.value);const fs=$('dFase').value;
 try{m.textContent='Publicando…';await db.collection('diretrizes').add({titulo:$('dTit').value.trim().slice(0,120),fase:fs===''?'':+fs,equipes:eq,prazo:$('dPrazo').value||'',descricao:$('dDesc').value.slice(0,2000),status:'Aberta',criado:Date.now()});e.target.reset();m.textContent='';toast('Diretriz publicada')}catch(err){m.textContent='Não foi possível publicar.'}});
$('fCod').addEventListener('submit',async e=>{e.preventDefault();const m=$('mCod');const fs=$('cFase').value;
 try{m.textContent='Publicando…';await db.collection('codigos').add({titulo:$('cTit').value.trim().slice(0,80),versao:$('cVer').value.trim().slice(0,20),fase:fs===''?'':+fs,status:$('cSit').value,descricao:$('cDesc').value.slice(0,2000),codigo:$('cCode').value.slice(0,20000),criado:Date.now()});e.target.reset();m.textContent='';toast('Versão publicada')}catch(err){m.textContent='Não foi possível publicar.'}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dir],[data-cod],[data-res]');if(!b||!db)return;
 try{if(b.dataset.dir){const d=S.diretrizes.find(x=>x.id==b.dataset.dir);if(!d)return;if(b.dataset.a=='del'){if(b.dataset.ok!='1'){b.dataset.ok='1';b.textContent='Confirmar exclusão';return}await db.doc('diretrizes/'+d.id).delete()}else await db.doc('diretrizes/'+d.id).update({status:d.status=='Concluída'?'Aberta':'Concluída'})}
 else if(b.dataset.cod){const id=b.dataset.cod;if(b.dataset.s=='del'){if(b.dataset.ok!='1'){b.dataset.ok='1';b.textContent='Confirmar exclusão';return}await db.doc('codigos/'+id).delete()}else await db.doc('codigos/'+id).update({status:b.dataset.s})}
 else{if(b.dataset.ok!='1'){b.dataset.ok='1';b.textContent='Confirmar';return}await db.doc('resultados/'+b.dataset.res).delete()}}catch(err){toast('Não foi possível concluir (permissão ou conexão).')}});

/* ================= roteamento ================= */
const VIEWS=['inicio','trilha','ajustes','central'];
function route(){const h=location.hash.slice(1);const v=VIEWS.includes(h)?h:h.startsWith('fase-')?'trilha':'inicio';VIEWS.forEach(x=>$('v-'+x).classList.toggle('on',x==v));
 document.querySelectorAll('.tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')=='#'+v)&&a.setAttribute('aria-current','page'));
 if(v=='inicio')requestAnimationFrame(fit);if(v=='ajustes')requestAnimationFrame(drawSim);if(v!='inicio'&&playing)setPlay(false)}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});

/* ================= dados compartilhados ================= */
function renderAll(){renderWho();renderFases();renderQuadro();renderVals();renderCentral()}
function webTTS(){let voz=null;const pick=()=>{const vs=speechSynthesis.getVoices();voz=vs.find(v=>/pt-BR/i.test(v.lang))||vs.find(v=>/^pt/i.test(v.lang))||null};pick();try{speechSynthesis.addEventListener('voiceschanged',pick)}catch(e){}
 return{speak:t=>new Promise((res,rej)=>{speechSynthesis.cancel();const partes=String(t).match(/[^.!?:]+[.!?:]*/g)||[t];partes.forEach((p,k)=>{const u=new SpeechSynthesisUtterance(p.trim());u.lang='pt-BR';if(voz)u.voice=voz;if(k==partes.length-1)u.onend=()=>res();u.onerror=ev=>rej(ev);speechSynthesis.speak(u)})}),stop:()=>speechSynthesis.cancel()}}
let unsubRes=null;
function subRes(){if(unsubRes){unsubRes();unsubRes=null}S.resultados=[];if(!db||!uid){renderFasesSafe();renderCentral();return}
 unsubRes=db.collection('resultados').orderBy('criado','desc').limit(800).onSnapshot(s=>{S.resultados=s.docs.map(d=>Object.assign({id:d.id},d.data()));renderFasesSafe();renderCentral();renderQuadro()},()=>{toast('Não foi possível ler os resultados.')})}
function initData(){
 if('speechSynthesis' in window){tts=webTTS();$('bVoz').hidden=false}
 const go=()=>{const FB=window.FB;db=FB.db;
  const timer=setTimeout(()=>{if(!S.ganhos&&!S.codigos.length)$('who').textContent='Dados ainda não carregaram — confira a conexão'},10000);
  const listS=(k,snap)=>{S[k]=snap.docs.map(d=>Object.assign({id:d.id},d.data()));clearTimeout(timer)};
  db.doc('config/ganhos').onSnapshot(s=>{S.ganhos=s.exists?s.data():null;clearTimeout(timer);renderVals();renderFasesSafe()},()=>{});
  db.collection('equipes').onSnapshot(s=>{S.equipes={};s.docs.forEach(d=>S.equipes[d.id]=d.data());renderVals();renderFasesSafe()},()=>{});
  db.collection('diretrizes').orderBy('criado','desc').onSnapshot(s=>{listS('diretrizes',s);renderQuadro();renderCentral()},()=>{});
  db.collection('codigos').orderBy('criado','desc').onSnapshot(s=>{listS('codigos',s);renderQuadro();renderCentral();renderFasesSafe()},()=>{});
  FB.onUser(async u=>{user=u;uid=u?u.uid:null;canWrite=!!u;canEdit=u?await FB.ehTecnico(u):false;if(u)$('mLogin').hidden=true;subRes();renderAll()});
  renderAll()};
 if(!window.FIREBASE_CONFIG||!window.FIREBASE_CONFIG.apiKey){fbMissing=true;renderAll();return}
 if(window.FB)go();else{addEventListener('fb-ready',go,{once:true});addEventListener('fb-missing',()=>{fbMissing=true;renderAll()},{once:true})}
 renderAll()}
/* ================= login ================= */
const lgMsg=t=>{$('lgMsg').textContent=t};
const ERR={'auth/invalid-credential':'E-mail ou senha incorretos.','auth/wrong-password':'E-mail ou senha incorretos.','auth/user-not-found':'Não existe conta com esse e-mail. Use “Criar conta”.','auth/email-already-in-use':'Já existe conta com esse e-mail. Use “Entrar”.','auth/weak-password':'A senha precisa de pelo menos 6 caracteres.','auth/invalid-email':'E-mail inválido.','auth/popup-closed-by-user':'A janela do Google foi fechada antes de terminar.','auth/popup-blocked':'O navegador bloqueou a janela do Google. Permita pop-ups para este site.','auth/unauthorized-domain':'Este endereço ainda não está autorizado no Firebase (README, passo 4).','auth/operation-not-allowed':'Esse tipo de login não está ativado no Firebase (README, passo 3).','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos.'};
const errTxt=e=>ERR[e&&e.code]||'Não foi possível entrar agora. Tente de novo.';
$('bLogin').addEventListener('click',()=>{if(!window.FB)return;if(user){window.FB.sair();toast('Você saiu');return}lgMsg('');$('mLogin').hidden=false;$('lgGoogle').focus()});
$('lgFechar').addEventListener('click',()=>{$('mLogin').hidden=true});
$('mLogin').addEventListener('keydown',e=>{if(e.key=='Escape')$('mLogin').hidden=true});
$('lgGoogle').addEventListener('click',async()=>{lgMsg('');try{await window.FB.google()}catch(e){lgMsg(errTxt(e))}});
$('fLogin').addEventListener('submit',async e=>{e.preventDefault();const a=e.submitter&&e.submitter.dataset.a||'entrar',em=$('lgEmail').value.trim(),se=$('lgSenha').value;lgMsg(a=='criar'?'Criando conta…':'Entrando…');
 try{if(a=='criar')await window.FB.criar(em,se,$('lgNome').value.trim().slice(0,60));else await window.FB.entrar(em,se);lgMsg('');e.target.reset()}catch(err){lgMsg(errTxt(err))}});
$('lgEsqueci').addEventListener('click',async()=>{const em=$('lgEmail').value.trim();if(!em){lgMsg('Escreva seu e-mail no campo acima.');return}try{await window.FB.esqueci(em);lgMsg('Enviamos um e-mail para criar uma nova senha.')}catch(e){lgMsg(errTxt(e))}});
$('bSeed').addEventListener('click',async()=>{const m=$('mSeed');if(!db||!canEdit||!window.SEED)return;m.textContent='Carregando…';let n=0;
 try{for(const [p,d] of Object.entries(window.SEED)){const r=db.doc(p);if((await r.get()).exists)continue;await r.set(d);n++}m.textContent=n?`${n} item(ns) carregado(s).`:'Os dados iniciais já estavam carregados.'}catch(e){m.textContent='Não foi possível carregar (confira se seu e-mail está em “admins”).'}});
function renderFasesSafe(){const a=document.activeElement;if(a&&a.closest&&a.closest('form.fres')){clearTimeout(renderFasesSafe.t);renderFasesSafe.t=setTimeout(renderFasesSafe,1500);return}renderFases()}

renderTeams();route();renderAll();draw();initData();
}
