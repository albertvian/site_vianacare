/**
 * ============================================================================
 *  VIANA CARE — Agendamento on-line → Google Agenda (Google Apps Script)
 * ============================================================================
 *
 *  O que este script faz
 *  ---------------------
 *  1. Recebe o POST do formulário do site (doPost) em JSON.
 *  2. Valida os campos (nome, WhatsApp, serviço, tipo, cidade, data, horário...).
 *  3. Verifica conflito de horário no Google Agenda.
 *  4. Cria o evento "[Viana Care] Serviço - Nome" com todos os dados e o local.
 *  5. Envia e-mail de aviso para a Viana Care e, se o paciente informou e-mail,
 *     um e-mail de confirmação de RECEBIMENTO da solicitação.
 *  6. Responde em JSON. Também responde GET ?action=slots&date=AAAA-MM-DD com os
 *     horários ocupados (o site usa isso para desabilitar horários).
 *
 *  PASSO A PASSO DE PUBLICAÇÃO (uma vez só)
 *  ----------------------------------------
 *  1. Entre no Google com a conta vianacare77@gmail.com (a agenda usada é a dessa conta).
 *  2. Acesse https://script.google.com → "Novo projeto". Dê o nome "Viana Care - Agendamento".
 *  3. Apague o conteúdo do arquivo Código.gs e cole TODO este arquivo. Salve (Ctrl+S).
 *  4. Engrenagem "Configurações do projeto" → Fuso horário: "(GMT-03:00) Belém".
 *  5. No topo, escolha a função "autorizar" e clique em "Executar".
 *     Aceite as permissões (Agenda e Gmail). Se aparecer "O Google não verificou este app",
 *     clique em "Avançado" → "Acessar Viana Care - Agendamento (não seguro)" → "Permitir".
 *     (É o seu próprio script; o aviso é padrão.)
 *  6. (Opcional) Execute "testarAgendamento" para criar um evento de teste amanhã
 *     (ou no próximo dia útil) e conferir agenda + e-mail. Depois apague o evento de teste.
 *  7. Clique em "Implantar" → "Nova implantação" → engrenagem → "App da Web".
 *       • Descrição: Agendamento site
 *       • Executar como: Eu (vianacare77@gmail.com)
 *       • Quem pode acessar: Qualquer pessoa
 *     Clique em "Implantar" e copie a "URL do app da Web" (termina com /exec).
 *  8. No index.html, no topo do <script>, cole a URL em:
 *       CONFIG.APPS_SCRIPT_URL: 'https://script.google.com/macros/s/XXXX/exec'
 *  9. Teste o formulário no site.
 *
 *  ATENÇÃO — ao alterar este código depois:
 *  "Implantar" → "Gerenciar implantações" → lápis (editar) → Versão: "Nova versão" → "Implantar".
 *  Assim a URL /exec continua a mesma. (Criar uma "Nova implantação" gera outra URL.)
 *
 *  Sobre CORS
 *  ----------
 *  O Apps Script não permite definir cabeçalhos HTTP manualmente. As respostas do
 *  ContentService são entregues pelo Google (via script.googleusercontent.com) com
 *  "Access-Control-Allow-Origin: *", o que permite ao site ler o JSON.
 *  Para isso funcionar, o site envia o POST com Content-Type "text/plain" (já está
 *  assim no index.html), evitando a requisição "preflight" OPTIONS, que o Apps
 *  Script não suporta. O corpo continua sendo JSON.
 *
 *  Limites do Gmail (conta gratuita): cerca de 100 destinatários de e-mail por dia
 *  enviados por scripts. Para o volume de uma clínica, é suficiente.
 * ============================================================================
 */

/* ============================================================================
 *  CONFIGURAÇÃO — mantenha os horários iguais ao CONFIG.schedule do site
 * ========================================================================== */
