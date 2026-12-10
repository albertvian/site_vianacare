# Viana Care — Plano do projeto

Guia para se orientar no código, configurar o que falta e publicar o site.

> **Dica no VS Code:** `Ctrl+P` abre arquivos; `Ctrl+F` busca no arquivo. Os números de linha abaixo são aproximados (mudam quando você edita), então busque pelo **marcador** entre aspas, por exemplo `02 · HERO`.

---

## 1. Estrutura de arquivos

```
viana-care/
├── index.html        ← o site inteiro (HTML + CSS + JavaScript)
├── apps-script.gs    ← código do Google Apps Script (agenda + e-mails)
├── plano.md          ← este guia
├── assets/           ← coloque aqui logo, fotos e imagem de compartilhamento
│   ├── logo.png         (a criar — logo oficial)
│   ├── og-image.jpg     (a criar — 1200x630, aparece ao compartilhar o link)
│   ├── hero.jpg         (opcional — foto do topo)
│   ├── patrick.jpg      (opcional — foto do profissional)
│   └── espaco-1.jpg …   (opcional — fotos da clínica)
└── .vscode/extensions.json  ← sugere a extensão Live Server
```

**Para visualizar:** abra a pasta no VS Code, instale a extensão **Live Server** (o VS Code sugere sozinho), clique com o botão direito no `index.html` → **Open with Live Server**. Também funciona abrindo o arquivo direto no navegador.

---

## 2. Mapa do `index.html`

| Marcador (busque com Ctrl+F) | Linha ≈ | O que é |
|---|---|---|
| `SEO` | 7 | `<title>`, meta description, Open Graph, favicon |
| `CORES (valores iniciais` | 58 | Variáveis de cor + todo o CSS próprio (botões, cards, chatbot, formulário) |
| `DADOS ESTRUTURADOS` | 295 | JSON-LD (MedicalBusiness) para o Google — **editar à mão** se mudar dados |
| `ÍCONES (sprite SVG` | 342 | Todos os ícones e a cruz da logo (fallback) |
| `01 · NAVBAR` | 403 | Barra de urgência, logo, menu, botão "Agendar avaliação", menu mobile |
| `LOGO: coloque` | 417 | Onde entra `assets/logo.png` (aparece também no rodapé) |
| `02 · HERO` | 474 | Título principal, botões e selos |
| `FOTO DO HERO` | 509 | Placeholder da foto do topo |
| `03 · SOBRE` | 531 | Texto sobre Patrick e a Viana Care |
| `FOTO DO PROFISSIONAL` | 535 | Placeholder da foto do Patrick |
| `04 · SERVIÇOS` | 584 | Grade dos cards (o conteúdo vem do `CONFIG.SERVICES`) |
| `05 · DIFERENCIAIS` | 609 | 4 blocos + faixa com degradê (CTA) |
| `06 · NOSSO ESPAÇO` | 657 | Endereço + galeria |
| `GALERIA` | 676 | Placeholders das fotos da clínica |
| `07 · COMO FUNCIONA` | 692 | 4 passos |
| `08 · DEPOIMENTOS` | 725 | 3 cards de vídeo (`assets/depoimentos/depoimento-1.mp4`…) |
| `09 · FAQ` | 756 | 6 perguntas (acordeão) |
| `10 · AGENDAMENTO` | 812 | Formulário `#bookingForm` |
| `11 · CONTATO` | 960 | Telefones, e-mail, endereço, redes, mapa |
| `12 · RODAPÉ` | 1011 | Logo, responsável técnico, CNPJ, Política de Privacidade |
| `BOTÃO FLUTUANTE · WHATSAPP` | 1071 | Botão verde (canto inferior direito) |
| `CHATBOT (esquerda)` | 1077 | Estrutura visual do assistente |
| `AVISO DE PRIVACIDADE (LGPD)` | 1107 | Faixa inferior "Entendi" |
| `POLÍTICA DE PRIVACIDADE (modal)` | 1118 | Texto completo da política (LGPD) |
| `CONFIG — EDITE AQUI` | 1172 | **Tudo o que é editável** (ver seção 3) |
| `function initForm` | 1737 | Lógica do formulário (validação, horários, envio) |
| `function initChatbot` | 1896 | Lógica do chatbot |

