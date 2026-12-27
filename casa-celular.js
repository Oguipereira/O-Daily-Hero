/*
 * Só no celular, no "Como funciona" (versão leve):
 *  - passo 1: um cartão com a maquete da casa; o herói anda até o armário enquanto o cartão passa pela tela;
 *  - passo 2: um cartão com os desenhos dos 3 passos, que trocam enquanto o cartão passa, e os lugares 1, 2 e 3.
 * Os cartões têm o tamanho normal da página: a rolagem nunca fica presa.
 * Para não pesar: só calcula enquanto o cartão está na tela, no máximo uma vez por quadro, e só mexe em
 * transform (sem mudar tamanho nem posição de nada na página). As medidas são feitas só ao abrir e ao girar a tela.
 */
(function () {
  const celular = matchMedia('(max-width: 980px)');
  const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /** Liga um cartão à rolagem: chama aoRolar(p) com p de 0 (entrando por baixo) a 1 (saindo por cima). */
  function ligar(cartao, aoMedir, aoRolar) {
    let visivel = false, pedido = false, topoDoc = 0, alt = 0;
    const medir = () => {
      if (!celular.matches) return;
      const r = cartao.getBoundingClientRect();
      topoDoc = r.top + scrollY;
      alt = r.height;
      aoMedir();
      quadro();
    };
    const quadro = () => {
      pedido = false;
      if (!celular.matches) return;
      const vh = innerHeight, topo = topoDoc - scrollY;
      // começa quando o cartão aparece inteiro embaixo e termina quando chega no alto da tela
      aoRolar(limita((vh - alt - topo) / (vh - alt - vh * 0.08)));
    };
    new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) medir(); }).observe(cartao);
    addEventListener('scroll', () => { if (visivel && !pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
    addEventListener('resize', medir);
    medir();
  }

  // ------------------------------------------------------------ passo 1: casa
  const IMG = [1151, 686]; // maquete em meia resolução (px)
  const tela = (gx, gz) => [(1151 + 70.711 * (gx - gz)) / 2, (312.732 + 35.355 * (gx + gz)) / 2];
  // caminho pelas portas, com o mesmo mapa do app: cozinha -> sala -> quarto -> armário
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

  const casa = document.querySelector('.cartao-casa');
  if (casa && window.HeroiDailyHero) {
    const janela = casa.querySelector('.casa-janela');
    const mundo = casa.querySelector('.casa-mundo');
    const heroiEl = casa.querySelector('.casa-heroi');
    const balao = casa.querySelector('.casa-balao');
    const feito = casa.querySelector('.cartao-feito');
    const A = { pele: 'p3', cabelo: 'curto', corCabelo: 'castanho', camisa: 'azul', capa: 'amarelo', oculos: false };
    const ZOOM = 2.3;
    let jw = 0, jh = 0, mw = 0, mh = 0, k = 0, hw = 0, hh = 0;
    let estado = '', svg = null, anterior = null, esquerda = false, parou = null, chegouAntes = null;

    const desenhar = (e) => {
      if (e === estado) return;
      estado = e;
      heroiEl.innerHTML = window.HeroiDailyHero.desenhar(A, e);
      svg = heroiEl.firstElementChild;
    };
    desenhar('parado');

    ligar(casa, () => {
      jw = janela.clientWidth; jh = janela.clientHeight;
      mw = jw * ZOOM; mh = mw * IMG[1] / IMG[0]; k = mw / IMG[0];
      hw = 67 * k * 1.05; hh = hw * 1.76;
      mundo.style.width = mw + 'px';
      heroiEl.style.width = hw + 'px';
      heroiEl.style.height = hh + 'px';
      balao.style.transform = `translate3d(${704.5 * k}px, ${132 * k}px, 0)`;
    }, (p) => {
      const t = limita((p - 0.05) / 0.85);
      const [x, y] = pontoNaRota(t);
      const tx = limita(jw / 2 - x * k, jw - mw, 0), ty = limita(jh * 0.6 - y * k, jh - mh, 0);
      mundo.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (anterior !== null && Math.abs(x - anterior) > 0.3) esquerda = x < anterior;
      const andou = anterior !== null && Math.abs(x - anterior) > 0.05;
      anterior = x;
      const chegou = t >= 1;
      heroiEl.style.transform = `translate3d(${x * k - hw / 2}px, ${y * k - hh * (170 / 176)}px, 0)`;
      if (chegou !== chegouAntes) {
        chegouAntes = chegou;
        desenhar(chegou ? 'comemora' : 'parado');
        balao.classList.toggle('cumprida', chegou);
        feito.classList.toggle('mostra', chegou);
      }
      if (svg) {
        svg.style.transform = esquerda && !chegou ? 'scaleX(-1)' : '';
        if (andou && !chegou) {
          if (!svg.classList.contains('anda')) svg.classList.add('anda');
          clearTimeout(parou);
          parou = setTimeout(() => svg && svg.classList.remove('anda'), 180);
        }
      }
    });
  }

  // ------------------------------------------------------------ passo 2: os passos em desenho
  const pas = document.querySelector('.cartao-passos');
  if (pas) {
    const cenas = [...pas.querySelectorAll('.passos-cena img')];
    const legenda = pas.querySelector('.passos-legenda');
    const vagas = [...pas.querySelectorAll('.vaga')];
    const feito = pas.querySelector('.cartao-feito');
    const NOMES = ['1. Pegar a roupa', '2. Vestir', '3. Calçar o sapato'];
    let iAntes = -1, cheiasAntes = -1, feitoAntes = null;
    ligar(pas, () => {}, (p) => {
      const i = p < 0.3 ? 0 : p < 0.55 ? 1 : 2;
      if (i !== iAntes) {
        iAntes = i;
        cenas.forEach((c, n) => c.classList.toggle('ativo', n === i));
        legenda.textContent = NOMES[i];
      }
      const cheias = p >= 0.92 ? 3 : p >= 0.84 ? 2 : p >= 0.76 ? 1 : 0;
      if (cheias !== cheiasAntes) { cheiasAntes = cheias; vagas.forEach((v, n) => v.classList.toggle('cheia', n < cheias)); }
      const f = cheias === 3;
      if (f !== feitoAntes) { feitoAntes = f; feito.classList.toggle('mostra', f); }
    });
  }
})();