const CONFIG = {
  BUSINESS_NAME: 'Viana Care',
  CALENDAR_ID: 'primary',                 // 'primary' = agenda principal da conta que implantou (vianacare77@gmail.com)
  NOTIFY_EMAIL: 'vianacare77@gmail.com',  // quem recebe o aviso de nova solicitação (Patrick)
  TIMEZONE: 'America/Belem',

  WORK_DAYS: [0, 1, 2, 3, 4, 5, 6],       // 0=domingo, 1=segunda ... 6=sábado (todos os dias)
  START_HOUR: 8,                          // primeiro horário 08:00
  END_HOUR: 18,                           // último horário termina 18:00
  SLOT_MINUTES: 60,
  MIN_ADVANCE_HOURS: 2,
  MAX_DAYS_AHEAD: 60,

  CARE_TYPES: {                           // tipo de atendimento → exige endereço?
    'Domicílio': true,
    'Hospital': true,
    'Na clínica': false,
  },
  CITIES: ['Belém', 'Ananindeua'],
  ALLOWED_SERVICES: [],                   // vazio = aceita qualquer serviço enviado pelo site

  CLINIC_ADDRESS: 'Passagem José de Alencar, nº 536, Marambaia, Belém - PA, CEP 66620-620',
  WHATSAPP_DISPLAY: '(91) 98124-3709',
  WHATSAPP_LINK: 'https://wa.me/5591981243709',

  BLOCK_ALL_DAY_EVENTS: true,             // eventos de dia inteiro (ex.: "Folga") bloqueiam o dia
  EVENT_COLOR: '10',                      // cor do evento no Google Agenda ('10' = verde). '' para não mudar.
  MAX_REQUESTS_PER_PHONE_PER_HOUR: 3,     // proteção simples contra envios repetidos
  SEND_PATIENT_EMAIL: true,
};

/* ============================================================================
 *  ENTRADAS DO APP DA WEB
 * ========================================================================== */

/** GET: status ou horários ocupados (?action=slots&date=AAAA-MM-DD) */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (params.action === 'slots') {
      const date = String(params.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json_({ ok: false, code: 'VALIDATION', error: 'Data inválida.' });
      return json_({ ok: true, date: date, busy: getBusySlots_(date) });
    }
    return json_({ ok: true, service: CONFIG.BUSINESS_NAME + ' — agendamento', status: 'online' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, code: 'SERVER', error: 'Erro ao consultar a agenda.' });
  }
}

/** POST: cria a solicitação de agendamento */
function doPost(e) {
  let lock = null;
  try {
    const data = parseBody_(e);

    // Anti-spam: campo invisível preenchido = robô. Responde "ok" sem fazer nada.
    if (data.website) return json_({ ok: true });

    const v = validate_(data);
    if (!v.ok) return json_({ ok: false, code: 'VALIDATION', error: v.error });
    const b = v.booking;

    if (isRateLimited_(b.whatsappDigits)) {
      return json_({ ok: false, code: 'RATE_LIMIT', error: 'Recebemos várias solicitações deste número. Fale conosco pelo WhatsApp.' });
    }

    // Trava para dois pedidos simultâneos não pegarem o mesmo horário
    lock = LockService.getScriptLock();
    lock.waitLock(20000);

    if (hasConflict_(b.start, b.end)) {
      return json_({ ok: false, code: 'CONFLICT', error: 'Este horário não está mais disponível.' });
    }

    const cal = getCalendar_();
    const title = '[' + CONFIG.BUSINESS_NAME + '] ' + b.servico + ' - ' + b.nome;
    const event = cal.createEvent(title, b.start, b.end, {
      description: buildDescription_(b),
      location: b.location,
    });
    if (CONFIG.EVENT_COLOR) {
      try { event.setColor(CONFIG.EVENT_COLOR); } catch (colorErr) { console.warn(colorErr); }
    }

    lock.releaseLock();
    lock = null;

    // E-mails não impedem o agendamento se falharem
    try { sendTeamEmail_(b); } catch (mailErr) { console.error('Falha no e-mail da equipe', mailErr); }
    if (CONFIG.SEND_PATIENT_EMAIL && b.email) {
      try { sendPatientEmail_(b); } catch (mailErr) { console.error('Falha no e-mail do paciente', mailErr); }
    }

    return json_({ ok: true, eventId: event.getId() });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, code: 'SERVER', error: 'Erro interno ao registrar a solicitação.' });
  } finally {
    if (lock) { try { lock.releaseLock(); } catch (ignore) {} }
  }
}

/* ============================================================================
 *  VALIDAÇÃO
 * ========================================================================== */
function parseBody_(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (ignore) {}
  }
  return (e && e.parameter) || {};
}

