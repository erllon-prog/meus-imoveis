/* aviso de nova versão: a cada publicação suba o número aqui e em versao.json, com as "novidades" */
(() => {
  const VERSAO = "55";
  let aviso;
  async function conferir() {
    if (aviso) return;
    let nova;
    try {
      nova = await (await fetch("versao.json?t=" + Date.now(), { cache: "no-store" })).json();
      if (nova.versao === VERSAO) return;
    } catch (_) { return; }
    /* não interrompe uma publicação em andamento nem o apagador de logo */
    if (["espera", "editor"].some(id => document.getElementById(id)?.hidden === false)) return void setTimeout(conferir, 5000);
    if (aviso) return;
    const el = (tag, estilo, texto) => { const e = document.createElement(tag); e.style.cssText = estilo; if (texto) e.textContent = texto; return e; };
    aviso = el("div", "position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(40,28,16,.55);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px)");
    aviso.setAttribute("role", "dialog"); aviso.setAttribute("aria-label", "Tem versão nova");
    const caixa = el("div", "width:100%;max-width:380px;max-height:100%;overflow:auto;box-sizing:border-box;padding:26px 22px;border-radius:24px;background:#fffdf9;color:#33251a;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)");
    const b = el("button", "width:100%;margin:18px 0 0;padding:18px;font:inherit;font-size:20px;font-weight:700;border:0;border-radius:999px;background:#5a4028;color:#fffaf0", "Atualizar agora");
    const depois = el("button", "display:block;width:auto;margin:10px auto 0;padding:8px;font:inherit;font-size:15px;border:0;background:none;color:#7d6c5b;text-decoration:underline", "Depois");
    b.type = depois.type = "button";
    b.onclick = async () => {
      b.textContent = "Atualizando..."; b.disabled = true;
      /* renova o que o iPhone guardou antes de recarregar */
      const arquivos = [location.href, "index.html", "postagem.html", "vitrine.html", "dados.js", "ler.js?v=50", "limpar.js", "ia.js?v=55", "logo.js?v=55", "fotos.js?v=53", "config.js", "versao.js", "estilo.css"];
      await Promise.all(arquivos.map(a => fetch(a, { cache: "reload" }).catch(() => {})));
      location.reload();
    };
    depois.onclick = () => aviso.remove();
    caixa.append(el("div", "font-size:44px;line-height:1", "✨"), el("strong", "display:block;margin-top:8px;font-size:24px", "Tem versão nova!"));
    if (nova.novidades?.length) {
      const ul = el("ul", "margin:14px 0 0;padding-left:20px;text-align:left;font-size:15px;line-height:1.45;color:#7d6c5b");
      ul.append(...nova.novidades.map(n => el("li", "margin-bottom:4px", n)));
      caixa.append(ul);
    }
    caixa.append(b, depois); aviso.append(caixa); document.body.append(aviso);
  }
  conferir();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) conferir(); });
})();
