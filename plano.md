# Viana Care — Plano do projeto

Guia para se orientar no código, configurar o que falta e publicar o site.

> **Dica no VS Code:** `Ctrl+P` abre arquivos; `Ctrl+F` busca no arquivo. Os números de linha abaixo são aproximados (mudam quando você edita), então busque pelo **marcador** entre aspas, por exemplo `02 · HERO`.

---

## 0. Próximos passos (em ordem)

1. **Colocar o site no ar** pelo GitHub Pages (seção 8). Leva 5 minutos e já dá um link para mostrar ao Patrick.
2. **Revisar tudo com o Patrick** pelo link: textos, nomes dos depoimentos (Crey/Clei), frase da Helen, dias e horários de atendimento. Anotar as mudanças.
3. **Pegar as autorizações por escrito** de quem aparece nas fotos e vídeos.
4. **Ativar o agendamento** no Google Agenda (seção 5) com a conta vianacare77@gmail.com e colar a URL `/exec` no `index.html`.
5. **Aplicar as mudanças** anotadas no passo 2, fazer commit + push e testar o formulário de verdade (roteiro da seção 7).
6. **Preencher o endereço do site** nas tags de SEO (seção 6, "Depois que o site estiver no ar").
7. **Divulgar**: Perfil da Empresa no Google, bio do Instagram, Facebook, WhatsApp Business.
8. (Opcional) Domínio próprio e revisão jurídica da Política de Privacidade.

---

## 1. Estrutura de arquivos

```
viana-care/
├── index.html        ← o site inteiro (HTML + CSS + JavaScript)
├── apps-script.gs    ← código do Google Apps Script (agenda + e-mails)
├── plano.md          ← este guia
├── assets/
│   ├── logo.png         ✅ logo oficial (fundo transparente, 880x187)
│   ├── favicon.png      ✅ ícone da aba (cruz da logo)
│   ├── og-image.jpg     ✅ 1200x630, aparece ao compartilhar o link no WhatsApp/redes
│   ├── hero.jpg         ✅ foto do topo (Patrick em atendimento)
│   ├── patrick.jpg      ✅ foto da seção Sobre
│   ├── espaco-1/2/3.jpg ✅ fotos da clínica
│   └── depoimentos/
│       ├── depoimento-1/2/3.mp4  ✅ vídeos (MP4 H.264, vertical 720x1280)
│       └── capa-1/2/3.jpg        ✅ imagem mostrada antes do play
└── .vscode/extensions.json  ← sugere a extensão Live Server
```

> A pasta `OneDrive\Desktop\viana_care` tem uma **cópia antiga** do site. A versão certa é esta (`Downloads\viana-care\viana-care`), que está no GitHub.

**Para visualizar:** abra a pasta no VS Code, instale a extensão **Live Server** (o VS Code sugere sozinho), clique com o botão direito no `index.html` → **Open with Live Server**. O site abre no **Chrome/Edge**. Também funciona abrindo o arquivo com dois cliques no Explorador de Arquivos.

> ⚠️ **Os vídeos não tocam dentro do VS Code** (preview interno / Simple Browser / Live Preview): o VS Code não tem suporte a vídeo MP4. Nesse caso o card mostra "Não foi possível carregar o vídeo". Abra no Chrome ou Edge.

---

## 2. Mapa do `index.html`

| Marcador (busque com Ctrl+F) | Linha ≈ | O que é |
|---|---|---|
| `SEO` | 7 | `<title>`, meta description, Open Graph, favicon |
| `CORES (valores iniciais` | 59 | Variáveis de cor + todo o CSS próprio (botões, cards, chatbot, formulário) |
| `DADOS ESTRUTURADOS` | 296 | JSON-LD (MedicalBusiness) para o Google — **editar à mão** se mudar dados |
| `ÍCONES (sprite SVG` | 343 | Todos os ícones e a cruz da logo (fallback) |
| `01 · NAVBAR` | 404 | Barra de urgência, logo, menu, botão "Agendar avaliação", menu mobile |
| `LOGO: coloque` | 418 | Onde entra `assets/logo.png` (aparece também no rodapé) |
| `02 · HERO` | 475 | Título principal, botões e selos |
| `FOTO DO HERO` | 510 | Foto do topo (`assets/hero.jpg`) |
| `03 · SOBRE` | 526 | Texto sobre Patrick e a Viana Care |
| `FOTO DO PROFISSIONAL` | 530 | Foto do Patrick (`assets/patrick.jpg`) |
| `04 · SERVIÇOS` | 573 | Grade dos cards (o conteúdo vem do `CONFIG.SERVICES`) |
| `05 · DIFERENCIAIS` | 598 | 4 blocos + faixa com degradê (CTA) |
| `06 · NOSSO ESPAÇO` | 646 | Endereço + galeria |
| `GALERIA` | 665 | Fotos da clínica (`assets/espaco-1/2/3.jpg`) |
| `07 · COMO FUNCIONA` | 684 | 4 passos |
| `08 · DEPOIMENTOS` | 717 | 3 cards de vídeo: vídeo, capa, frase e nome/bairro de cada paciente |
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
| `function initTestimonialVideos` | 2096 | Faz só um vídeo de depoimento tocar por vez |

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

