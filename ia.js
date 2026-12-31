/* IA que redesenha o fundo onde estava o logo (MI-GAN). Roda no próprio aparelho: a foto não sai daqui.
   Os arquivos ficam na pasta ia/ e só são baixados quando aparece um logo para apagar. */
window.IA = (() => {
  let pronta = null;
  /* o modelo e o motor vão em pedaços, para caber no envio */
  const MODELO = "aa ab ac ad ae af ag ah ai aj ak al am an ao ap aq ar as at au av aw ax ay az ba bb bc bd be bf bg bh bi bj bk bl bm bn bo bp bq br bs bt bu".split(" "), MOTOR = "aa ab ac ad ae af ag ah ai aj ak al am an ao ap aq ar as".split(" ");
  async function pedaco(url, guardado) {
    try { const r = guardado && await guardado.match(url); if (r) return r.arrayBuffer(); } catch (_) {}
    const r = await fetch(url); if (!r.ok) throw new Error("IA indisponível");
    try { await guardado.put(url, r.clone()); } catch (_) {}
    return r.arrayBuffer();
  }
  async function juntar(prefixo, nomes) {
    let guardado = null;
    try { guardado = await caches.open("ia-1"); } catch (_) {}
    const lidas = await Promise.all(nomes.map(n => pedaco(prefixo + n, guardado)));
    return new Blob(lidas).arrayBuffer();
  }
  async function abrir() {
    await new Promise((ok, erro) => { const s = document.createElement("script"); s.src = "ia/ort.wasm.min.js"; s.onload = ok; s.onerror = erro; document.head.append(s); });
    ort.env.wasm.wasmPaths = new URL("ia/", location.href).href; ort.env.wasm.numThreads = 1;
    const [motor, modelo] = await Promise.all([juntar("ia/ort-bin-", MOTOR), juntar("ia/migan-", MODELO)]);
    ort.env.wasm.wasmBinary = motor;
    return ort.InferenceSession.create(new Uint8Array(modelo), { executionProviders: ["wasm"] });
  }
  /* redesenha, dentro do próprio canvas, os pontos marcados com 1. Devolve false se o aparelho não deu conta. */
  async function preencher(cv, marcado) {
    try {
      if (!pronta) pronta = abrir();
      const s = await Promise.race([pronta, new Promise((_, x) => setTimeout(x, 90000))]);
      const W = cv.width, H = cv.height, g = cv.getContext("2d"), d = g.getImageData(0, 0, W, H), p = d.data;
      const rgb = new Uint8Array(3 * W * H), m = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) { for (let k = 0; k < 3; k++) rgb[k * W * H + i] = p[i * 4 + k]; m[i] = marcado[i] ? 0 : 255; }
      const r = await s.run({ [s.inputNames[0]]: new ort.Tensor("uint8", rgb, [1, 3, H, W]), [s.inputNames[1]]: new ort.Tensor("uint8", m, [1, 1, H, W]) });
      const o = r[s.outputNames[0]].data;
      for (let i = 0; i < W * H; i++) if (marcado[i]) for (let k = 0; k < 3; k++) p[i * 4 + k] = o[k * W * H + i];
      g.putImageData(d, 0, 0); return true;
    } catch (_) { return false; }
  }
  return { preencher };
})();
