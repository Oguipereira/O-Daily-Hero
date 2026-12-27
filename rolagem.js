/*
 * Só no celular, no "Como funciona":
 *  - passo 1: a maquete da casa, e o herói vai andando até o armário conforme a pessoa rola a página;
 *  - passo 2: os desenhos dos 3 passos aparecem um a um e depois vão para os lugares 1, 2 e 3.
 * Tudo é guiado pela rolagem (nada fica rodando sozinho). No computador, continua o celular com vídeo.
 */
(function () {
  const celular = matchMedia('(max-width: 980px)');
  const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  function progresso(bloco, palco) {
    const r = bloco.getBoundingClientRect();
    const topo = parseFloat(getComputedStyle(palco).top) || 0;
    const total = r.height - palco.offsetHeight;
    return total > 0 ? limita((topo - r.top) / total) : 0;
  }

  // ------------------------------------------------------------ passo 1: casa
  const IMG = [1151, 686]; // maquete em meia resolução (px)
  const tela = (gx, gz) => [(1151 + 70.711 * (gx - gz)) / 2, (312.732 + 35.355 * (gx + gz)) / 2];
  // caminho pelas portas: cozinha -> sala -> quarto -> armário (o mesmo mapa do app)
  const ROTA = [[6, 7], [5, 7], [4, 7], [3, 7], [2, 7], [2, 6], [2, 5], [2, 4], [2, 3], [2, 2], [3, 2], [3, 1]].map(([x, z]) => tela(x + 0.5, z + 0.5));
  const trechos = ROTA.slice(1).map((p, i) => Math.hypot(p[0] - ROTA[i][0], p[1] - ROTA[i][1]));
  const total = trechos.reduce((s, d) => s + d, 0);
  function pontoNaRota(t) {
    let d = t * total;
    for (let i = 0; i < trechos.length; i++) {
      if (d <= trechos[i]) { const k = d / trechos[i]; return [ROTA[i][0] + (ROTA[i + 1][0] - ROTA[i][0]) * k, ROTA[i][1] + (ROTA[i + 1][1] - ROTA[i][1]) * k]; }
      d -= trechos[i];
    }
    return ROTA[ROTA.length - 1];
  }

  const casa = document.querySelector('.rola-casa');
  if (casa && window.HeroiDailyHero) {
    const palco = casa.querySelector('.rola-palco');
    const janela = casa.querySelector('.casa-janela');
    const mundo = casa.querySelector('.casa-mundo');
    const heroiEl = casa.querySelector('.casa-heroi');
    const balao = casa.querySelector('.casa-balao');
    const feito = casa.querySelector('.rola-feito');
    const A = { pele: 'p3', cabelo: 'curto', corCabelo: 'castanho', camisa: 'azul', capa: 'amarelo', oculos: false };
    let estado = '', anterior = null, parou = null, olhaEsquerda = false;
    const ZOOM = 2.6;

    function desenhar(e) {
      if (e === estado) return;
      estado = e;
      heroiEl.innerHTML = window.HeroiDailyHero.desenhar(A, e);
    }

    function atualizar() {
      if (!celular.matches) return;
      const p = progresso(casa, palco);
      const jw = janela.clientWidth, jh = janela.clientHeight;
      const mw = jw * ZOOM, mh = mw * IMG[1] / IMG[0], k = mw / IMG[0];
      mundo.style.width = mw + 'px';
      const t = limita((p - 0.04) / 0.8);
      const [x, y] = pontoNaRota(t);
      const hw = 67 * k * 1.05, hh = hw * 1.76;
      heroiEl.style.width = hw + 'px';
      heroiEl.style.height = hh + 'px';
      heroiEl.style.left = x * k - hw / 2 + 'px';
      heroiEl.style.top = y * k - hh * (170 / 176) + 'px';
      // câmera segue o herói, sem sair da maquete
      const tx = limita(jw / 2 - x * k, jw - mw, 0), ty = limita(jh * 0.6 - y * k, jh - mh, 0);
      mundo.style.transform = `translate(${tx}px, ${ty}px)`;
      // vira para o lado em que anda
      if (anterior && Math.abs(x - anterior) > 0.2) olhaEsquerda = x < anterior;
      anterior = x;
      const chegou = t >= 1;
      desenhar(chegou ? 'comemora' : 'parado');
      const svg = heroiEl.querySelector('svg');
      if (svg) {
        svg.style.transform = olhaEsquerda && !chegou ? 'scaleX(-1)' : '';
        if (!chegou) { svg.classList.add('anda'); clearTimeout(parou); parou = setTimeout(() => svg.classList.remove('anda'), 160); }
      }
      balao.classList.toggle('cumprida', chegou);
      feito.classList.toggle('mostra', chegou);
      const [bx, by] = [704.5, 132];
      balao.style.left = bx * k + 'px';
      balao.style.top = by * k + 'px';
    }
    addEventListener('scroll', () => requestAnimationFrame(atualizar), { passive: true });
    addEventListener('resize', atualizar);
    atualizar();
  }

  // ------------------------------------------------------------ passo 2: os passos em desenho
  const pas = document.querySelector('.rola-passos');
  if (pas) {
    const palco = pas.querySelector('.rola-palco');
    const cenas = [...pas.querySelectorAll('.passos-cena img')];
    const legenda = pas.querySelector('.passos-legenda');
    const etiqueta = pas.querySelector('.rola-etiqueta');
    const vagas = [...pas.querySelectorAll('.vaga')];
    const feito = pas.querySelector('.rola-feito');
    const NOMES = ['1. Pegar a roupa', '2. Vestir', '3. Calçar o sapato'];
    function atualizar() {
      if (!celular.matches) return;
      const p = progresso(pas, palco);
      const i = p < 0.2 ? 0 : p < 0.4 ? 1 : 2;
      cenas.forEach((c, k) => c.classList.toggle('ativo', k === i));
      legenda.textContent = NOMES[i];
      const ordenando = p >= 0.58;
      pas.classList.toggle('ordenando', ordenando);
      etiqueta.textContent = ordenando ? 'Agora a criança põe na ordem' : 'Assista ao herói';
      vagas.forEach((v, k) => v.classList.toggle('cheia', p >= 0.64 + k * 0.08));
      feito.classList.toggle('mostra', p >= 0.86);
    }
    addEventListener('scroll', () => requestAnimationFrame(atualizar), { passive: true });
    addEventListener('resize', atualizar);
    atualizar();
  }
})();