## 6. Checklist

### ✅ Já feito
- [x] Logo oficial em `assets/logo.png` (recortada da arte enviada, fundo transparente)
- [x] Favicon `assets/favicon.png` (cruz da logo)
- [x] Imagem de compartilhamento `assets/og-image.jpg` (1200x630)
- [x] Foto do topo (`assets/hero.jpg`) e foto do Patrick (`assets/patrick.jpg`)
- [x] Fotos da clínica (`espaco-1/2/3.jpg`)
- [x] 3 depoimentos em vídeo em `assets/depoimentos/` (com capas `capa-1/2/3.jpg`), frases e nomes preenchidos
- [x] Código no GitHub: `github.com/albertvian/site_vianacare`

### Conferir (conteúdo)
- [ ] Nome do paciente do vídeo 2: no card está **"Crey"**, na legenda do vídeo aparece **"Clei"** — qual é o certo?
- [ ] Frase do card da **Helen**: o texto parece da clínica, não dela. Se ela não disse isso, troque por algo que ela fala no vídeo (está entre aspas com o nome dela)
- [ ] **Autorização por escrito** (assinada) de cada pessoa que aparece: paciente da foto do topo + Rodrigo, Clei/Crey e Helen dos vídeos. Guardar as cópias
- [ ] Apagar de `assets/depoimentos/LEIA-ME.txt` as linhas com caminhos do computador (`c:\Users\...`) — esse arquivo também fica público

### Obrigatório antes de divulgar o site
- [ ] Publicar o Apps Script e colar a URL em `APPS_SCRIPT_URL` (seção 5)
- [ ] Conferir com o Patrick os dias e horários de agendamento (`schedule.workDays`, `startHour`, `endHour`) — hoje: seg–sex, 08:00–18:00 (mudar igual no `apps-script.gs`)
- [ ] Validar com o Patrick todos os textos (descrições dos serviços, Sobre, FAQ)
- [ ] Revisar a Política de Privacidade (texto-base LGPD) com assessoria jurídica
- [ ] Ativar o GitHub Pages (seção 8)

### Depois que o site estiver no ar
- [ ] Descomentar `<link rel="canonical">` e `og:url` com o endereço do site
- [ ] Trocar `og:image` pela URL completa (`https://…/assets/og-image.jpg`)
- [ ] Trocar `SEU-DOMINIO` no JSON-LD (`url`, `logo`, `image`)
- [ ] Cadastrar/atualizar o **Perfil da Empresa no Google** com o mesmo nome, endereço e telefone do site, e colocar o link do site
- [ ] Colocar o link do site na bio do Instagram `@vianacare.belem` e no Facebook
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
7. **Depoimentos** (no Chrome/Edge, não no preview do VS Code): os 3 vídeos mostram a capa, tocam com som, e ao dar play num o outro pausa. Testar também no celular (Android e iPhone).
8. **Compartilhamento:** mandar o link no WhatsApp e ver se aparece a imagem com a logo (só funciona com o site já publicado).

---

## 8. Publicação (GitHub Pages)

O código já está em **github.com/albertvian/site_vianacare**. Para colocar no ar (grátis, com HTTPS):

1. Abrir o repositório no GitHub → **Settings** → **Pages** (menu da esquerda).
2. Em **Build and deployment** → *Source*: **Deploy from a branch**.
3. *Branch*: **main**, pasta **/ (root)** → **Save**.
4. Esperar 1–3 minutos. O site fica em **https://albertvian.github.io/site_vianacare/** (o endereço aparece no topo da página Pages).
5. Testar no celular e no computador (roteiro da seção 7).

**Para atualizar o site depois** (no VS Code, aba *Source Control* `Ctrl+Shift+G`): escrever uma mensagem → **Commit** → **Sync/Push**. Em 1–2 minutos o site atualiza.

> ⚠️ O repositório é **público**: qualquer pessoa pode baixar os arquivos, inclusive os vídeos e fotos dos pacientes. Se preferir, em *Settings → General → Danger Zone* dá para torná-lo privado, mas o GitHub Pages em repositório privado exige plano pago. Alternativa grátis com repositório privado: **Netlify** (conecta no GitHub ou arrasta a pasta).

**Domínio próprio (opcional, ex.: `vianacare.com.br`):** registrar no **registro.br** (≈ R$ 40/ano) → em *Settings → Pages → Custom domain* digitar o domínio → no registro.br criar os registros DNS que o GitHub indicar → marcar **Enforce HTTPS**. Depois trocar o endereço nas tags da seção 6 ("Depois que o site estiver no ar").

---

## 9. Melhorias futuras (opcional)

- Trocar o Tailwind via CDN por um build (Tailwind CLI) para carregar mais rápido em produção.
- Salvar também cada solicitação numa planilha Google (poucas linhas no Apps Script).
- Lembrete automático por e-mail ao paciente no dia anterior.
- Página/landing própria para os cursos e treinamentos.
- Google Analytics/Meta Pixel só **com** banner de consentimento de cookies (LGPD).