function clean_(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function validate_(d) {
  const fail = (msg) => ({ ok: false, error: msg });

  const nome = clean_(d.nome, 120);
  const whatsapp = clean_(d.whatsapp, 20);
  const whatsappDigits = whatsapp.replace(/\D/g, '');
  const email = clean_(d.email, 120);
  const servico = clean_(d.servico, 120);
  const tipo = clean_(d.tipo, 30);
  const cidade = clean_(d.cidade, 40);
  const bairro = clean_(d.bairro, 80);
  const endereco = clean_(d.endereco, 250);
  const data = clean_(d.data, 10);
  const horario = clean_(d.horario, 5);
  const observacoes = String(d.observacoes == null ? '' : d.observacoes).trim().slice(0, 1000);

  if (nome.length < 3) return fail('Informe o nome completo.');
  if (whatsappDigits.length < 10 || whatsappDigits.length > 13) return fail('WhatsApp inválido.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('E-mail inválido.');
  if (servico.length < 2) return fail('Selecione o serviço.');
  if (CONFIG.ALLOWED_SERVICES.length && CONFIG.ALLOWED_SERVICES.indexOf(servico) === -1) return fail('Serviço inválido.');
  if (!Object.prototype.hasOwnProperty.call(CONFIG.CARE_TYPES, tipo)) return fail('Tipo de atendimento inválido.');
  if (CONFIG.CITIES.indexOf(cidade) === -1) return fail('Cidade inválida.');
  if (bairro.length < 2) return fail('Informe o bairro.');
  const needsAddress = CONFIG.CARE_TYPES[tipo];
  if (needsAddress && endereco.length < 5) return fail('Informe o endereço do atendimento.');
  if (d.consentimento !== true && d.consentimento !== 'true' && d.consentimento !== 'on') return fail('É necessário aceitar a Política de Privacidade.');

  // Data e horário
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return fail('Data inválida.');
  if (!/^\d{2}:\d{2}$/.test(horario)) return fail('Horário inválido.');
  const start = Utilities.parseDate(data + ' ' + horario, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm');
  if (Utilities.formatDate(start, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm') !== data + ' ' + horario) return fail('Data ou horário inválido.');

  const weekday = Number(Utilities.formatDate(start, CONFIG.TIMEZONE, 'u')) % 7; // 'u': 1=seg ... 7=dom → 0=dom
  if (CONFIG.WORK_DAYS.indexOf(weekday) === -1) return fail('Não há atendimento agendado neste dia da semana.');

  const parts = horario.split(':').map(Number);
  const startMin = parts[0] * 60 + parts[1];
  if (startMin < CONFIG.START_HOUR * 60 || startMin + CONFIG.SLOT_MINUTES > CONFIG.END_HOUR * 60) return fail('Horário fora do período de atendimento.');
  if ((startMin - CONFIG.START_HOUR * 60) % CONFIG.SLOT_MINUTES !== 0) return fail('Horário inválido.');

  const now = new Date();
  if (start.getTime() < now.getTime() + CONFIG.MIN_ADVANCE_HOURS * 3600 * 1000) return fail('Escolha um horário com pelo menos ' + CONFIG.MIN_ADVANCE_HOURS + ' horas de antecedência.');
  if (start.getTime() > now.getTime() + (CONFIG.MAX_DAYS_AHEAD + 1) * 86400 * 1000) return fail('Escolha uma data nos próximos ' + CONFIG.MAX_DAYS_AHEAD + ' dias.');

  const end = new Date(start.getTime() + CONFIG.SLOT_MINUTES * 60 * 1000);
  const location = needsAddress
    ? [endereco, bairro, cidade + ' - PA'].filter(String).join(', ')
    : CONFIG.CLINIC_ADDRESS;

  return {
    ok: true,
    booking: {
      nome: nome, whatsapp: whatsapp, whatsappDigits: whatsappDigits, email: email,
      servico: servico, tipo: tipo, cidade: cidade, bairro: bairro, endereco: endereco,
      data: data, horario: horario, observacoes: observacoes,
      start: start, end: end, location: location,
      dataBR: Utilities.formatDate(start, CONFIG.TIMEZONE, 'dd/MM/yyyy'),
      horarioFim: Utilities.formatDate(end, CONFIG.TIMEZONE, 'HH:mm'),
      origem: clean_(d.origem, 30) || 'site',
    },
  };
}

function isRateLimited_(phoneDigits) {
  const cache = CacheService.getScriptCache();
  const key = 'rl_' + phoneDigits;
  const count = Number(cache.get(key) || 0);
  if (count >= CONFIG.MAX_REQUESTS_PER_PHONE_PER_HOUR) return true;
  cache.put(key, String(count + 1), 3600);
  return false;
}

/* ============================================================================
 *  AGENDA
 * ========================================================================== */
function getCalendar_() {
  const cal = CONFIG.CALENDAR_ID === 'primary'
    ? CalendarApp.getDefaultCalendar()
    : CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  if (!cal) throw new Error('Agenda não encontrada: ' + CONFIG.CALENDAR_ID);
  return cal;
}

function blockingEvents_(start, end) {
  return getCalendar_().getEvents(start, end).filter(function (ev) {
    if (ev.isAllDayEvent()) return CONFIG.BLOCK_ALL_DAY_EVENTS;
    return true;
  });
}

function hasConflict_(start, end) {
  return blockingEvents_(start, end).length > 0;
}

/** Lista "HH:mm" dos horários ocupados em uma data */
function getBusySlots_(dateStr) {
  const dayStart = Utilities.parseDate(dateStr + ' 00:00', CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm');
  const dayEnd = new Date(dayStart.getTime() + 24 * 3600 * 1000);
  const events = blockingEvents_(dayStart, dayEnd);
  const busy = [];
  for (let t = CONFIG.START_HOUR * 60; t + CONFIG.SLOT_MINUTES <= CONFIG.END_HOUR * 60; t += CONFIG.SLOT_MINUTES) {
    const s = new Date(dayStart.getTime() + t * 60 * 1000);
    const e = new Date(s.getTime() + CONFIG.SLOT_MINUTES * 60 * 1000);
    const taken = events.some(function (ev) {
      return ev.getStartTime() < e && ev.getEndTime() > s;
    });
    if (taken) busy.push(Utilities.formatDate(s, CONFIG.TIMEZONE, 'HH:mm'));
  }
  return busy;
}

function buildDescription_(b) {
  const lines = [
    'SOLICITAÇÃO DE AGENDAMENTO (via site) — CONFIRMAR COM O PACIENTE',
    '',
    'Nome: ' + b.nome,
    'WhatsApp: ' + b.whatsapp + '  →  https://wa.me/55' + b.whatsappDigits.replace(/^55(?=\d{10,11}$)/, ''),
    'E-mail: ' + (b.email || '—'),
    'Serviço: ' + b.servico,
    'Tipo de atendimento: ' + b.tipo,
    'Cidade / Bairro: ' + b.cidade + ' / ' + b.bairro,
    'Endereço: ' + (CONFIG.CARE_TYPES[b.tipo] ? b.endereco : 'Na clínica — ' + CONFIG.CLINIC_ADDRESS),
    'Data / horário: ' + b.dataBR + ', ' + b.horario + ' às ' + b.horarioFim,
    '',
    'Observações:',
    b.observacoes || '—',
    '',
    'Consentimento LGPD: sim (aceito no formulário em ' + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'dd/MM/yyyy HH:mm') + ')',
    'Origem: ' + b.origem,
  ];
  return lines.join('\n');
}

/* ============================================================================
 *  E-MAILS
 * ========================================================================== */
function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function sendTeamEmail_(b) {
  const subject = 'Nova solicitação: ' + b.servico + ' — ' + b.nome + ' (' + b.dataBR + ' ' + b.horario + ')';
  const rows = [
    ['Nome', b.nome], ['WhatsApp', b.whatsapp], ['E-mail', b.email || '—'], ['Serviço', b.servico],
    ['Tipo', b.tipo], ['Cidade / Bairro', b.cidade + ' / ' + b.bairro], ['Local', b.location],
    ['Data / horário', b.dataBR + ', ' + b.horario + ' às ' + b.horarioFim], ['Observações', b.observacoes || '—'],
  ];
  const html =
    '<div style="font-family:Arial,sans-serif;color:#1F2937;max-width:560px">' +
    '<h2 style="color:#223558;margin:0 0 8px">Nova solicitação de agendamento</h2>' +
    '<p style="margin:0 0 16px">O evento foi criado no Google Agenda. <strong>Confirme o horário com o paciente.</strong></p>' +
    '<table style="border-collapse:collapse;width:100%">' +
    rows.map(function (r) {
      return '<tr><td style="padding:6px 8px;border-bottom:1px solid #E5E7EB;color:#223558;font-weight:bold;vertical-align:top;width:150px">' + esc_(r[0]) +
        '</td><td style="padding:6px 8px;border-bottom:1px solid #E5E7EB;white-space:pre-wrap">' + esc_(r[1]) + '</td></tr>';
    }).join('') +
    '</table>' +
    '<p style="margin:20px 0"><a href="https://wa.me/55' + esc_(b.whatsappDigits.replace(/^55(?=\d{10,11}$)/, '')) + '" style="background:#2E7A4B;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:bold">Chamar no WhatsApp</a></p>' +
    '</div>';
  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    subject: subject,
    body: buildDescription_(b),
    htmlBody: html,
    replyTo: b.email || CONFIG.NOTIFY_EMAIL,
    name: CONFIG.BUSINESS_NAME + ' — Site',
  });
}

function sendPatientEmail_(b) {
  const primeiroNome = b.nome.split(' ')[0];
  const subject = 'Recebemos sua solicitação — ' + CONFIG.BUSINESS_NAME;
  const body =
    'Olá, ' + primeiroNome + '!\n\n' +
    'Recebemos sua solicitação de agendamento na ' + CONFIG.BUSINESS_NAME + ':\n\n' +
    'Serviço: ' + b.servico + '\n' +
    'Atendimento: ' + b.tipo + '\n' +
    'Data / horário solicitados: ' + b.dataBR + ', ' + b.horario + '\n\n' +
    'Atenção: este e-mail NÃO confirma o agendamento. Nossa equipe entrará em contato pelo WhatsApp ou telefone para confirmar.\n\n' +
    'Em caso de urgência, ligue ' + CONFIG.WHATSAPP_DISPLAY + '. Em emergência, ligue 192 (SAMU).\n\n' +
    CONFIG.BUSINESS_NAME + ' — Excelência em Saúde e Serviços\n' +
    CONFIG.CLINIC_ADDRESS;
  const html =
    '<div style="font-family:Arial,sans-serif;color:#1F2937;max-width:560px">' +
    '<h2 style="color:#223558;margin:0 0 12px">Olá, ' + esc_(primeiroNome) + '!</h2>' +
    '<p>Recebemos sua solicitação de agendamento na <strong>' + esc_(CONFIG.BUSINESS_NAME) + '</strong>:</p>' +
    '<ul><li><strong>Serviço:</strong> ' + esc_(b.servico) + '</li><li><strong>Atendimento:</strong> ' + esc_(b.tipo) +
    '</li><li><strong>Data / horário solicitados:</strong> ' + esc_(b.dataBR) + ', ' + esc_(b.horario) + '</li></ul>' +
    '<p style="background:#EEF4FB;border:1px solid #C9D8EE;padding:12px;border-radius:10px"><strong>Este e-mail não confirma o agendamento.</strong> Nossa equipe entrará em contato pelo WhatsApp ou telefone para confirmar.</p>' +
    '<p>Em caso de urgência, ligue <strong>' + esc_(CONFIG.WHATSAPP_DISPLAY) + '</strong>. Em emergência, ligue <strong>192 (SAMU)</strong>.</p>' +
    '<p><a href="' + esc_(CONFIG.WHATSAPP_LINK) + '" style="background:#2E7A4B;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:bold">Falar no WhatsApp</a></p>' +
    '<p style="color:#6B7280;font-size:12px;margin-top:24px">' + esc_(CONFIG.BUSINESS_NAME) + ' — Excelência em Saúde e Serviços<br>' + esc_(CONFIG.CLINIC_ADDRESS) + '</p>' +
    '</div>';
  MailApp.sendEmail({
    to: b.email,
    subject: subject,
    body: body,
    htmlBody: html,
    replyTo: CONFIG.NOTIFY_EMAIL,
    name: CONFIG.BUSINESS_NAME,
  });
}

/* ============================================================================
 *  RESPOSTA JSON
 * ========================================================================== */
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ============================================================================
 *  FUNÇÕES PARA RODAR NO EDITOR
 * ========================================================================== */

/** Rode uma vez para conceder as permissões (Agenda e Gmail). */
function autorizar() {
  const cal = getCalendar_();
  console.log('Agenda: ' + cal.getName() + ' | E-mails restantes hoje: ' + MailApp.getRemainingDailyQuota());
}

/** Cria um agendamento de teste no próximo dia útil às 10:00. Apague o evento depois. */
function testarAgendamento() {
  let d = new Date(Date.now() + 86400 * 1000);
  while (CONFIG.WORK_DAYS.indexOf(Number(Utilities.formatDate(d, CONFIG.TIMEZONE, 'u')) % 7) === -1) {
    d = new Date(d.getTime() + 86400 * 1000);
  }
  const payload = {
    nome: 'Paciente Teste', whatsapp: '(91) 98124-3709', email: CONFIG.NOTIFY_EMAIL,
    servico: 'Tratamento de feridas complexas', tipo: 'Domicílio', cidade: 'Belém', bairro: 'Marambaia',
    endereco: 'Rua de Teste, 123', data: Utilities.formatDate(d, CONFIG.TIMEZONE, 'yyyy-MM-dd'), horario: '10:00',
    observacoes: 'Teste do sistema — pode apagar.', consentimento: true, origem: 'teste',
  };
  const res = doPost({ postData: { contents: JSON.stringify(payload) } });
  console.log(res.getContent());
}

/** Mostra os horários ocupados de amanhã (teste do GET). */
function testarHorarios() {
  const amanha = Utilities.formatDate(new Date(Date.now() + 86400 * 1000), CONFIG.TIMEZONE, 'yyyy-MM-dd');
  console.log(amanha, JSON.stringify(getBusySlots_(amanha)));
}
