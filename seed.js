// Dados iniciais (valores padrão, códigos aprovados e primeira diretriz).
// O técnico carrega uma vez pelo botão “Carregar dados iniciais” na Central.
window.SEED = {
 "config/ganhos": {
  "K_Y": 6.9,
  "K_TH": 3,
  "K_I": 0,
  "SINAL": 1,
  "CM_ROT": 17.5,
  "V_MIN": 20,
  "RAMPA": 8,
  "U_MAX": 25,
  "atualizado": 1796231300000
 },
 "diretrizes/inicio": {
  "titulo": "Começar pelas fases 0 e 1 no tapete oficial",
  "fase": 1,
  "equipes": [],
  "prazo": "",
  "descricao": "Cada equipe monta o início do programa (fase 0), mede CM_ROT no tapete de competição 3 vezes e descobre o SINAL do seu robô (fase 1). Salvem os valores em Coeficientes e registrem os resultados.",
  "status": "Aberta",
  "criado": 1796231300004
 },
 "codigos/lqr-reto-v2": {
  "titulo": "LQR reto (com RUMO)",
  "versao": "2.0",
  "fase": 6,
  "status": "Aprovado",
  "criado": 1796231300001,
  "descricao": "Versão validada pela equipe de desenvolvimento: maior desvio de 1,0 cm em 140 cm (contra 5,5 cm do mover). Usa o bloco Erro de rumo em vez de zerar o giroscópio.",
  "codigo": "Define LQR reto (Rotacoes) (Velocidade)\n   A+E definir posição relativa para 0\n   altera lqr_dir para 1\n   se Rotacoes < 0, então altera lqr_dir para -1\n   altera lqr_alvo para (valor absoluto de Rotacoes) × CM_ROT\n   altera lqr_y, lqr_iy, lqr_s, lqr_s_ant, lqr_n para 0\n   até que lqr_s > lqr_alvo, repete\n      altera lqr_s para (|A posição relativa| + |E posição relativa|) × CM_ROT / 720\n      altera lqr_ds para lqr_s − lqr_s_ant\n      altera lqr_s_ant para lqr_s\n      Erro de rumo\n      altera lqr_th para ERRO\n      altera lqr_y para lqr_y + lqr_dir × lqr_ds × seno(lqr_th)\n      altera lqr_iy para lqr_iy + lqr_y × lqr_ds\n      altera lqr_u para SINAL × (lqr_dir × (K_Y×lqr_y + K_I×lqr_iy) + K_TH×lqr_th)\n      se lqr_u > U_MAX → lqr_u = U_MAX ;  se lqr_u < 0 − U_MAX → lqr_u = 0 − U_MAX\n      altera lqr_v para Velocidade\n      se lqr_s < RAMPA → lqr_v = V_MIN + (Velocidade − V_MIN) × lqr_s / RAMPA\n      altera lqr_f para V_MIN + (Velocidade − V_MIN) × (lqr_alvo − lqr_s) / RAMPA\n      se lqr_f < lqr_v → lqr_v = lqr_f\n      iniciar movimento com velocidade de (lqr_dir×lqr_v − lqr_u) (lqr_dir×lqr_v + lqr_u) %\n      adiciona a lqr_n o valor 1\n   parar de mover"
 },
 "codigos/gyro-turn-abs-v1": {
  "titulo": "Gyro turn absoluto + Erro de rumo",
  "versao": "1.0",
  "fase": 6,
  "status": "Aprovado",
  "criado": 1796231300002,
  "descricao": "Curvas pelo RUMO: o erro de uma curva não passa para a próxima. Validado no teste do quadrado (ERRO entre −92 e −90 nas 4 curvas).",
  "codigo": "Define Erro de rumo\n   altera ERRO para (guinada ângulo) − RUMO\n   se ERRO > 180 → ERRO = ERRO − 360\n   se ERRO < -180 → ERRO = ERRO + 360\n\nDefine Gyro turn (Degree)\n   altera RUMO para RUMO + SINAL × Degree\n   se RUMO > 180 → RUMO = RUMO − 360 ;  se RUMO < -180 → RUMO = RUMO + 360\n   Erro de rumo\n   altera g_dir para SINAL ;  se ERRO > 0 → g_dir = 0 − SINAL\n   iniciar movimento com velocidade de (25 × g_dir) (-25 × g_dir) %\n   até que |ERRO| < 15, repete: Erro de rumo\n   iniciar movimento com velocidade de (10 × g_dir) (-10 × g_dir) %\n   até que |ERRO| < 2, repete: Erro de rumo\n   parar de mover"
 },
 "codigos/lqr-objeto-v1": {
  "titulo": "LQR até objeto",
  "versao": "1.0",
  "fase": 7,
  "status": "Aprovado",
  "criado": 1796231300003,
  "descricao": "Anda reto com LQR até o sensor D ver o objeto, freia nos últimos cm e para em “menor que Distancia”. Maximo é o limite de segurança em rotações.",
  "codigo": "Define LQR até objeto (Distancia) (Velocidade) (Maximo)\n   igual ao LQR reto, com 3 mudanças:\n   1) altera lqr_alvo para Maximo × CM_ROT  (sem o 'se Rotacoes < 0')\n   2) até que < (D distância em cm < Distancia) ou (lqr_s > lqr_alvo) >, repete\n   3) altera lqr_f para V_MIN + (Velocidade − V_MIN) × ((D distância em cm) − Distancia) / RAMPA\n\nUso: LQR até objeto (5) (30) (3)"
 }
};
