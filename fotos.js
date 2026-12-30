/* grade de fotos: ✕ exclui, ★ marca a capa, segurar e arrastar muda a ordem */
window.Grade = (area, fotos, acoes) => {
  area.classList.add("grade");
  const botao = (classe, texto, rotulo, fazer) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = classe; b.textContent = texto; b.setAttribute("aria-label", rotulo); b.onclick = fazer;
    return b;
  };
  area.replaceChildren(...fotos.map((src, i) => {
    const tile = document.createElement("div"), img = new Image();
    tile.className = i ? "tile" : "tile capa"; img.src = src; img.alt = "Foto " + (i + 1); img.draggable = false;
    const ver = botao("ver", "", "Ver a foto " + (i + 1), () => acoes.ver?.(i)); ver.append(img);
    tile.append(ver,
      botao("estrela", i ? "☆" : "★ Capa", i ? "Usar a foto " + (i + 1) + " como capa" : "Foto de capa", () => { if (i) acoes.mover(i, 0); }),
      botao("x", "✕", "Excluir a foto " + (i + 1), () => acoes.excluir(i)));
    if (acoes.limpar) tile.append(botao(acoes.story ? "limpa curta" : "limpa", acoes.story ? "🧽" : "🧽 Apagar", "Apagar logo da foto " + (i + 1), () => acoes.limpar(i)));
    if (acoes.story) {
      const vai = acoes.story.marcada(i), s = botao("story" + (vai ? " vai" : ""), vai ? "✓ Story" : "+ Story", (vai ? "Tirar do story a foto " : "Pôr no story a foto ") + (i + 1), () => acoes.story.alternar(i));
      s.setAttribute("aria-pressed", vai); tile.append(s);
    }
    return tile;
  }));
  area.mover = acoes.mover;
  if (area.arrastavel) return;
  area.arrastavel = true;
  let item, espera, x0, y0, ativo = false, alvo, soltou = 0;
  const limpar = () => {
    clearTimeout(espera); alvo?.classList.remove("alvo");
    if (item) { item.style.transform = ""; item.classList.remove("levada"); }
    item = alvo = null; ativo = false;
    document.removeEventListener("pointermove", mexer); document.removeEventListener("pointerup", soltar); document.removeEventListener("pointercancel", limpar);
  };
  const levantar = () => { ativo = true; item.classList.add("levada"); };
  function mexer(e) {
    const dx = e.clientX - x0, dy = e.clientY - y0, longe = Math.hypot(dx, dy) > 8;
    if (!ativo) {
      if (!longe) return;
      /* no dedo, mexer antes de segurar é rolar a tela */
      if (e.pointerType !== "mouse") return limpar();
      levantar();
    }
    item.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.06)";
    const novo = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest(".tile")).find(t => t && t !== item && area.contains(t)) || null;
    if (novo !== alvo) { alvo?.classList.remove("alvo"); novo?.classList.add("alvo"); alvo = novo; }
  }
  function soltar() {
    const lista = [...area.children], de = lista.indexOf(item), para = lista.indexOf(alvo), foi = ativo;
    limpar();
    if (foi) soltou = Date.now();
    if (foi && de >= 0 && para >= 0) area.mover(de, para);
  }
  area.addEventListener("pointerdown", e => {
    limpar();
    if (e.button || e.target.closest(".x, .estrela, .story, .limpa")) return;
    item = e.target.closest(".tile"); if (!item) return;
    x0 = e.clientX; y0 = e.clientY;
    if (e.pointerType !== "mouse") espera = setTimeout(levantar, 280);
    document.addEventListener("pointermove", mexer); document.addEventListener("pointerup", soltar); document.addEventListener("pointercancel", limpar);
  });
  /* depois de arrastar, o toque não abre a foto */
  area.addEventListener("click", e => { if (Date.now() - soltou < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  area.addEventListener("touchmove", e => { if (ativo) e.preventDefault(); }, { passive: false });
  area.addEventListener("contextmenu", e => e.preventDefault());
};
