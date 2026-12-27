const conversation = document.querySelector('#conversation');
const conversationOutput = document.querySelector('#conversation-output');
const form = document.querySelector('#terminal-form');
const input = document.querySelector('#command-input');
const skipIntroButton = document.querySelector('#skip-intro');
const statusPanel = document.querySelector('#assistant-status');
const statusTitle = document.querySelector('#status-title');
const statusDetail = document.querySelector('#status-detail');
const statusChip = document.querySelector('#status-chip');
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
  const aliases = { 'ida-ghidra': 'ida', promon: 'promon', protecoes: 'promon', 'anti-cheats': 'anti-cheats', jogos: 'anti-cheats' };
  const changedFiles = [
    { name: 'index.html', detail: 'Adiciona a mascote e o indicador de estado ao terminal.' },
    { name: 'terminal-effects.css', detail: 'Anima a mascote de forma diferente enquanto pensa, executa e fica pronta.' },
    { name: 'script.js', detail: 'Atualiza o estado visual durante a introdução e os comandos.' }
  ];
  let skipTyping = reducedMotion;
  let introDone = false;
  let resolveIntro;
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
    title.textContent = 'Mascote e indicador de atividade';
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
    if (skipIntroButton) skipIntroButton.hidden = true;
    setStatus('ready', 'Mitsuzzx está pronta', 'pode mandar um comando...', 'pronta');
    resolveIntro();
  };

  const respond = async (raw) => {
    const command = raw.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!command) return;
    if (command === 'clear') {
      conversationOutput.replaceChildren();
      setStatus('ready', 'Mitsuzzx está pronta', 'terminal limpo · pode continuar', 'pronta');
      return;
    }
    setStatus('thinking', 'Mitsuzzx está pensando', 'lendo seu comando...', 'pensando');
    await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 0 : 420));
    setStatus('executing', 'Mitsuzzx está executando', command, 'executando');
    const { body } = makeTurn(raw.trim());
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
      addParagraph(body, 'Meus projetos e repositórios:');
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
