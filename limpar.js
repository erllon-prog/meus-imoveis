/* Tira a faixa de texto que veio escrita na foto (em cima ou embaixo), cortando a faixa. Grátis, roda no próprio aparelho. */
window.Limpar = (() => {
  let leitor = null;
  function iniciar() {
    return leitor ||= new Promise((ok, erro) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
      s.integrity = "sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F"; s.crossOrigin = "anonymous";
      s.onload = () => Tesseract.createWorker("por").then(async w => { await w.setParameters({ tessedit_pageseg_mode: "11" }); ok(w); }, erro);
      s.onerror = erro; document.head.append(s);
    }).catch(e => { leitor = null; throw e; });
  }
  /* quanto cortar, em fração da altura; só corta texto perto da borda */
  async function faixas(img) {
    const w = await iniciar(), e = Math.min(1, 1100 / img.naturalWidth);
    const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * e); c.height = Math.round(img.naturalHeight * e);
    const g = c.getContext("2d", { willReadFrequently: true });
    let cima = 0, baixo = 0;
    for (const modo of ["cor", "amarelo"]) {
      g.drawImage(img, 0, 0, c.width, c.height);
      if (modo === "amarelo") {
        const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
        for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = p[i] > 180 && p[i + 1] > 130 && p[i + 2] < 120 ? 0 : 255;
        g.putImageData(d, 0, 0);
      }
      const { data } = await w.recognize(c);
      for (const t of data.words) {
        if (t.confidence < 75 || t.text.replace(/[^A-Za-zÀ-ú0-9]/g, "").length < 3) continue;
        const y0 = t.bbox.y0 / c.height, y1 = t.bbox.y1 / c.height;
        if (y1 <= .2) cima = Math.max(cima, y1 + .02);
        else if (y0 >= .8) baixo = Math.max(baixo, 1 - y0 + .02);
      }
    }
    return { cima, baixo };
  }
  async function foto(img) {
    const { cima, baixo } = await faixas(img);
    if (!cima && !baixo) return null;
    const y = Math.round(img.naturalHeight * cima), h = Math.round(img.naturalHeight * (1 - cima - baixo));
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = h;
    c.getContext("2d").drawImage(img, 0, y, img.naturalWidth, h, 0, 0, img.naturalWidth, h);
    const nova = new Image(); nova.src = c.toDataURL("image/jpeg", .92); await nova.decode();
    nova.original = img.original || img; nova.ref = img.ref; return nova;
  }
  return { foto };
})();
