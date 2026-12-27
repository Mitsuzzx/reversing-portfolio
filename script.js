const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const output = document.querySelector('#terminal-output');
const terminalContent = document.querySelector('#terminal-content');
const commandInput = document.querySelector('#terminal-input');
const commandForm = document.querySelector('#terminal-form');
const skipButton = document.querySelector('#skip-intro');

if (output && terminalContent && commandInput && commandForm) {
  const pages = {
    assembly: { title: 'Assembly & reversa', href: 'pages/assembly.html', detail: 'Instruções, registradores e o caminho do código até o binário.' },
    ida: { title: 'IDA Pro & Ghidra', href: 'pages/ida-ghidra.html', detail: 'Ferramentas pra navegar por funções e entender binários.' },
    ghidra: { title: 'IDA Pro & Ghidra', href: 'pages/ida-ghidra.html', detail: 'Ferramentas pra navegar por funções e entender binários.' },
    promon: { title: 'Promon & proteções', href: 'pages/protecoes.html', detail: 'Curiosidade sobre anti-tamper e integridade de aplicativos.' },
    protecoes: { title: 'Promon & proteções', href: 'pages/protecoes.html', detail: 'Curiosidade sobre anti-tamper e integridade de aplicativos.' },
    'anti-cheats': { title: 'Anti-cheats', href: 'pages/anti-cheats.html', detail: 'O lado defensivo da segurança de jogos.' },
    jogos: { title: 'Anti-cheats', href: 'pages/anti-cheats.html', detail: 'O lado defensivo da segurança de jogos.' }
  };
  const fileAliases = { 'ida-ghidra': 'ida', protecoes: 'promon', promon: 'promon', 'anti-cheats': 'anti-cheats', jogos: 'anti-cheats' };
  const notes = {
    assembly: 'Estou estudando instruções, registradores e fluxo de controle, usando programas pequenos que eu mesma compilei.',
    ida: 'Quero aprender a navegar por funções, referências e pseudocódigo, sempre conferindo o que a ferramenta sugere.',
    promon: 'Tenho curiosidade sobre anti-tamper e integridade de aplicativos. Pesquisas desse tipo ficam em laboratório e com autorização.',
    'anti-cheats': 'Me interessa o lado defensivo: validação, integridade e como evitar falsos positivos em jogos.'
  };

  const transcript = [
    { command: 'whoami', lines: ['Mitsuzzx', 'curiosa por tecnologia, jogos e pelo que acontece por baixo do capô.'] },
    { command: 'cat sobre.md', lines: ['Oi! Esse é meu caderno pessoal.', 'Anoto aqui o que venho estudando sobre engenharia reversa e segurança de software.'] },
    { command: 'ls ./estudos', files: ['assembly', 'ida-ghidra', 'protecoes', 'anti-cheats'] },
    { command: 'cat agora.txt', lines: ['Aprendendo, testando em laboratório e documentando.', 'Os links abaixo abrem as páginas de cada assunto.'] }
  ];

  let skipAnimation = reducedMotion;
  let introFinished = false;
  let finishIntro;
  const introPromise = new Promise((resolve) => { finishIntro = resolve; });
  const pause = (duration) => new Promise((resolve) => window.setTimeout(resolve, skipAnimation ? 0 : duration));

  const scrollToBottom = () => {
    terminalContent.scrollTop = terminalContent.scrollHeight;
  };

  const addEntry = () => {
    const entry = document.createElement('article');
    entry.className = 'terminal-entry';
    output.append(entry);
    return entry;
  };

  const makePrompt = () => {
    const prompt = document.createElement('span');
    prompt.className = 'shell-prompt';
    const user = document.createElement('span');
    user.textContent = 'mitsuzzx';
    const host = document.createElement('b');
    host.textContent = '@';
    const home = document.createElement('em');
    home.textContent = '~';
    const arrow = document.createElement('strong');
    arrow.textContent = '❯';
    prompt.append(user, host, document.createTextNode('lab '), home, document.createTextNode(' '), arrow);
    return prompt;
  };

  const addCommand = (entry, command, animated) => new Promise(async (resolve) => {
    const echo = document.createElement('p');
    echo.className = 'command-echo';
    const typed = document.createElement('span');
    echo.append(makePrompt(), document.createTextNode(' '), typed);
    entry.append(echo);
    if (animated && !skipAnimation) {
      for (const character of command) {
        typed.textContent += character;
        scrollToBottom();
        await pause(34);
      }
    } else {
      typed.textContent = command;
    }
    resolve();
  });

  const addTextLines = async (entry, lines, animated) => {
    const result = document.createElement('div');
    result.className = 'command-result';
    entry.append(result);
    for (const text of lines) {
      const line = document.createElement('div');
      line.textContent = text;
      result.append(line);
      scrollToBottom();
      if (animated) await pause(160);
    }
  };

  const addTopicList = async (entry, animated) => {
    const list = document.createElement('div');
    list.className = 'result-list';
    entry.append(list);
    for (const key of ['assembly', 'ida', 'promon', 'anti-cheats']) {
      const page = pages[key];
      const line = document.createElement('div');
      line.className = 'result-item';
      const link = document.createElement('a');
      link.href = page.href;
      link.textContent = `${key}/`;
      line.append(link, document.createTextNode(`  ${page.detail}`));
      list.append(line);
      scrollToBottom();
      if (animated) await pause(110);
    }
  };

  const addPageResult = async (entry, key) => {
    const page = pages[key];
    const result = document.createElement('div');
    result.className = 'command-result';
    const heading = document.createElement('span');
    heading.className = 'result-heading';
    heading.textContent = `./${key} — ${page.title}`;
    const detail = document.createElement('div');
    detail.textContent = notes[key] || page.detail;
    const link = document.createElement('a');
    link.className = 'result-link';
    link.href = page.href;
    link.textContent = 'abrir página ↗';
    result.append(heading, detail, link);
    entry.append(result);
  };

  const printIntroItem = async (item, animated) => {
    const entry = addEntry();
    await addCommand(entry, item.command, animated);
    if (item.files) await addTopicList(entry, animated);
    else await addTextLines(entry, item.lines, animated);
  };

  const runIntro = async () => {
    for (const item of transcript) await printIntroItem(item, true);
    introFinished = true;
    skipButton.hidden = true;
    finishIntro();
    scrollToBottom();
  };

  skipButton?.addEventListener('click', () => {
    skipAnimation = true;
    skipButton.textContent = 'carregando...';
  });

  const executeCommand = async (rawCommand) => {
    const command = rawCommand.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!command) return;
    if (command === 'clear') {
      output.replaceChildren();
      return;
    }

    const entry = addEntry();
    await addCommand(entry, rawCommand.trim(), false);
    if (command === 'help') {
      await addTextLines(entry, ['comandos disponíveis:', 'whoami · cat sobre.md · ls ./estudos', 'cat <assunto>.md · open <assunto> · github · clear'], false);
    } else if (command === 'whoami') {
      await addTextLines(entry, ['Mitsuzzx', 'curiosa por tecnologia, jogos e pelo que acontece por baixo do capô.'], false);
    } else if (command === 'cat sobre.md' || command === 'cat ~/sobre.md') {
      await addTextLines(entry, ['Oi! Esse é meu caderno pessoal.', 'Anoto aqui o que venho estudando sobre engenharia reversa e segurança de software.'], false);
    } else if (command === 'cat agora.txt' || command === 'cat ~/agora.txt') {
      await addTextLines(entry, ['Aprendendo, testando em laboratório e documentando.', 'Os links abaixo abrem as páginas de cada assunto.'], false);
    } else if (command === 'ls' || command === 'ls ./estudos' || command === 'ls ~/estudos') {
      await addTopicList(entry, false);
    } else if (command.startsWith('cat ')) {
      const file = command.slice(4).replace(/^\.\//, '').replace(/\.md$/, '');
      const key = fileAliases[file] || file;
      if (pages[key]) await addPageResult(entry, key);
      else await addTextLines(entry, [`arquivo não encontrado: ${file}`, "usa 'ls ./estudos' pra listar as notas."], false);
    } else if (command.startsWith('open ')) {
      const subject = command.slice(5).replace(/\.html$/, '').replace(/\/$/, '');
      const key = fileAliases[subject] || subject;
      if (pages[key]) await addPageResult(entry, key);
      else await addTextLines(entry, [`não encontrei "${subject}". usa ls ./estudos pra ver os assuntos.`], false);
    } else if (command === 'github') {
      const result = document.createElement('div');
      result.className = 'command-result';
      result.append(document.createTextNode('meus repositórios: '));
      const link = document.createElement('a');
      link.className = 'result-link';
      link.href = 'https://github.com/Mitsuzzx';
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = 'github.com/Mitsuzzx ↗';
      result.append(link);
      entry.append(result);
    } else {
      await addTextLines(entry, [`comando não encontrado: ${command}`, "digita 'help' pra ver o que funciona por aqui."], false);
    }
    scrollToBottom();
  };

  runIntro();
  commandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const command = commandInput.value;
    commandInput.value = '';
    if (!introFinished) {
      skipAnimation = true;
      await introPromise;
    }
    await executeCommand(command);
    commandInput.focus();
  });

  terminalContent.addEventListener('click', (event) => {
    if (event.target === terminalContent || event.target.classList.contains('terminal-session')) commandInput.focus();
  });
}
