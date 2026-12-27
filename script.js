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

const canvas = document.querySelector('#particle-field');
const context = canvas?.getContext('2d');
if (canvas && context && !reducedMotion) {
  let width = 0;
  let height = 0;
  let frame = 0;
  let particles = [];
  const pointer = { x: -1000, y: -1000 };

  const resizeCanvas = () => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const count = Math.min(58, Math.max(22, Math.floor(width / 22)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      radius: Math.random() * 1.3 + 0.5
    }));
  };

  const drawParticles = () => {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i += 1) {
      const particle = particles[i];
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > height) particle.vy *= -1;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = 'rgba(183, 239, 101, 0.5)';
      context.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const other = particles[j];
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 112) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(130, 183, 75, ${0.16 * (1 - distance / 112)})`;
          context.stroke();
        }
      }

      const pointerDistance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
      if (pointerDistance < 135) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(pointer.x, pointer.y);
        context.strokeStyle = `rgba(183, 239, 101, ${0.27 * (1 - pointerDistance / 135)})`;
        context.stroke();
      }
    }
    frame = window.requestAnimationFrame(drawParticles);
  };

  resizeCanvas();
  drawParticles();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pointermove', (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(frame);
    } else {
      drawParticles();
    }
  });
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
