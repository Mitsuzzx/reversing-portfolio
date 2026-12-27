const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealItems = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
}

const terminalForm = document.querySelector('#terminal-form');
const terminalInput = document.querySelector('#terminal-input');
const terminalHistory = document.querySelector('#terminal-history');

if (terminalForm && terminalInput && terminalHistory) {
  const commands = {
    help: { text: 'comandos: help · sobre · estudos · github · clear' },
    sobre: { text: 'sou a Mitsuzzx; esse é meu caderno de estudos.', href: 'pages/sobre.html', label: 'abrir sobre mim ↗' },
    estudos: { text: 'Assembly, IDA Pro, Ghidra, Promon e segurança de jogos.', href: '#assuntos', label: 'ver assuntos ↓' },
    github: { text: 'meus projetos e repositórios:', href: 'https://github.com/Mitsuzzx', label: 'github.com/Mitsuzzx ↗', external: true }
  };

  terminalForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const command = terminalInput.value.trim().toLowerCase();
    if (!command) return;
    if (command === 'clear') {
      terminalHistory.replaceChildren();
      terminalInput.value = '';
      return;
    }

    const line = document.createElement('p');
    const prompt = document.createElement('span');
    prompt.className = 'term-prompt';
    prompt.textContent = '➜';
    line.append(prompt, document.createTextNode(` ${command}`));
    terminalHistory.append(line);

    const response = document.createElement('p');
    response.className = 'term-output';
    const result = Object.hasOwn(commands, command) ? commands[command] : null;
    response.append(document.createTextNode(result ? result.text : `comando não encontrado: ${command}. digita 'help'.`));
    if (result?.href) {
      response.append(document.createTextNode(' '));
      const link = document.createElement('a');
      link.href = result.href;
      link.textContent = result.label;
      if (result.external) {
        link.target = '_blank';
        link.rel = 'noreferrer';
      }
      response.append(link);
    }
    terminalHistory.append(response);
    terminalInput.value = '';
    terminalHistory.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}
