/* Logo de parceiro: o que se repete no mesmo lugar em várias fotos diferentes é marca, não é a casa. Tudo no próprio aparelho. */
window.Logo = (() => {
  const L = 800, MINIMO = 4, FORCA = 9;
  const tela = (img, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); return g; };
  /* mudanças de claro e de cor entre um ponto e o vizinho */
  function bordas(img, w, h) {
    const p = tela(img, w, h).getImageData(0, 0, w, h).data, n = w * h, a = new Int16Array(n), b = new Int16Array(n), s = [0, 1, 2, 3].map(() => new Int16Array(n));
    for (let i = 0; i < n; i++) { const r = p[i * 4], g = p[i * 4 + 1], z = p[i * 4 + 2]; a[i] = (r * 3 + g * 6 + z) / 10; b[i] = (r + g) / 2 - z; }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      s[0][i] = a[i + 1] - a[i - 1]; s[1][i] = a[i + w] - a[i - w]; s[2][i] = b[i + 1] - b[i - 1]; s[3][i] = b[i + w] - b[i - w];
    }
    return s;
  }
  /* engorda (ou afina) a mancha */
  function mexer(m, w, h, r, engorda) {
    const passo = (de, dx) => {
      const para = new Uint8Array(w * h), linhas = dx ? h : w, comp = dx ? w : h;
      for (let l = 0; l < linhas; l++) {
        const pos = k => dx ? l * w + k : k * w + l;
        let soma = 0;
        for (let k = 0; k < r; k++) soma += k < comp ? de[pos(k)] : 0;
        for (let k = 0; k < comp; k++) {
          if (k + r < comp) soma += de[pos(k + r)];
          if (k - r - 1 >= 0) soma -= de[pos(k - r - 1)];
          const total = Math.min(comp - 1, k + r) - Math.max(0, k - r) + 1;
          para[pos(k)] = engorda ? +(soma > 0) : +(soma === total);
        }
      }
      return para;
    };
    return passo(passo(m, 1), 0);
  }
  /* partes ligadas da mancha */
  function pedacos(m, w, h, valor) {
    const visto = new Uint8Array(w * h), lista = [];
    for (let i = 0; i < w * h; i++) {
      if (visto[i] || m[i] !== valor) continue;
      const fila = [i]; visto[i] = 1; let beira = false;
      for (let k = 0; k < fila.length; k++) {
        const j = fila[k], x = j % w, y = (j / w) | 0;
        if (!x || !y || x === w - 1 || y === h - 1) beira = true;
        for (const v of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1])
          if (v >= 0 && !visto[v] && m[v] === valor) { visto[v] = 1; fila.push(v); }
      }
      lista.push({ fila, beira });
    }
    return lista;
  }
  /* devolve {m,w,h,quais} ou null */
  async function achar(imgs) {
    /* só dá para comparar fotos do mesmo formato */
    const grupos = [];
    imgs.forEach((img, i) => {
      const f = img.naturalWidth / img.naturalHeight, g = grupos.find(g => Math.abs(g.f - f) < .012);
      g ? g.quais.push(i) : grupos.push({ f, quais: [i] });
    });
    const grupo = grupos.sort((a, b) => b.quais.length - a.quais.length)[0];
    if (!grupo || grupo.quais.length < MINIMO) return null;
    const w = L, h = Math.round(L / grupo.f), todas = [];
    for (const i of grupo.quais) { todas.push(bordas(imgs[i], w, h)); await new Promise(r => setTimeout(r)); }
    const n = todas.length, v = new Int16Array(n), m = new Uint8Array(w * h);
    for (let y = 6; y < h - 6; y++) for (let x = 6; x < w - 6; x++) {
      const i = y * w + x; let forca = 0;
      for (let c = 0; c < 4; c++) {
        for (let k = 0; k < n; k++) { const t = todas[k][c][i]; let j = k; while (j && v[j - 1] > t) { v[j] = v[j - 1]; j--; } v[j] = t; }
        const meio = (v[(n - 1) >> 1] + v[n >> 1]) / 2; forca += meio * meio;
      }
      if (forca > FORCA * FORCA) m[i] = 1;
    }
    /* junta os traços, tapa os miolos e joga fora o que é pequeno */
    let mancha = mexer(mexer(m, w, h, 5, true), w, h, 4, false);
    for (const p of pedacos(mancha, w, h, 0)) if (!p.beira && p.fila.length < w * h * .02) for (const i of p.fila) mancha[i] = 1;
    for (const p of pedacos(mancha, w, h, 1)) if (p.fila.length < 250) for (const i of p.fila) mancha[i] = 0;
    mancha = mexer(mancha, w, h, 3, true);
    const area = mancha.reduce((s, x) => s + x, 0) / (w * h);
    return area && area < .22 ? { m: mancha, w, h, quais: grupo.quais, area } : null;
  }
  /* preenche a mancha com o que está em volta */
  async function apagar(img, marca) {
    const W = img.naturalWidth, H = img.naturalHeight, base = tela(img, W, H);
    const mg = document.createElement("canvas"); mg.width = marca.w; mg.height = marca.h;
    const d0 = mg.getContext("2d").createImageData(marca.w, marca.h);
    for (let i = 0; i < marca.m.length; i++) d0.data[i * 4 + 3] = marca.m[i] * 255;
    mg.getContext("2d").putImageData(d0, 0, 0);
    const mk = tela(mg, W, H).getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mk[(y * W + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(W - 1, x1 + 4); y1 = Math.min(H - 1, y1 + 4);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, dado = base.getImageData(x0, y0, w, h), px = dado.data;
    const falta = new Uint8Array(w * h), alvo = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mk[((y + y0) * W + x + x0) * 4 + 3] > 60) { falta[y * w + x] = 1; alvo.push(y * w + x); }
    const viz = i => { const x = i % w, v = []; if (x > 0) v.push(i - 1); if (x < w - 1) v.push(i + 1); if (i >= w) v.push(i - w); if (i < w * (h - 1)) v.push(i + w); return v; };
    const f = Float32Array.from(px);
    let resto = alvo;
    while (resto.length) {
      const agora = [], depois = [];
      for (const i of resto) { const v = viz(i).filter(j => !falta[j]); v.length ? agora.push([i, v]) : depois.push(i); }
      if (!agora.length) break;
      for (const [i, v] of agora) for (let c = 0; c < 3; c++) { let t = 0; for (const j of v) t += f[j * 4 + c]; f[i * 4 + c] = t / v.length; }
      for (const [i] of agora) falta[i] = 0;
      resto = depois;
    }
    const vs = alvo.map(viz);
    for (let n = 0; n < 250; n++) for (let k = 0; k < alvo.length; k++) {
      const i = alvo[k] * 4, v = vs[k];
      for (let c = 0; c < 3; c++) { let t = 0; for (const j of v) t += f[j * 4 + c]; f[i + c] += 1.9 * (t / v.length - f[i + c]); }
    }
    for (const i of alvo) { const g = (Math.random() - .5) * 8; for (let c = 0; c < 3; c++) px[i * 4 + c] = f[i * 4 + c] + g; }
    base.putImageData(dado, x0, y0);
    const nova = new Image(); nova.src = base.canvas.toDataURL("image/jpeg", .92); await nova.decode();
    return nova;
  }
  return { achar, apagar };
})();
