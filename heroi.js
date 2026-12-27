/*
 * Monte o seu herói: o mesmo herói do app (desenho em vetor), montado aqui no site.
 * As opções e as cores são as do app (src/heroi/aparencia.ts). Tocar numa opção: ele pula de alegria.
 * Tocar no herói: ele acena. Com "reduzir movimento" no aparelho, ele só muda de pose, sem animação.
 */
(function () {
  const PELES = { p1: '#FFE0C7', p2: '#F5C9A3', p3: '#E0A878', p4: '#C58556', p5: '#8D5A35', p6: '#5E3A22' };
  const CABELOS = { curto: 'Curto', cacheado: 'Cacheado', longo: 'Longo', rabo: 'Rabo de cavalo', espetado: 'Espetado' };
  const CORES_CABELO = { preto: '#2B2320', castanho: '#6B4226', ruivo: '#D2602A', loiro: '#F0C14B', azul: '#3B6FE0' };
  const ROUPAS = {
    azul: ['#1CB0F6', '#1899D6'], verde: ['#58CC02', '#46A302'], vermelho: ['#FF4B4B', '#EA2B2B'], roxo: ['#CE82FF', '#A568CC'],
    laranja: ['#FF9600', '#E08200'], amarelo: ['#FFC800', '#E0A800'], rosa: ['#FF86D0', '#E060B0'],
  };
  const NOME_COR = { preto: 'preto', castanho: 'castanho', ruivo: 'ruivo', loiro: 'loiro', azul: 'azul', verde: 'verde', vermelho: 'vermelho', roxo: 'roxo', laranja: 'laranja', amarelo: 'amarelo', rosa: 'rosa' };
  const K = { tinta: '#3C3C3C', branco: '#FFFFFF', calca: '#2B4C9C', sapato: '#4B4B4B', bochecha: '#FF9CB0', boca: '#B8433F', bocaFundo: '#8E2C33', lingua: '#FF8C9C', amarelo: '#FFC800', amareloEscuro: '#E0A800', vermelho: '#FF4B4B' };

  function mistura(cor, alvo, q) {
    const n = parseInt(cor.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(alvo === 'branco' ? c + (255 - c) * q : c * (1 - q))));
    const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  const escurecer = (c, q) => mistura(c, 'preto', q);
  const clarear = (c, q) => mistura(c, 'branco', q);

  function cores(a) {
    const pele = PELES[a.pele], cab = CORES_CABELO[a.corCabelo];
    const [camisa, camisaSombra] = ROUPAS[a.camisa];
    const [capa, capaSombra] = ROUPAS[a.capa];
    return {
      pele, peleSombra: escurecer(pele, 0.13), peleContorno: escurecer(pele, 0.24),
      cabelo: cab, cabeloSombra: escurecer(cab, 0.22), cabeloBrilho: clarear(cab, 0.3), sobrancelha: escurecer(cab, 0.32),
      camisa, camisaSombra, camisaBrilho: clarear(camisa, 0.28), capa, capaSombra, calcaSombra: escurecer(K.calca, 0.2),
    };
  }

  function estrela(cx, cy, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.47 : r;
      d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)} `;
    }
    return d + 'Z';
  }

  // ---- medidas da criança (iguais às do app), quadro de 100 x 150 com os pés em y = 148
  const T0 = 74, T1 = 110, LT = 38, L = 50 - LT / 2, R = 50 + LT / 2, PERNA = 34, BRACO = 15, ANTE = 14;
  const OMBRO_E = [33, 80], OMBRO_D = [67, 80], QUAD_E = [41, 106], QUAD_D = [59, 106];

  function perna([x, y], lado, C) {
    return `<g class="perna ${lado === 1 ? 'pernaE' : 'pernaD'}" style="transform-origin:${x}px ${y}px"><rect x="${x - 6.5}" y="${y - 5}" width="13" height="${PERNA - 2}" rx="6.5" fill="${K.calca}"/>
      <rect x="${x + (lado === 1 ? 1.5 : -6.5)}" y="${y - 2}" width="5" height="${PERNA - 7}" rx="2.5" fill="${C.calcaSombra}" opacity=".55"/>
      <rect x="${x - 5.5}" y="${y + PERNA - 9}" width="11" height="6" rx="2" fill="${K.branco}"/>
      <rect x="${x - 9}" y="${y + PERNA - 5}" width="18" height="11" rx="5.5" fill="${K.sapato}"/>
      <ellipse cx="${x - 3.5}" cy="${y + PERNA - 2}" rx="3.2" ry="1.6" fill="${K.branco}" opacity=".28"/>
      <rect x="${x - 9.5}" y="${y + PERNA + 4}" width="19" height="3.4" rx="1.7" fill="${K.branco}"/></g>`;
  }

  function mao(cx, cy, lado, aberta, C) {
    const my = cy + ANTE + 1;
    if (aberta) {
      return `<g stroke="${C.peleContorno}" stroke-width="1.1" fill="${C.pele}">
        <ellipse cx="${cx - 4}" cy="${my + 5.5}" rx="2.3" ry="4" transform="rotate(14 ${cx - 4} ${my + 5.5})"/>
        <ellipse cx="${cx}" cy="${my + 7}" rx="2.3" ry="4.3"/>
        <ellipse cx="${cx + 4}" cy="${my + 5.5}" rx="2.3" ry="4" transform="rotate(-14 ${cx + 4} ${my + 5.5})"/>
        <ellipse cx="${cx + 6.4}" cy="${my - 1}" rx="2.3" ry="3.6" transform="rotate(-50 ${cx + 6.4} ${my - 1})"/>
        <circle cx="${cx}" cy="${my + 0.5}" r="6"/></g>
        <ellipse cx="${cx - 1}" cy="${my + 1.5}" rx="3" ry="2.6" fill="${C.peleSombra}" opacity=".45"/>`;
    }
    return `<g stroke="${C.peleContorno}" stroke-width="1.1" fill="${C.pele}">
      <ellipse cx="${cx + lado * 4.6}" cy="${my - 1.6}" rx="2.5" ry="3.3" transform="rotate(${lado * -28} ${cx + lado * 4.6} ${my - 1.6})"/>
      <circle cx="${cx}" cy="${my}" r="5.8"/></g>
      <circle cx="${cx - lado * 1.6}" cy="${my + 1.6}" r="3" fill="${C.peleSombra}" opacity=".45"/>`;
  }

  function braco([x, y], lado, ang, classe, aberta, C) {
    const cy = y + BRACO;
    return `<g class="braco ${classe}" style="transform-origin:${x}px ${y}px;transform:rotate(${ang}deg)">
      <rect x="${x - 4.2}" y="${y}" width="8.4" height="${BRACO + 3}" rx="4.2" fill="${C.pele}"/>
      <path d="M${x - 6.2} ${y - 5} Q${x} ${y - 9.5} ${x + 6.2} ${y - 5} L${x + 7.2} ${y + 8.5} Q${x} ${y + 11.5} ${x - 7.2} ${y + 8.5} Z" fill="${C.camisa}"/>
      <path d="M${x - lado} ${y - 6} Q${x - lado * 6} ${y - 5} ${x - lado * 7.2} ${y + 8.5} Q${x - lado * 3} ${y + 10.8} ${x - lado} ${y + 10.6} Z" fill="${C.camisaSombra}" opacity=".6"/>
      <g class="antebraco" style="transform-origin:${x}px ${cy}px">
        <rect x="${x - 4}" y="${cy - 4}" width="8" height="${ANTE + 4}" rx="4" fill="${C.pele}" stroke="${C.peleContorno}" stroke-width="1.1"/>
        ${mao(x, cy, lado, aberta, C)}
      </g></g>`;
  }

  function torso(a, C) {
    const meio = T0 + (T1 - T0) * 0.47;
    return `<rect x="${L + 3}" y="${T1 - 11}" width="${LT - 6}" height="17" rx="7" fill="${K.calca}"/>
      <path d="M${L + 5} ${T0} Q50 ${T0 - 3} ${R - 5} ${T0} Q${R + 1} ${T0 + 1} ${R + 1} ${T0 + 9} L${R + 3} ${T1 - 7} Q${R + 3} ${T1} ${R - 4} ${T1} L${L + 4} ${T1} Q${L - 3} ${T1} ${L - 3} ${T1 - 7} L${L - 1} ${T0 + 9} Q${L - 1} ${T0 + 1} ${L + 5} ${T0} Z" fill="${C.camisa}"/>
      <path d="M${R - 6} ${T0 + 2} Q${R + 1} ${T0 + 2} ${R + 1} ${T0 + 9} L${R + 3} ${T1 - 7} Q${R + 3} ${T1} ${R - 4} ${T1} L${R - 11} ${T1} Q${R - 4} ${T1 - 14} ${R - 6} ${T0 + 2} Z" fill="${C.camisaSombra}"/>
      <path d="M${L + 2} ${T0 + 7} Q${L + 3} ${T0 + 3} ${L + 8} ${T0 + 2}" stroke="${C.camisaBrilho}" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8"/>
      <path d="M42.5 ${T0 + 0.5} Q50 ${T0 + 7.5} 57.5 ${T0 + 0.5}" stroke="${C.camisaSombra}" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="${estrela(51, meio + 1.2, 8.5)}" fill="${K.amareloEscuro}"/><path d="${estrela(50, meio, 8.5)}" fill="${K.amarelo}"/>
      <path d="${estrela(48.6, meio - 1.6, 2.4)}" fill="${K.branco}" opacity=".55"/>
      <circle cx="38.5" cy="${T0 + 3}" r="3.4" fill="${C.capa}"/><circle cx="61.5" cy="${T0 + 3}" r="3.4" fill="${C.capa}"/>`;
  }

  function capa(C) {
    return `<g class="capa" style="transform-origin:50px ${T0 + 2}px"><path d="M${L + 4} ${T0 + 1} Q50 ${T0 - 3} ${R - 4} ${T0 + 1} L${R + 11} ${T1 + 19} Q${R + 5} ${T1 + 25} ${50 + LT / 4 + 1} ${T1 + 21} Q50 ${T1 + 26} ${50 - LT / 4 - 1} ${T1 + 21} Q${L - 5} ${T1 + 25} ${L - 11} ${T1 + 19} Z" fill="${C.capaSombra}"/></g>`;
  }

  const CABECA = 'M50 8 C74 8 86 20 86 41 C86 62 73 76 50 76 C27 76 14 62 14 41 C14 20 26 8 50 8 Z';
  const brilho = (C, d = 'M28 14 Q44 5 62 9 Q44 9.5 31 18 Z') => `<path d="${d}" fill="${C.cabeloBrilho}" opacity=".9"/>`;
  const bolas = (lista, cor) => lista.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`).join('');

  function cabeloAtras(c, C) {
    if (c === 'cacheado') return bolas([[13, 38, 12], [21, 20, 14], [37, 9, 15], [63, 9, 15], [79, 20, 14], [87, 38, 12], [89, 54, 9], [11, 54, 9]], C.cabeloSombra);
    if (c === 'longo') return `<path d="M13 40 C13 14 30 4 50 4 C70 4 87 14 87 40 L89 90 Q89 99 80 99 L20 99 Q11 99 11 90 Z" fill="${C.cabeloSombra}"/>`;
    if (c === 'rabo') {
      return `<g class="rabo" style="transform-origin:80px 22px"><path d="M78 19 C97 16 104 40 97 60 C94 70 87 77 82 79 C89 64 88 47 75 33 Z" fill="${C.cabeloSombra}"/>
        <path d="M84 26 C93 30 96 42 94 52" stroke="${C.cabelo}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".8"/>
        <circle cx="80" cy="23" r="4.6" fill="${K.vermelho}"/></g>`;
    }
    return '';
  }

  function cabeloFrente(c, C) {
    switch (c) {
      case 'cacheado':
        return bolas([[15, 40, 7], [22, 30, 9], [31, 20, 10], [43, 14, 11], [57, 14, 11], [69, 20, 10], [78, 30, 9], [85, 40, 7]], C.cabelo) +
          bolas([[40, 10, 3.2], [55, 9.5, 2.4], [28, 16, 2]], C.cabeloBrilho);
      case 'longo':
        return `<g fill="${C.cabelo}"><path d="M12 48 C9 20 27 3 50 3 C74 3 91 20 88 48 C85 38 81 31 76 27 C68 24 62 18 59 11 C53 22 38 29 20 32 C17 36 14 42 12 48 Z"/>
          <path d="M12 40 C10 58 12 74 17 88 C22 81 23 70 22 56 C21 50 20 45 18 40 Z"/><path d="M88 40 C90 58 88 74 83 88 C78 81 77 70 78 56 C79 50 80 45 82 40 Z"/></g>${brilho(C, 'M24 16 Q38 6 54 7 Q40 10 27 20 Z')}`;
      case 'rabo':
        return `<path d="M12 43 C10 20 27 3 51 3 C75 3 91 19 88 43 C85 35 80 30 74 27 C64 30 52 28 44 22 C38 28 28 32 16 37 Z" fill="${C.cabelo}"/>${brilho(C)}`;
      case 'espetado':
        return `<path d="M12 44 C11 34 12 26 15 20 L9 11 L22 13 L24 3 L35 10 L42 -1 L50 8 L59 -1 L65 9 L76 3 L78 14 L91 11 L86 22 C89 28 90 36 88 44 L84 44 C82 36 78 30 72 27 C62 31 40 31 28 27 C22 30 18 36 16 44 Z" fill="${C.cabelo}"/>${brilho(C, 'M30 15 Q44 9 60 12 Q44 13 33 19 Z')}`;
      default:
        return `<path d="M46 6 C44 -1 49 -5 56 -4 C52 -2 51 1 53 5 Z M54 6 C55 0 60 -2 65 0 C61 1 59 3 59 7 Z" fill="${C.cabelo}"/>
          <path d="M12 46 C10 22 26 3 51 3 C76 3 91 20 88 46 L84 46 C83 38 80 31 75 27 C68 31 58 32 50 29 C44 33 32 34 24 30 C21 35 18 40 16 46 Z" fill="${C.cabelo}"/>
          <path d="M24 30 C30 33 40 33 48 29.5 C42 34 32 35.5 24 30 Z" fill="${C.cabeloSombra}" opacity=".5"/>${brilho(C)}`;
    }
  }

  const BOCAS = {
    sorriso: `<path d="M42.5 58.5 Q50 66.5 57.5 58.5" stroke="${K.boca}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
    aberta: `<path d="M41.5 57.5 Q50 59.5 58.5 57.5 Q57.5 68 50 68 Q42.5 68 41.5 57.5 Z" fill="${K.bocaFundo}"/><path d="M42.6 58.4 Q50 60.2 57.4 58.4 L57 61 Q50 62.4 43 61 Z" fill="${K.branco}"/><path d="M45 65.2 Q50 61.6 55 65.2 Q53.4 68 50 68 Q46.6 68 45 65.2 Z" fill="${K.lingua}"/>`,
    feliz: `<path d="M39 56.5 Q50 59.5 61 56.5 Q59.5 71 50 71 Q40.5 71 39 56.5 Z" fill="${K.bocaFundo}"/><path d="M40.4 57.5 Q50 60.3 59.6 57.5 L59.2 60.6 Q50 62.6 40.8 60.6 Z" fill="${K.branco}"/><path d="M43.5 67 Q50 62 56.5 67 Q54.5 71 50 71 Q45.5 71 43.5 67 Z" fill="${K.lingua}"/>`,
  };
  const SOBRANCELHAS = { sorriso: ['M31 31 Q38 26.5 45 29.5', 'M55 29.5 Q62 26.5 69 31'], aberta: ['M31 28 Q38 23 45 26.5', 'M55 26.5 Q62 23 69 28'], feliz: ['M31 29 Q38 23.5 45 27.5', 'M55 27.5 Q62 23.5 69 29'] };

  function cabeca(a, rosto, C) {
    const fechado = rosto === 'feliz';
    const olhos = fechado
      ? `<g stroke="${K.tinta}" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M32 47.5 Q39 39 46 47.5"/><path d="M54 47.5 Q61 39 68 47.5"/></g>`
      : [39, 61].map((x) => `<ellipse cx="${x}" cy="45" rx="7.6" ry="9.6" fill="${K.branco}"/><ellipse cx="${x + 0.4}" cy="45.6" rx="4.7" ry="5.9" fill="${K.tinta}"/>
          <circle cx="${x + 2.4}" cy="43.2" r="1.9" fill="${K.branco}"/><circle cx="${x - 1.2}" cy="48" r="0.9" fill="${K.branco}" opacity=".8"/>`).join('') +
        `<g class="palpebras">${[39, 61].map((x) => `<ellipse cx="${x}" cy="45" rx="8.9" ry="10.8" fill="${C.pele}"/>`).join('')}</g>`;
    const oculos = a.oculos
      ? `<g stroke="${K.tinta}" stroke-width="2.3" fill="none"><circle cx="39" cy="45" r="10.5"/><circle cx="61" cy="45" r="10.5"/><path d="M49.5 44 q0.5 -2 1 0"/><path d="M28.5 43 L17 41"/><path d="M71.5 43 L83 41"/></g>`
      : '';
    const [sE, sD] = SOBRANCELHAS[rosto];
    return `<g class="cabeca" style="transform-origin:50px 76px">
      <rect x="44" y="66" width="12" height="14" rx="4" fill="${C.peleSombra}"/>
      <ellipse cx="14.5" cy="47" rx="5.5" ry="7" fill="${C.pele}"/><ellipse cx="85.5" cy="47" rx="5.5" ry="7" fill="${C.peleSombra}"/>
      <path d="${CABECA}" fill="${C.pele}"/>
      <path d="M77 17 C84 25 86 33 86 41 C86 62 73 76 50 76 C66 70 78 58 78 41 C78 31 78 24 77 17 Z" fill="${C.peleSombra}" opacity=".6"/>
      <ellipse cx="30" cy="57.5" rx="5.4" ry="3.3" fill="${K.bochecha}" opacity=".6"/><ellipse cx="70" cy="57.5" rx="5.4" ry="3.3" fill="${K.bochecha}" opacity=".6"/>
      <ellipse cx="50.5" cy="54" rx="3.3" ry="2.4" fill="${C.peleSombra}"/>
      ${BOCAS[rosto]}${olhos}${cabeloFrente(a.cabelo, C)}${oculos}
      <g stroke="${C.sobrancelha}" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="${sE}"/><path d="${sD}"/></g>
    </g>`;
  }

  /** O herói inteiro, de frente. estado: 'parado' | 'acena' | 'comemora'. */
  function heroi(a, estado = 'parado', viewBox = '0 -22 100 176') {
    const C = cores(a);
    const rosto = estado === 'comemora' ? 'feliz' : estado === 'acena' ? 'aberta' : 'sorriso';
    return `<svg class="heroi ${estado}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse class="sombra" cx="50" cy="148" rx="23" ry="3.8" fill="${K.tinta}" opacity=".13"/>
      <g class="pula" style="transform-origin:50px 148px">
        <g class="respira">${capa(C)}${cabeloAtras(a.cabelo, C)}</g>
        ${perna(QUAD_E, 1, C)}${perna(QUAD_D, -1, C)}
        <g class="respira">
          ${braco(OMBRO_E, 1, 8, 'bracoE', false, C)}
          ${torso(a, C)}
          ${cabeca(a, rosto, C)}
          ${braco(OMBRO_D, -1, -8, 'bracoD', estado === 'acena', C)}
        </g>
      </g></svg>`;
  }

  // para a casa que anda com a rolagem (rolagem.js)
  window.HeroiDailyHero = { desenhar: heroi };

  // ------------------------------------------------------------------ montador
  const raiz = document.getElementById('montador');
  if (!raiz) return;
  const palco = raiz.querySelector('.montador-heroi');
  const opcoes = raiz.querySelector('.montador-opcoes');
  const abas = [...raiz.querySelectorAll('[data-aba]')];
  const a = { pele: 'p3', cabelo: 'curto', corCabelo: 'castanho', camisa: 'azul', capa: 'amarelo', oculos: false };
  let aba = 'pele';
  let timer = null;

  function desenhar(estado) {
    palco.innerHTML = heroi(a, estado);
    if (timer) clearTimeout(timer);
    if (estado !== 'parado') timer = setTimeout(() => desenhar('parado'), estado === 'acena' ? 2200 : 1250);
  }

  function bolinha(cor, ativo, rotulo, aoTocar, sombra) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bolinha' + (ativo ? ' ativa' : '');
    b.setAttribute('aria-label', rotulo);
    b.setAttribute('aria-pressed', String(ativo));
    b.innerHTML = `<span style="background:${cor};box-shadow:inset 0 -4px 0 ${sombra || 'rgba(0,0,0,.12)'}"></span>`;
    b.addEventListener('click', aoTocar);
    return b;
  }

  function cartao(conteudo, ativo, rotulo, aoTocar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cartinha' + (ativo ? ' ativa' : '');
    b.setAttribute('aria-pressed', String(ativo));
    b.innerHTML = conteudo + `<span>${rotulo}</span>`;
    b.addEventListener('click', aoTocar);
    return b;
  }

  function escolher(mudanca) {
    Object.assign(a, mudanca);
    mostrarOpcoes();
    desenhar('comemora');
  }

  function mostrarOpcoes() {
    opcoes.innerHTML = '';
    if (aba === 'pele') Object.keys(PELES).forEach((p, i) => opcoes.append(bolinha(PELES[p], a.pele === p, `Tom de pele ${i + 1}`, () => escolher({ pele: p }))));
    if (aba === 'cabelo') {
      Object.keys(CABELOS).forEach((c) => {
        const mini = heroi({ ...a, cabelo: c }, 'parado', '6 -6 88 88').replace('class="heroi parado"', 'class="heroi mini"');
        opcoes.append(cartao(mini, a.cabelo === c, CABELOS[c], () => escolher({ cabelo: c })));
      });
    }
    if (aba === 'corCabelo') Object.keys(CORES_CABELO).forEach((c) => opcoes.append(bolinha(CORES_CABELO[c], a.corCabelo === c, `Cabelo ${NOME_COR[c]}`, () => escolher({ corCabelo: c }))));
    if (aba === 'camisa' || aba === 'capa') {
      Object.keys(ROUPAS).forEach((c) =>
        opcoes.append(bolinha(ROUPAS[c][0], a[aba] === c, `${aba === 'capa' ? 'Capa' : 'Camiseta'} ${NOME_COR[c]}`, () => escolher({ [aba]: c }), ROUPAS[c][1])),
      );
    }
    if (aba === 'oculos') {
      [false, true].forEach((o) => {
        const icone = o
          ? '<svg viewBox="0 0 40 20" aria-hidden="true"><g stroke="#3C3C3C" stroke-width="2.4" fill="none"><circle cx="10" cy="10" r="7"/><circle cx="30" cy="10" r="7"/><path d="M17 9 q3 -3 6 0"/></g></svg>'
          : '<svg viewBox="0 0 40 20" aria-hidden="true"><circle cx="20" cy="10" r="8" stroke="#AFAFAF" stroke-width="2.4" fill="none"/><path d="M14 4 L26 16" stroke="#AFAFAF" stroke-width="2.4"/></svg>';
        opcoes.append(cartao(icone, a.oculos === o, o ? 'Com óculos' : 'Sem óculos', () => escolher({ oculos: o })));
      });
    }
  }

  abas.forEach((b) =>
    b.addEventListener('click', () => {
      aba = b.dataset.aba;
      abas.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      mostrarOpcoes();
    }),
  );
  palco.addEventListener('click', () => desenhar('acena'));
  desenhar('parado');
  mostrarOpcoes();
})();
