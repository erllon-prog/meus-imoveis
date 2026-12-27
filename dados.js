/* Acesso aos dados: Supabase quando configurado, senão modo de teste no aparelho. */
window.Banco = (() => {
  const teste = !CONFIG.url || !CONFIG.chave;
  const CHAVE = "imoveis-teste";
  let sb;

  const local = {
    ler: () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (_) { return []; } },
    gravar: l => localStorage.setItem(CHAVE, JSON.stringify(l))
  };
  const ok = r => { if (r.error) throw r.error; return r.data; };

  async function iniciar() {
    if (teste) return true;
    if (!sb) await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = res; s.onerror = rej; document.head.append(s);
    });
    sb = sb || supabase.createClient(CONFIG.url, CONFIG.chave);
    return !!(await sb.auth.getSession()).data.session;
  }

  return {
    teste, iniciar,
    entrar: async (email, password) => ok(await sb.auth.signInWithPassword({ email, password })),
    sair: async () => sb.auth.signOut(),
    async listar() {
      if (teste) return local.ler();
      return ok(await sb.from("imoveis").select("*").order("criado_em", { ascending: false }));
    },
    async obter(id) { return (await this.listar()).find(i => i.id === id); },
    async salvar(imovel) {
      if (teste) {
        const l = local.ler();
        const n = { ...imovel, id: imovel.id || crypto.randomUUID() };
        const p = l.findIndex(i => i.id === n.id);
        p < 0 ? l.unshift(n) : l[p] = n;
        local.gravar(l);
        return n;
      }
      const { id, etapa, dados, fotos } = imovel;
      const q = id ? sb.from("imoveis").update({ etapa, dados, fotos }).eq("id", id)
                   : sb.from("imoveis").insert({ etapa, dados, fotos });
      return ok(await q.select().single());
    },
    /* recebe um Blob JPEG e devolve a referência guardada no cadastro */
    async guardarFoto(blob) {
      if (teste) return new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
      const uid = (await sb.auth.getUser()).data.user.id;
      const caminho = uid + "/" + crypto.randomUUID() + ".jpg";
      ok(await sb.storage.from("fotos").upload(caminho, blob, { contentType: "image/jpeg" }));
      return caminho;
    },
    async salvarMarca(nome, blob) {
      if (teste) return;
      const uid = (await sb.auth.getUser()).data.user.id;
      ok(await sb.storage.from("fotos").upload(uid + "/marca-" + nome + ".png", blob, { contentType: "image/png", upsert: true }));
    },
    async lerMarca(nome) {
      if (teste) return null;
      const uid = (await sb.auth.getUser()).data.user.id;
      const r = await sb.storage.from("fotos").download(uid + "/marca-" + nome + ".png");
      return r.error ? null : URL.createObjectURL(r.data);
    },
    /* o endereço de publicação fica na conta, para valer em todos os aparelhos dela */
    async salvarGancho(url) {
      if (teste) return;
      const uid = (await sb.auth.getUser()).data.user.id;
      ok(await sb.storage.from("fotos").upload(uid + "/gancho.txt", new Blob([url], { type: "text/plain" }), { contentType: "text/plain", upsert: true }));
    },
    async lerGancho() {
      if (teste) return "";
      const uid = (await sb.auth.getUser()).data.user.id;
      const r = await sb.storage.from("fotos").download(uid + "/gancho.txt");
      return r.error ? "" : (await r.data.text()).trim();
    },
    /* copia as imagens prontas para a nuvem e devolve links temporários, que o Make usa para publicar */
    async linksParaPublicar(blobs) {
      if (teste) throw new Error("sem conta");
      const uid = (await sb.auth.getUser()).data.user.id, pasta = uid + "/pub";
      const antigas = ok(await sb.storage.from("fotos").list(pasta)) || [];
      if (antigas.length) await sb.storage.from("fotos").remove(antigas.map(a => pasta + "/" + a.name));
      const caminhos = [];
      for (const blob of blobs) {
        const caminho = pasta + "/" + crypto.randomUUID() + ".jpg";
        ok(await sb.storage.from("fotos").upload(caminho, blob, { contentType: "image/jpeg" }));
        caminhos.push(caminho);
      }
      return ok(await sb.storage.from("fotos").createSignedUrls(caminhos, 86400)).map(l => l.signedUrl);
    },
    /* ajustes (nome, contato, frase, layout) guardados na conta */
    async salvarAjustes(a) {
      if (teste) return;
      const uid = (await sb.auth.getUser()).data.user.id;
      ok(await sb.storage.from("fotos").upload(uid + "/ajustes.json", new Blob([JSON.stringify(a)], { type: "application/json" }), { contentType: "application/json", upsert: true, cacheControl: "0" }));
    },
    async lerAjustes() {
      if (teste) return null;
      const uid = (await sb.auth.getUser()).data.user.id;
      const r = await sb.storage.from("fotos").download(uid + "/ajustes.json");
      try { return r.error ? null : JSON.parse(await r.data.text()); } catch (_) { return null; }
    },
    async urlFoto(ref) {
      if (teste) return ref;
      const blob = ok(await sb.storage.from("fotos").download(ref));
      return URL.createObjectURL(blob);
    }
  };
})();