---

## 3. O objeto `CONFIG` (topo do script, ≈ linha 1172)

| Chave | Para que serve |
|---|---|
| `APPS_SCRIPT_URL` | URL `/exec` do Apps Script. **Enquanto estiver o texto padrão, o formulário oferece o envio pelo WhatsApp.** |
| `business` | Nome, slogan, responsável técnico, COREN, CNPJ, anos de experiência |
| `contacts` | WhatsApp, telefones e e-mail (número do WhatsApp só com dígitos: `5591…`) |
| `address` | Endereço; `mapsQuery` alimenta o mapa e o "Como chegar" |
| `social` | Instagram e Facebook |
| `colors` | Cores da marca (o site inteiro usa estas) |
| `schedule` | Dias de atendimento (`workDays`), horário inicial/final, duração do horário, antecedência mínima, tipos de atendimento e cidades |
| `whatsappMessages` | Mensagens pré-preenchidas do WhatsApp |
| `SERVICES` | Os 8 serviços: título, etiqueta, ícone, descrição, nota e ação (`schedule`, `call` ou `whatsapp`) |
| `CHATBOT` | Saudação, menu, respostas, palavras de urgência e palavras-chave |

Os textos com `data-bind` / `data-fmt` / `data-link` no HTML são preenchidos automaticamente a partir do `CONFIG`. Mudou o telefone no `CONFIG`? Ele muda no site inteiro. **Exceções que precisam de edição manual:** `<title>`, meta description, Open Graph, JSON-LD e o texto das perguntas do FAQ.

> ⚠️ Se mudar `schedule` no site, mude igual no `CONFIG` do `apps-script.gs` (o servidor também valida dias e horários).

---

## 4. Mapa do `apps-script.gs`

| Trecho | Linha ≈ | O que faz |
|---|---|---|
| `PASSO A PASSO DE PUBLICAÇÃO` | 17 | Instruções de implantação (também na seção 5 abaixo) |
| `const CONFIG` | 59 | Agenda, e-mail de aviso, fuso, dias/horários, cores do evento |
| `function doGet` | 95 | Responde os horários ocupados de uma data |
| `function doPost` | 111 | Recebe o formulário, checa conflito, cria o evento, envia e-mails |
| `function validate_` | 177 | Validação de todos os campos no servidor |
| `function sendTeamEmail_` | 321 | E-mail para a Viana Care (+ e-mail ao paciente logo abaixo) |
| `function autorizar` | 396 | Rodar 1 vez no editor para liberar permissões |
| `function testarAgendamento` | 402 | Cria um agendamento de teste |

---

## 5. Ativar o agendamento no Google Agenda (passo a passo)

1. Entrar no Google com **vianacare77@gmail.com**.
2. Abrir **script.google.com** → **Novo projeto** → nomear "Viana Care - Agendamento".
3. Apagar o conteúdo de `Código.gs`, colar todo o `apps-script.gs` e salvar.
4. ⚙️ **Configurações do projeto** → Fuso horário **(GMT-03:00) Belém**.
5. Selecionar a função **`autorizar`** → **Executar** → aceitar as permissões (se aparecer "app não verificado": *Avançado* → *Acessar…* → *Permitir*).
6. (Opcional) Executar **`testarAgendamento`** e conferir o evento na agenda e o e-mail. Apagar o evento de teste depois.
7. **Implantar** → **Nova implantação** → tipo **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
8. Copiar a URL que termina em **`/exec`**.
9. No `index.html`, colar em `CONFIG.APPS_SCRIPT_URL` (≈ linha 1177).
10. Testar o formulário no site (com Live Server ou já publicado).

**Ao alterar o Apps Script depois:** Implantar → **Gerenciar implantações** → ✏️ → Versão: **Nova versão** → Implantar (a URL continua a mesma).

---

## 6. Checklist do que o cliente ainda precisa fornecer/configurar

