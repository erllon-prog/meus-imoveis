/* aviso de nova versão: suba o número aqui e em versao.json a cada publicação */
(() => {
  const VERSAO = "43";
  let aviso;
  async function conferir() {
    if (aviso) return;
    try {
      const r = await fetch("versao.json?t=" + Date.now(), { cache: "no-store" });
      const { versao } = await r.json();
      if (versao === VERSAO) return;
    } catch (_) { return; }
    aviso = document.createElement("div");
    aviso.setAttribute("role", "status");
    aviso.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99;display:flex;gap:12px;align-items:center;justify-content:space-between;max-width:656px;margin:auto;padding:12px 14px;border-radius:14px;background:var(--cartao);color:var(--texto);border:2px solid var(--cor);box-shadow:0 6px 24px rgba(0,0,0,.3)";
    const t = document.createElement("span"), b = document.createElement("button");
    t.textContent = "Nova versão disponível";
    b.type = "button"; b.textContent = "Atualizar";
    b.style.cssText = "width:auto;margin:0;padding:10px 16px;font:inherit;font-weight:700;border:0;border-radius:10px;background:var(--cor);color:var(--corTexto,#fff)";
    b.onclick = async () => {
      b.textContent = "Atualizando..."; b.disabled = true;
      /* renova o que o iPhone guardou antes de recarregar */
      const arquivos = [location.href, "index.html", "postagem.html", "vitrine.html", "dados.js", "ler.js", "config.js", "versao.js", "estilo.css"];
      await Promise.all(arquivos.map(a => fetch(a, { cache: "reload" }).catch(() => {})));
      location.reload();
    };
    aviso.append(t, b); document.body.append(aviso);
  }
  conferir();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) conferir(); });
})();
