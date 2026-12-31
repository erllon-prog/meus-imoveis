/* Marca d'água de parceiro que o app já conhece: acha no meio da foto e apaga, tudo no próprio aparelho.
   Para ensinar outro parceiro é preciso desenhar o logo dele aqui. */
window.Logo = (() => {
  const TW = 520, TH = 598, FATIA = .24, ALTO = 1.15;
  const ALIANCA = { tintas: [[249, 202, -40], [-23, -8, 35]] };
  let mascaras = null;
  const nova = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };

  function desenhar() {
    if (mascaras) return mascaras;
    const camada = pintar => {
      const [, g] = nova(TW, TH); g.fillStyle = g.strokeStyle = "#000"; g.lineCap = g.lineJoin = "round";
      const caminho = (pts, ox, oy, k, fechar) => { pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](ox + x / k, oy + y / k)); if (fechar) g.closePath(); };
      /* as medidas vieram de duas ampliações: a do símbolo e a do nome */
      const S = { cheio: (...p) => { g.beginPath(); p.forEach(x => caminho(x, 60, 100, 3.55, true)); g.fill("evenodd"); }, traco: (p, l) => { g.lineWidth = l / 3.55; g.beginPath(); caminho(p, 60, 100, 3.55); g.stroke(); } };
      const N = { cheio: (...p) => { g.beginPath(); p.forEach(x => caminho(x, 60, 290, 3.925, true)); g.fill("evenodd"); }, traco: (p, l = 17) => { g.lineWidth = l / 3.925; g.beginPath(); caminho(p, 60, 290, 3.925); g.stroke(); } };
      pintar(S, N);
      const d = g.getImageData(0, 0, TW, TH).data;
      return Float32Array.from({ length: TW * TH }, (_, i) => d[i * 4 + 3] / 255);
    };
    const amarelo = camada(S => {
      S.cheio([[795,48],[978,520],[1005,645],[860,515],[775,462],[720,505],[350,750],[470,558],[600,335],[700,185]], [[772,282],[828,452],[775,466],[705,472],[738,375]]);
      S.traco([[610,322],[500,375],[432,425],[402,470],[420,522],[475,525]], 20);
      S.traco([[870,215],[950,190],[1040,186],[1112,198],[1142,232],[1118,285],[1062,332],[990,376],[932,398]], 22);
      S.traco([[628,510],[720,482],[815,448]], 20);
    });
    const azul = camada((S, N) => {
      S.cheio([[772,282],[815,420],[835,470],[885,525],[958,598],[992,686],[935,648],[850,568],[790,498],[762,420],[742,352]]);
      S.traco([[392,448],[355,498],[355,532],[385,553],[455,562]], 15); S.traco([[876,232],[950,213],[1040,208],[1100,224],[1118,244]], 15);
      S.traco([[435,432],[520,372],[600,335]], 10); S.traco([[700,188],[610,322]], 9); S.traco([[470,562],[358,748]], 9);
      N.cheio([[105,362],[235,120],[300,120],[300,362],[250,362],[250,300],[190,300],[165,362]], [[215,270],[250,190],[250,270]]);
      N.cheio([[598,362],[733,120],[790,120],[792,362],[740,362],[740,300],[688,300],[658,362]], [[712,270],[742,190],[742,270]]);
      N.cheio([[1256,362],[1383,120],[1450,120],[1452,362],[1398,362],[1398,300],[1340,300],[1312,362]], [[1362,268],[1398,190],[1398,268]]);
      N.cheio([[378,120],[432,120],[385,310],[492,310],[478,362],[328,362]]);
      N.cheio([[558,120],[614,120],[548,362],[494,362]]);
      N.cheio([[816,362],[878,120],[935,120],[990,268],[1025,120],[1076,120],[1012,362],[958,362],[914,222],[868,362]]);
      N.cheio([[1272,122],[1150,122],[1103,165],[1078,240],[1070,320],[1094,362],[1216,362],[1232,310],[1138,310],[1126,290],[1140,220],[1162,175],[1258,172]]);
      N.cheio([[1122,362],[1166,362],[1142,408],[1096,414],[1100,396]]);
      N.traco([[132,478],[98,598]]); N.traco([[141,450],[143,446]], 20); N.traco([[228,598],[262,486],[300,478],[336,486],[322,598]]); N.traco([[338,490],[398,478],[440,492],[408,598]]);
      N.traco([[588,478],[642,478],[672,494],[668,542],[645,590],[580,596],[550,580],[553,530],[570,490],[588,478]]); N.traco([[612,452],[656,432]]); N.traco([[784,478],[815,596],[896,478]]);
      N.traco([[990,536],[1096,536],[1106,492],[1072,478],[1006,480],[978,540],[976,588],[1010,598],[1076,595]]); N.traco([[1232,478],[1194,598]]); N.traco([[1243,438],[1246,428]], 18);
      N.traco([[1450,482],[1362,478],[1342,500],[1346,530],[1434,538],[1440,562],[1420,595],[1330,598]]);
    });
    for (let i = 0; i < azul.length; i++) azul[i] = Math.max(0, azul[i] - amarelo[i]);
    return mascaras = { amarelo, azul };
  }

  /* o pedaço do meio onde o logo fica; acompanha a largura da foto */
  const regiao = img => { const W = img.naturalWidth, H = img.naturalHeight, w = Math.round(W * FATIA), h = Math.round(w * ALTO); return h > H ? null : { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w, h }; };

  /* de 0 a 1: quanto o meio da foto tem os contornos do logo, nas cores dele */
  function nota(img) {
    const r = regiao(img); if (!r) return { amarelo: 0, azul: 0 };
    const { amarelo, azul } = desenhar(), [, g] = nova(TW, TH);
    g.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, TW, TH);
    const p = g.getImageData(0, 0, TW, TH).data;
    const cor = [i => (p[i * 4] + p[i * 4 + 1]) / 2 - p[i * 4 + 2], i => p[i * 4 + 2] - (p[i * 4] + p[i * 4 + 1]) / 2];
    return Object.fromEntries([["amarelo", amarelo], ["azul", azul]].map(([nome, m], qual) => {
      let sim = 0, total = 0;
      for (let y = 8; y < TH - 8; y++) for (let x = 8; x < TW - 8; x++) {
        const i = y * TW + x; if (!(m[i] > .9)) continue;
        for (const d of [1, -1, TW, -TW]) {
          const j = i + d * 6;
          if (amarelo[j] > .1 || azul[j] > .1) continue;
          total++; if (cor[qual](i) - cor[qual](j) > 9) sim++;
        }
      }
      return [nome, total ? sim / total : 0];
    }));
  }
  const tem = img => { const n = nota(img); return n.amarelo > .55 || (n.amarelo > .4 && n.azul > .45); };

  /* tira a tinta do logo e disfarça o que sobrar com o que está em volta */
  async function tirar(img) {
    const { x: x0, y: y0, w, h } = regiao(img), { amarelo, azul } = desenhar();
    const [mc, mg] = nova(TW, TH), md = mg.createImageData(TW, TH);
    for (let i = 0; i < TW * TH; i++) md.data[i * 4 + 3] = Math.min(255, (amarelo[i] + azul[i]) * 255);
    mg.putImageData(md, 0, 0);
    const [, sg] = nova(w, h); sg.drawImage(mc, 0, 0, w, h);
    const a = sg.getImageData(0, 0, w, h).data;
    /* a marca e uma folga em volta, para não sobrar contorno */
    const engordar = folga => {
      const m = new Uint8Array(w * h);
      for (let y = folga; y < h - folga; y++) for (let x = folga; x < w - folga; x++) {
        if (a[(y * w + x) * 4 + 3] <= 40) continue;
        for (let oy = -folga; oy <= folga; oy++) for (let ox = -folga; ox <= folga; ox++) if (ox * ox + oy * oy <= folga * folga) m[(y + oy) * w + x + ox] = 1;
      }
      return m;
    };
    const [c, g] = nova(img.naturalWidth, img.naturalHeight); g.drawImage(img, 0, 0);
    const entregar = async () => {
      const limpa = new Image(); limpa.src = c.toDataURL("image/jpeg", .9); await limpa.decode();
      limpa.original = img.original || img; limpa.ref = img.ref; return limpa;
    };
    /* a IA redesenha o fundo; se o aparelho não der conta, segue o jeito simples */
    if (window.IA) {
      const perto = engordar(Math.max(3, Math.round(w * .018))), toda = new Uint8Array(c.width * c.height);
      for (let i = 0; i < w * h; i++) if (perto[i]) toda[(y0 + Math.floor(i / w)) * c.width + x0 + i % w] = 1;
      if (await IA.preencher(c, toda)) return entregar();
    }
    const m = engordar(Math.max(2, Math.round(w * .012)));
    const dado = g.getImageData(x0, y0, w, h), p = dado.data, fundo = Float32Array.from(p), alvo = [];
    for (let i = 0; i < w * h; i++) if (m[i]) alvo.push(i);
    const falta = m.slice(), viz = i => [i - 1, i + 1, i - w, i + w];
    let resto = alvo;
    while (resto.length) {
      const agora = [], depois = [];
      for (const i of resto) { const q = viz(i).filter(j => !falta[j]); q.length ? agora.push([i, q]) : depois.push(i); }
      if (!agora.length) break;
      for (const [i, q] of agora) for (let k = 0; k < 3; k++) fundo[i * 4 + k] = q.reduce((s, j) => s + fundo[j * 4 + k], 0) / q.length;
      for (const [i] of agora) falta[i] = 0;
      resto = depois;
    }
    const vs = alvo.map(viz);
    for (let t = 0; t < 150; t++) for (let z = 0; z < alvo.length; z++) {
      const i = alvo[z] * 4, q = vs[z];
      for (let k = 0; k < 3; k++) { let s = 0; for (const j of q) s += fundo[j * 4 + k]; fundo[i + k] += 1.8 * (s / 4 - fundo[i + k]); }
    }
    for (const i of alvo) {
      const I = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]], b = [fundo[i * 4], fundo[i * 4 + 1], fundo[i * 4 + 2]];
      let melhor = I, erro = I.reduce((s, x, k) => s + (x - b[k]) ** 2, 0);
      for (const C of ALIANCA.tintas) {
        let cima = 0, baixo = 0;
        for (let k = 0; k < 3; k++) { cima += (I[k] - b[k]) * (C[k] - b[k]); baixo += (C[k] - b[k]) ** 2; }
        const forca = Math.max(0, Math.min(.55, cima / (baixo || 1)));
        const sem = I.map((x, k) => Math.max(0, Math.min(255, (x - forca * C[k]) / (1 - forca))));
        const e = sem.reduce((s, x, k) => s + (x - b[k]) ** 2, 0);
        if (e < erro) { erro = e; melhor = sem; }
      }
      const puxa = Math.max(0, Math.min(1, (Math.sqrt(erro) - 34) / 34));
      for (let k = 0; k < 3; k++) p[i * 4 + k] = melhor[k] * (1 - puxa) + b[k] * puxa;
    }
    g.putImageData(dado, x0, y0);
    return entregar();
  }

  /* devolve a foto sem o logo, ou null se não achou */
  const foto = async img => tem(img) ? tirar(img) : null;
  return { foto, nota };
})();
