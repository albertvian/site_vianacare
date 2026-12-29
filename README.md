# Viana Care

Site da **Viana Care**, serviço de enfermagem especializada em feridas e cicatrização em Belém e Ananindeua (PA).

**No ar:** https://vianacaresaude.com

- Página única em HTML, CSS e JavaScript, com Tailwind via CDN e sem etapa de build
- Agendamento on-line integrado ao Google Agenda, com aviso por e-mail (Google Apps Script)
- Assistente virtual com respostas prontas e atalhos para o WhatsApp
- Hospedagem no GitHub Pages, com domínio próprio e HTTPS

## Estrutura

```
├── index.html        site inteiro (HTML + CSS + JavaScript)
├── apps-script.gs    agendamento: Google Agenda e e-mails
├── CNAME             domínio usado pelo GitHub Pages (não apagar)
└── assets/
    ├── logo.svg             logo do cabeçalho e do rodapé
    ├── logo.png             logo em imagem, usada nos dados para o Google
    ├── favicon.png          ícone da aba
    ├── og-image.jpg         imagem ao compartilhar o link (1200x630)
    ├── hero.jpg             foto do topo
    ├── patrick.jpg          foto da seção Sobre
    ├── espaco-1/2/3.jpg     galeria: atendimento, laserterapia e curativos
    └── depoimentos/         vídeos (MP4 H.264 vertical) e suas capas
```

## Ver no computador

Abra o `index.html` no Chrome ou no Edge. No VS Code, também dá para usar a extensão **Live Server** (botão direito no arquivo → *Open with Live Server*).

Os vídeos não tocam no preview interno do VS Code; use o navegador.

## Editar o conteúdo

Quase tudo fica no objeto `CONFIG`, no `index.html` (busque por `CONFIG — EDITE AQUI`):

| Chave | O que controla |
|---|---|
| `APPS_SCRIPT_URL` | Endereço `/exec` do agendamento. Sem ele, o formulário oferece o envio pelo WhatsApp |
| `business` | Nome, slogan, responsável técnico, COREN, CNPJ e anos de experiência |
| `contacts` | WhatsApp (só dígitos, com 55 e DDD), telefones e e-mail |
| `address` | Endereço, mapa e "Como chegar" |
| `social` | Instagram e Facebook |
| `colors` | Cores da marca |
| `schedule` | Dias, horários, duração, antecedência mínima, tipos de atendimento e cidades |
| `whatsappMessages` | Mensagens prontas do WhatsApp |
| `SERVICES` | Cards de serviços |
| `CHATBOT` | Menu, respostas e palavras-chave do assistente |

**Edite à mão, fora do `CONFIG`:** `<title>`, descrição, Open Graph, dados estruturados (JSON-LD) e perguntas do FAQ.

Se mudar dias ou horários em `schedule`, faça a mesma mudança no `CONFIG` do `apps-script.gs`: o servidor também valida o agendamento.

### Onde fica cada parte

Busque pelo marcador no `index.html` com `Ctrl+F`:

| Marcador | Conteúdo |
|---|---|
| `DADOS ESTRUTURADOS` | Informações da empresa para o Google |
| `01 · NAVBAR` | Menu e barra de urgência |
| `02 · HERO` | Título, botões e foto do topo |
| `03 · SOBRE` | Apresentação e foto do responsável técnico |
| `04 · SERVIÇOS` | Grade de serviços |
| `05 · DIFERENCIAIS` | Diferenciais e chamada para agendar |
| `06 · NOSSO ESPAÇO` | Endereço e galeria |
| `07 · COMO FUNCIONA` | Passos do atendimento |
| `08 · DEPOIMENTOS` | Vídeos dos pacientes |
| `09 · FAQ` | Perguntas frequentes |
| `10 · AGENDAMENTO` | Formulário |
| `11 · CONTATO` | Telefones, redes e mapa |
| `12 · RODAPÉ` | Dados da empresa |
| `POLÍTICA DE PRIVACIDADE (modal)` | Texto da política (LGPD) |

### Trocar fotos

Substitua o arquivo em `assets/` mantendo o mesmo nome. Proporções usadas: `hero.jpg` e `patrick.jpg` em 4:5, `espaco-1.jpg` em 2:3 e `espaco-2.jpg` e `espaco-3.jpg` em 4:3. Se a cena mudar, atualize também o texto `alt` e a legenda.

## Publicar uma alteração

O GitHub Pages publica o ramo `main` automaticamente:

```
git add .
git commit -m "Descreva a alteração"
git push
```

O site costuma atualizar em 1 a 3 minutos. Se a versão antiga continuar aparecendo, use `Ctrl+F5`.

## Agendamento (Google Apps Script)

O passo a passo da instalação está no início do `apps-script.gs`.

**Depois de alterar o script**, cole o código em [script.google.com](https://script.google.com), na conta Google da Viana Care, e vá em *Implantar → Gerenciar implantações → editar → Nova versão → Implantar*. O endereço `/exec` continua o mesmo. Só enviar ao GitHub não atualiza o agendamento.

## Domínio

`vianacaresaude.com` está registrado na Hostinger e vence em **26/12/2027**. Registros DNS usados pelo site:

| Tipo | Nome | Valor |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `albertvian.github.io` |

Se o domínio mudar, atualize o `CNAME` e os endereços em canonical, Open Graph e JSON-LD no `index.html`.

## Conferir antes de publicar

- **Celular:** o menu abre e fecha, e as fotos aparecem bem cortadas.
- **Formulário:** o envio vazio mostra os erros. Um agendamento de teste chega à agenda e ao e-mail (apague o evento depois).
- **Serviços:** "Solicitar atendimento" abre o formulário com o serviço já escolhido.
- **Vídeos:** tocam com som, e iniciar um pausa o outro.
- **Assistente:** "sangramento" mostra o aviso de emergência.

## Cuidados com o conteúdo

- Este repositório é público: não envie documentos, dados ou fotos originais de pacientes. Arquivos apagados continuam no histórico.
- Publique imagens de pacientes só com autorização por escrito, e não mostre feridas expostas nem "antes e depois".
- Apresente ozonioterapia, laserterapia e saúde integrativa como terapias complementares, indicadas após avaliação.
- Siga as normas do COFEN sobre publicidade em enfermagem e não divulgue preços.

## Ideias para o futuro

- Gerar o CSS do Tailwind em um build, para o site carregar mais rápido
- Salvar as solicitações também em uma planilha Google
- Enviar lembrete ao paciente no dia anterior
- Criar uma página para cursos e treinamentos