### Obrigatório antes de publicar
- [ ] Publicar o Apps Script e colar a URL em `APPS_SCRIPT_URL` (seção 5)
- [x] Logo oficial em `assets/logo.png` (recortada da arte enviada, fundo transparente)
- [ ] Conferir com o Patrick os dias e horários de agendamento (`schedule.workDays`, `startHour`, `endHour`) — hoje: seg–sex, 08:00–18:00
- [ ] Revisar a Política de Privacidade (texto-base LGPD) com assessoria jurídica
- [ ] Validar com o Patrick todos os textos (descrições dos serviços, Sobre, FAQ)

### Conteúdo
- [x] Foto do Patrick (`assets/patrick.jpg`) e foto do hero (`assets/hero.jpg`) — **o paciente do hero aparece: ter autorização por escrito dele**
- [x] Fotos da clínica (`espaco-1/2/3.jpg`)
- [x] 3 depoimentos em vídeo em `assets/depoimentos/` (com capas `capa-1/2/3.jpg`) — **guardar a autorização por escrito de cada paciente**
- [x] Imagem de compartilhamento `assets/og-image.jpg` (1200x630)
- [x] Favicon `assets/favicon.png` (cruz da logo)

### Depois que tiver domínio
- [ ] Descomentar `<link rel="canonical">` e `og:url` com o domínio
- [ ] Trocar `og:image` pela URL completa
- [ ] Adicionar `url`, `logo` e `image` no JSON-LD (instrução no comentário)
- [ ] Cadastrar/atualizar o **Perfil da Empresa no Google** com o mesmo nome, endereço e telefone do site
- [ ] Enviar o site ao Google Search Console

### Boas práticas (saúde)
- Não publicar fotos de feridas, "antes e depois" ou pacientes identificáveis.
- Ozonioterapia, laserterapia e saúde integrativa sempre como complementares, após avaliação.
- Observar as normas do COFEN sobre publicidade em enfermagem.
- Não incluir preços no site nem no chatbot.

---

## 7. Como testar (roteiro rápido)

1. **Menu:** no celular (ou janela estreita), abrir/fechar o menu; `Esc` fecha.
2. **Serviços:** clicar em "Solicitar atendimento" num card → a página rola até o formulário com o serviço já selecionado.
3. **Urgência:** card de urgência e barra do topo abrem a ligação (`tel:`).
4. **Formulário:**
   - Enviar vazio → erros em cada campo.
   - Escolher sábado/domingo → aviso de dia sem agendamento.
   - Escolher "Na clínica" → o campo de endereço some e aparece o endereço da clínica.
   - Sem `APPS_SCRIPT_URL` → mostra o botão "Enviar pelo WhatsApp" com todos os dados.
   - Com a URL configurada → evento criado na agenda + e-mail.
   - Horários já ocupados na agenda aparecem como "(indisponível)".
5. **Chatbot:** abrir, testar o menu, digitar "sangramento" (aviso de emergência), "quanto custa" (valores na avaliação), "qual pomada usar" (não dá orientação clínica). `Esc` fecha.
6. **FAQ** abre e fecha; **Política de Privacidade** abre no rodapé e no formulário.

---

## 8. Publicação (opções simples)

O site é estático (só arquivos), então pode ir para qualquer hospedagem:
- **Netlify** ou **Vercel** (arrastar a pasta, grátis, HTTPS automático)
- **GitHub Pages**
- Hospedagem comum (Hostinger, Locaweb etc.) via gerenciador de arquivos/FTP

Depois, apontar o domínio (ex.: `vianacare.com.br`) nas configurações da hospedagem.

---

## 9. Melhorias futuras (opcional)

- Trocar o Tailwind via CDN por um build (Tailwind CLI) para carregar mais rápido em produção.
- Salvar também cada solicitação numa planilha Google (poucas linhas no Apps Script).
- Lembrete automático por e-mail ao paciente no dia anterior.
- Página/landing própria para os cursos e treinamentos.
- Google Analytics/Meta Pixel só **com** banner de consentimento de cookies (LGPD).
