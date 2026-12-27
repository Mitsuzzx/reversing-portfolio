const conversation = document.querySelector('#conversation');
const conversationOutput = document.querySelector('#conversation-output');
const form = document.querySelector('#terminal-form');
const input = document.querySelector('#command-input');
const skipIntroButton = document.querySelector('#skip-intro');
const statusPanel = document.querySelector('#assistant-status');
const statusTitle = document.querySelector('#status-title');
const statusDetail = document.querySelector('#status-detail');
const statusChip = document.querySelector('#status-chip');
const workspaceLayout = document.querySelector('#workspace-layout');
const codePanel = document.querySelector('#code-panel');
const codePanelClose = document.querySelector('#code-panel-close');
const codeFileName = document.querySelector('#code-file-name');
const codeFileState = document.querySelector('#code-file-state');
const codeLines = document.querySelector('#code-lines');
const codeFooterStatus = document.querySelector('#code-footer-status');
const codePanelLink = document.querySelector('#code-panel-link');
const editorTabs = document.querySelector('#editor-tabs');
const treeFiles = document.querySelectorAll('.tree-file');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (conversation && conversationOutput && form && input) {
  const topics = {
    assembly: { title: 'Assembly & engenharia reversa', href: 'pages/assembly.html', summary: 'Instruções, registradores e como acompanhar o fluxo de um programa compilado.' },
    ida: { title: 'IDA Pro & Ghidra', href: 'pages/ida-ghidra.html', summary: 'Ferramentas para explorar funções, referências e pseudocódigo.' },
    ghidra: { title: 'IDA Pro & Ghidra', href: 'pages/ida-ghidra.html', summary: 'Ferramentas para explorar funções, referências e pseudocódigo.' },
    promon: { title: 'Promon & proteções', href: 'pages/protecoes.html', summary: 'Interesse em proteção de aplicativos e conceitos anti-tamper.' },
    protecoes: { title: 'Promon & proteções', href: 'pages/protecoes.html', summary: 'Interesse em proteção de aplicativos e conceitos anti-tamper.' },
    'anti-cheats': { title: 'Anti-cheats', href: 'pages/anti-cheats.html', summary: 'O lado defensivo da segurança em jogos.' },
    jogos: { title: 'Anti-cheats', href: 'pages/anti-cheats.html', summary: 'O lado defensivo da segurança em jogos.' }
  };
  const aliases = { 'ida-ghidra': 'ida', ghidra: 'ida', promon: 'promon', protecoes: 'promon', 'anti-cheats': 'anti-cheats', jogos: 'anti-cheats' };
  const changedFiles = [
    { name: 'index.html', detail: 'Adiciona árvore de arquivos e abas ao editor.' },
    { name: 'script.js', detail: 'Conecta arquivos e abas aos comandos e colore os trechos digitados.' },
    { name: 'terminal-changes.css', detail: 'Estiliza a árvore, abas, cores de sintaxe e cursor.' },
    { name: 'README.md', detail: 'Documenta a navegação visual do editor.' }
  ];
  const workspaceScenes = {
    github: {
      file: 'perfil.json',
      lines: ['{', '  "user": "Mitsuzzx",', '  "interesses": [', '    "engenharia reversa",', '    "segurança de jogos"', '  ],', '  "repositorio": "reversing-portfolio",', '  "perfil": "github.com/Mitsuzzx"', '}'],
      href: 'https://github.com/Mitsuzzx',
      link: 'abrir perfil no GitHub ↗'
    },
    about: {
      file: 'sobre.md',
      lines: ['# Mitsuzzx', '', 'Estudante de engenharia reversa,', 'Assembly e segurança de software.', '', 'Curiosa sobre o que acontece', 'por baixo do capô.'],
      href: 'pages/sobre.html',
      link: 'ler sobre mim ↗'
    },
    listing: {
      file: 'estudos/README.md',
      lines: ['estudos/', '├── assembly.md', '├── ida-ghidra.md', '├── protecoes.md', '└── anti-cheats.md'],
      href: 'pages/assembly.html',
      link: 'explorar estudos ↗'
    },
    assembly: {
      file: 'estudos/assembly.md',
      lines: ['# Assembly', '', 'registradores → dados temporários', 'instruções → operações da CPU', 'fluxo → saltos e chamadas', '', 'objetivo: entender, não adivinhar.'],
      href: 'pages/assembly.html',
      link: 'abrir página de Assembly ↗'
    },
    ida: {
      file: 'estudos/ida-ghidra.md',
      lines: ['# Análise de binários', '', '1. identificar funções', '2. seguir referências', '3. comparar pseudocódigo', '4. registrar hipóteses', '', 'ferramentas: IDA Pro · Ghidra'],
      href: 'pages/ida-ghidra.html',
      link: 'abrir página de ferramentas ↗'
    },
    promon: {
      file: 'estudos/protecoes.md',
      lines: ['# Proteções de aplicativos', '', 'observar mecanismos anti-tamper', 'estudar em laboratório autorizado', 'documentar comportamento e limites', '', 'sem contornar apps de terceiros.'],
      href: 'pages/protecoes.html',
      link: 'abrir página de proteções ↗'
    },
    cheats: {
      file: 'estudos/anti-cheats.md',
      lines: ['# Segurança em jogos', '', 'integridade do cliente', 'validação no servidor', 'detecção e resposta', '', 'foco: arquitetura defensiva.'],
      href: 'pages/anti-cheats.html',
      link: 'abrir página de anti-cheats ↗'
    },
    diff: {
      file: 'git diff -- portfolio',
      lines: ['diff --git a/index.html b/index.html', '+ <div class="workspace-layout">', '+   <section class="terminal-pane">', '+   <aside class="code-panel">', '+     prévia ilustrativa de código', '+   </aside>', '+ </div>'],
      link: 'ver prévia da atualização'
    },
    help: {
      file: 'comandos.txt',
      lines: ['help             lista de comandos', 'whoami           sobre mim', 'ls ./estudos     lista os temas', 'cat <tema>.md    resumo de um tema', 'open <tema>      abre a página', 'github           perfil e repositórios', 'git diff         prévia da interface'],
      href: 'pages/sobre.html',
      link: 'começar por aqui ↗'
    },
    shell: {
      file: 'workspace.log',
      lines: ['# comando recebido', '> aguardando retorno...', '', 'Este painel é uma simulação visual.'],
      link: ''
    },
    clear: {
      file: 'terminal/reset.log',
      lines: ['> clear', 'limpando histórico visual...', 'workspace pronto para o próximo comando.'],
      link: ''
    }
  };
  let skipTyping = reducedMotion;
  let introDone = false;
  let resolveIntro;
  let workspaceRun = 0;
  let activeSceneKey = '';
  const openSceneKeys = [];
  const introReady = new Promise((resolve) => { resolveIntro = resolve; });
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, skipTyping ? 0 : ms));

  const setStatus = (state, title, detail, chip) => {
    if (!statusPanel || !statusTitle || !statusDetail || !statusChip) return;
    statusPanel.dataset.state = state;
    statusTitle.replaceChildren(document.createTextNode(title));
    const dots = document.createElement('span');
    dots.className = 'status-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 3; index += 1) dots.append(document.createElement('i'));
    statusTitle.append(dots);
    statusDetail.textContent = detail;
    statusChip.textContent = chip;
  };

  const scrollToEnd = () => { conversation.scrollTop = conversation.scrollHeight; };
  const renderEditorTabs = () => {
    if (!editorTabs) return;
    editorTabs.replaceChildren();
    for (const key of openSceneKeys) {
      const scene = workspaceScenes[key];
      const tab = document.createElement('button');
      tab.className = 'editor-tab';
      tab.type = 'button';
      tab.setAttribute('aria-pressed', String(key === activeSceneKey));
      tab.classList.toggle('is-active', key === activeSceneKey);
      tab.dataset.sceneKey = key;
      const icon = document.createElement('span');
      icon.className = `file-type-icon ${scene.file.endsWith('.json') ? 'type-json' : 'type-md'}`;
      icon.textContent = scene.file.endsWith('.json') ? '{ }' : 'M';
      const label = document.createElement('span');
      label.textContent = scene.file.split('/').at(-1);
      tab.append(icon, label);
      tab.addEventListener('click', () => showWorkspace(scene));
      editorTabs.append(tab);
    }
  };

  const highlightSegments = (line, file) => {
    if (!line) return [];
    if (line.trim().startsWith('#') || line.trim().startsWith(';')) {
      const prefixLength = line.trim().startsWith(';') ? line.indexOf(';') + 1 : line.indexOf('#') + 1;
      return [
        { text: line.slice(0, prefixLength), tone: 'punctuation' },
        { text: line.slice(prefixLength), tone: 'comment' }
      ];
    }
    if (file.endsWith('.json')) {
      const match = line.match(/^(\s*)("(?:[^"\\]|\\.)+")(:\s*)("(?:[^"\\]|\\.)*"|[^,]+)(,?)$/);
      if (match) return [
        { text: match[1], tone: 'normal' },
        { text: match[2], tone: 'key' },
        { text: match[3], tone: 'punctuation' },
        { text: match[4], tone: 'string' },
        { text: match[5], tone: 'punctuation' }
      ];
    }
    if (line.trimStart().startsWith('+')) return [{ text: line, tone: 'added' }];
    if (line.trimStart().startsWith('-')) return [{ text: line, tone: 'removed' }];
    const commandMatch = line.match(/^(\s*)(help|whoami|ls|cat|open|github|git diff)\b(.*)$/);
    if (commandMatch) return [
      { text: commandMatch[1], tone: 'normal' },
      { text: commandMatch[2], tone: 'keyword' },
      { text: commandMatch[3], tone: 'normal' }
    ];
    return [{ text: line, tone: 'normal' }];
  };

  const sceneForCommand = (command) => {
    if (command === 'clear') return workspaceScenes.clear;
    if (command === 'github') return workspaceScenes.github;
    if (command === 'git diff' || command === 'diff') return workspaceScenes.diff;
    if (command === 'help' || command === '?') return workspaceScenes.help;
    if (command === 'whoami' || ['cat sobre.md', 'cat ~/sobre.md', 'cat readme.md'].includes(command)) return workspaceScenes.about;
    if (['ls', 'ls estudos', 'ls ./estudos', 'ls ~/estudos'].includes(command)) return workspaceScenes.listing;
    if (command.startsWith('cat ') || command.startsWith('open ')) {
      const filename = command.startsWith('cat ') ? command.slice(4) : command.slice(5);
      const subject = filename.replace(/^\.\//, '').replace(/\.md$/, '').replace(/\.html$/, '').replace(/\/$/, '');
      const key = aliases[subject] || subject;
      if (['assembly', 'ida', 'promon'].includes(key)) return workspaceScenes[key];
      if (['anti-cheats', 'jogos'].includes(key)) return workspaceScenes.cheats;
    }
    return { ...workspaceScenes.shell, lines: ['# comando recebido', `> ${command}`, '', 'Prévia visual; nenhum arquivo foi alterado.'] };
  };

  const showWorkspace = async (scene) => {
    if (!codePanel || !workspaceLayout || !codeLines || !codeFileName || !codeFileState || !codeFooterStatus || !codePanelLink) return;
    const currentRun = ++workspaceRun;
    const sceneKey = Object.keys(workspaceScenes).find((key) => workspaceScenes[key].file === scene.file) || 'shell';
    activeSceneKey = sceneKey;
    if (!openSceneKeys.includes(sceneKey)) {
      openSceneKeys.push(sceneKey);
      if (openSceneKeys.length > 5) openSceneKeys.shift();
    }
    renderEditorTabs();
    treeFiles.forEach((button) => {
      const isActive = button.dataset.sceneKey === sceneKey;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    codePanel.hidden = false;
    workspaceLayout.classList.add('has-editor');
    codePanel.dataset.state = 'writing';
    codeFileName.textContent = scene.file;
    codeFileState.textContent = 'escrevendo';
    codeFooterStatus.textContent = '● executando';
    codeLines.replaceChildren();
    if (scene.href && scene.link) {
      codePanelLink.href = scene.href;
      codePanelLink.textContent = scene.link;
      codePanelLink.target = scene.href.startsWith('http') ? '_blank' : '_self';
      codePanelLink.rel = scene.href.startsWith('http') ? 'noreferrer' : '';
      codePanelLink.hidden = false;
    } else {
      codePanelLink.hidden = true;
    }

    for (const [index, line] of scene.lines.entries()) {
      if (currentRun !== workspaceRun) return;
      const row = document.createElement('span');
      row.className = 'code-line';
      const number = document.createElement('span');
      number.className = 'code-line-number';
      number.textContent = String(index + 1);
      const text = document.createElement('span');
      text.className = 'code-line-text';
      row.append(number, text);
      codeLines.append(row);
      const segments = highlightSegments(line, scene.file);
      if (segments.length === 0) {
        text.textContent = ' ';
      } else {
        for (const segment of segments) {
          const token = document.createElement('span');
          token.className = `code-token token-${segment.tone}`;
          text.append(token);
          for (const character of segment.text) {
            if (currentRun !== workspaceRun) return;
            token.textContent += character;
            if (!reducedMotion && !skipTyping) await new Promise((resolve) => window.setTimeout(resolve, 9));
          }
        }
      }
      if (!reducedMotion && !skipTyping) await new Promise((resolve) => window.setTimeout(resolve, 55));
    }

    if (currentRun !== workspaceRun) return;
    codePanel.dataset.state = 'ready';
    codeFileState.textContent = 'pronto';
    codeFooterStatus.textContent = '● pronto';
  };

  const hideWorkspace = () => {
    workspaceRun += 1;
    codePanel?.setAttribute('hidden', '');
    workspaceLayout?.classList.remove('has-editor');
  };

  codePanelClose?.addEventListener('click', hideWorkspace);
  treeFiles.forEach((button) => {
    button.addEventListener('click', () => {
      const scene = workspaceScenes[button.dataset.sceneKey];
      if (scene) showWorkspace(scene);
    });
  });

  const makeTurn = (command) => {
    const turn = document.createElement('article');
    turn.className = 'turn';
    const prompt = document.createElement('p');
    prompt.className = 'user-command';
    const mark = document.createElement('span');
    mark.className = 'prompt';
    mark.textContent = '>';
    const text = document.createElement('span');
    text.className = 'command-text';
    text.textContent = command;
    prompt.append(mark, text);
    const response = document.createElement('div');
    response.className = 'assistant-response';
    const bullet = document.createElement('span');
    bullet.className = 'response-mark';
    bullet.textContent = '●';
    const body = document.createElement('div');
    body.className = 'response-copy';
    response.append(bullet, body);
    turn.append(prompt, response);
    conversationOutput.append(turn);
    scrollToEnd();
    return { turn, body, commandText: text };
  };

  const typeCommand = async (target, command) => {
    if (skipTyping) {
      target.textContent = command;
      return;
    }
    target.textContent = '';
    for (const character of command) {
      target.textContent += character;
      scrollToEnd();
      await wait(30);
    }
  };

  const addParagraph = (container, text) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    container.append(paragraph);
    scrollToEnd();
    return paragraph;
  };

  const addTopicLinks = (container) => {
    const list = document.createElement('ul');
    list.className = 'response-links';
    for (const key of ['assembly', 'ida', 'promon', 'anti-cheats']) {
      const topic = topics[key];
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = topic.href;
      link.textContent = `${topic.title} — ${topic.summary}`;
      item.append(link);
      list.append(item);
    }
    container.append(list);
    scrollToEnd();
  };

  const addChangeDisclosure = (container) => {
    const disclosure = document.createElement('details');
    disclosure.className = 'change-disclosure';
    const summary = document.createElement('summary');
    const title = document.createElement('span');
    title.className = 'change-summary-title';
    title.textContent = 'Terminal dividido com prévia lateral';
    const meta = document.createElement('span');
    meta.className = 'change-summary-meta';
    meta.textContent = `${changedFiles.length} arquivos · abrir prévia`;
    summary.append(title, meta);

    const list = document.createElement('div');
    list.className = 'change-list';
    for (const file of changedFiles) {
      const item = document.createElement('div');
      item.className = 'change-file';
      const heading = document.createElement('div');
      heading.className = 'change-file-head';
      const name = document.createElement('code');
      name.className = 'change-file-name';
      name.textContent = file.name;
      const badge = document.createElement('span');
      badge.className = 'change-badge';
      badge.textContent = 'atualizado';
      const detail = document.createElement('p');
      detail.textContent = file.detail;
      heading.append(name, badge);
      item.append(heading, detail);
      list.append(item);
    }

    const note = document.createElement('div');
    note.className = 'change-disclosure-note';
    note.textContent = 'Prévia da última atualização do site; este terminal não edita arquivos.';
    disclosure.append(summary, list, note);
    container.append(disclosure);
    scrollToEnd();
  };

  const renderResponse = async (container, lines, animated) => {
    for (const line of lines) {
      addParagraph(container, line);
      if (animated) await wait(240);
    }
  };

  const showTopic = (container, key) => {
    const topic = topics[key];
    addParagraph(container, topic.title);
    addParagraph(container, topic.summary);
    const link = document.createElement('a');
    link.href = topic.href;
    link.textContent = 'abrir página ↗';
    container.append(link);
  };

  const startup = async () => {
    setStatus('thinking', 'Mitsuzzx está pensando', 'preparando o caderno...', 'pensando');
    const about = makeTurn('cat ~/sobre.md');
    setStatus('executing', 'Mitsuzzx está executando', 'cat ~/sobre.md', 'executando');
    await typeCommand(about.commandText, 'cat ~/sobre.md');
    setStatus('thinking', 'Mitsuzzx está pensando', 'organizando minhas anotações...', 'pensando');
    await renderResponse(about.body, [
      'Oi, sou a Mitsuzzx. Estudo engenharia reversa, Assembly e segurança de software.',
      'Gosto de entender como os programas funcionam por dentro — de análise de binários a proteções de aplicativos e jogos.',
      'Esse terminal é meu portfólio. Você pode explorar os assuntos com comandos ou pelos links.'
    ], true);
    const listing = makeTurn('ls ./estudos');
    setStatus('executing', 'Mitsuzzx está executando', 'ls ./estudos', 'executando');
    await typeCommand(listing.commandText, 'ls ./estudos');
    addTopicLinks(listing.body);
    addChangeDisclosure(listing.body);
    introDone = true;
    skipTyping = reducedMotion;
    if (skipIntroButton) skipIntroButton.hidden = true;
    setStatus('ready', 'Mitsuzzx está pronta', 'pode mandar um comando...', 'pronta');
    resolveIntro();
  };

  const respond = async (raw) => {
    const command = raw.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!command) return;
    if (command === 'clear') {
      conversationOutput.replaceChildren();
      setStatus('executing', 'Mitsuzzx está executando', 'limpando o histórico...', 'executando');
      await showWorkspace(sceneForCommand(command));
      setStatus('ready', 'Mitsuzzx está pronta', 'histórico limpo · pode continuar', 'pronta');
      return;
    }
    setStatus('thinking', 'Mitsuzzx está pensando', 'lendo seu comando...', 'pensando');
    await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 0 : 420));
    setStatus('executing', 'Mitsuzzx está executando', command, 'executando');
    const { body } = makeTurn(raw.trim());
    const workspacePromise = showWorkspace(sceneForCommand(command));
    if (command === 'help' || command === '?') {
      addParagraph(body, 'Comandos disponíveis: whoami · ls ./estudos · cat sobre.md · cat <assunto>.md · open <assunto> · github · git diff · clear');
      addParagraph(body, 'Exemplos: cat assembly.md · open ghidra · open anti-cheats · git diff');
    } else if (command === 'git diff' || command === 'diff') {
      addParagraph(body, 'Prévia da última atualização visual:');
      addChangeDisclosure(body);
    } else if (command === 'whoami') {
      await renderResponse(body, ['Mitsuzzx — curiosa por tecnologia, jogos e pelo que acontece por baixo do capô.', 'Esse é meu caderno pessoal de estudos.'], true);
    } else if (['ls', 'ls estudos', 'ls ./estudos', 'ls ~/estudos'].includes(command)) {
      addTopicLinks(body);
    } else if (['cat sobre.md', 'cat ~/sobre.md', 'cat readme.md'].includes(command)) {
      await renderResponse(body, ['Oi, sou a Mitsuzzx. Estudo engenharia reversa, Assembly e segurança de software.', 'Gosto de entender como os programas funcionam por dentro.'], true);
      const link = document.createElement('a');
      link.href = 'pages/sobre.html';
      link.textContent = 'mais sobre mim ↗';
      body.append(link);
    } else if (command.startsWith('cat ') || command.startsWith('open ')) {
      const filename = command.startsWith('cat ') ? command.slice(4) : command.slice(5);
      const subject = filename.replace(/^\.\//, '').replace(/\.md$/, '').replace(/\.html$/, '').replace(/\/$/, '');
      const key = aliases[subject] || subject;
      if (topics[key]) showTopic(body, key);
      else addParagraph(body, `Não encontrei "${subject}". Digita ls ./estudos pra ver os assuntos.`);
    } else if (command === 'github') {
      addParagraph(body, 'Carregando meu perfil e meus repositórios no painel ao lado:');
      const link = document.createElement('a');
      link.href = 'https://github.com/Mitsuzzx';
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = 'github.com/Mitsuzzx ↗';
      body.append(link);
    } else {
      addParagraph(body, `Comando de demonstração não reconhecido: ${command}`);
      addParagraph(body, "Digita help pra ver o que dá pra explorar por aqui.");
    }
    await workspacePromise;
    scrollToEnd();
    setStatus('ready', 'Mitsuzzx está pronta', 'pode mandar outro comando...', 'pronta');
  };

  skipIntroButton?.addEventListener('click', () => {
    skipTyping = true;
    skipIntroButton.textContent = 'pulando...';
  });

  const startupPromise = startup();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const command = input.value;
    input.value = '';
    if (!introDone) {
      skipTyping = true;
      await introReady;
    }
    await respond(command);
    input.focus();
  });

  input.addEventListener('keydown', async (event) => {
    if (event.key === 'Escape' && !introDone) {
      skipTyping = true;
      await startupPromise;
      input.focus();
    }
  });
}
