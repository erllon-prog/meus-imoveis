/* metragem com vírgula ou ponto vira sempre 222,33; 1.000 é mil */
window.Medida=valor=>{
  const t=String(valor??"").trim().replace(/\s|m²|m2$|metros?|m$/gi,""); if(!t)return "";
  const v=t.lastIndexOf(","), p=t.lastIndexOf(".");
  let n=v>=0&&p>=0?(v>p?t.replace(/\./g,"").replace(",","."):t.replace(/,/g,"")):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,""):t.replace(",",".");
  if(!/^\d*\.?\d+$|^\d+\.$/.test(n))return String(valor).trim();
  n=n.replace(/\.0*$/,"").replace(/^\./,"0.");
  return Number(n)>0?n.replace(".",","):"";
};
/* lê o anúncio do parceiro e preenche só os dados do imóvel; nome, CRECI e telefone dele são ignorados */
/* na fala os números podem vir por extenso: "trezentos e cinquenta mil" vira 350000 */
const VALORES={um:1,uma:1,dois:2,duas:2,"três":3,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,"cinqüenta":50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,trezentos:300,quatrocentos:400,quinhentos:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900};
const ESCALAS={mil:1000,"milhão":1e6,"milhões":1e6,milhao:1e6,milhoes:1e6};
const PALAVRA="(?:\\d+(?:[.,]\\d+)*|"+Object.keys({...VALORES,...ESCALAS}).sort((a,b)=>b.length-a.length).join("|")+")(?![\\p{L}\\d])";
const SEQUENCIA=new RegExp("(?<![\\p{L}\\d.,])"+PALAVRA+"(?:\\s+(?:e\\s+)?"+PALAVRA+")*","giu");
function porExtenso(t){
  return t.replace(SEQUENCIA,trecho=>{
    const p=trecho.toLowerCase().split(/\s+/).filter(x=>x!=="e");
    if(p.every(x=>/^\d/.test(x)))return trecho; /* telefone e afins ficam como estão */
    let total=0,parte=0;
    for(const x of p){
      if(ESCALAS[x]){total+=(parte||1)*ESCALAS[x];parte=0}
      else parte+=/^\d/.test(x)?Number(x.replace(/\./g,"").replace(",",".")):VALORES[x];
    }
    return String(total+parte);
  });
}
function lerAnuncio(original){
  const t=porExtenso(original);
  const acha=(...res)=>{for(const r of res){const m=t.match(r);if(m)return m[1].trim()}return ""};
  const inicio=original.split("\n").map(l=>l.replace(/[*_]/g,"").trim()).filter(Boolean).slice(0,3).join("\n");
  const tipos=[["Apartamento",/apartamento|\bapto\b/i],["Sobrado",/sobrado/i],["Chácara",/ch[áa]cara/i],["Sítio",/s[íi]tio/i],["Sala comercial",/sala comercial|ponto comercial/i],["Casa",/\bcasa\b/i],["Terreno",/terreno|\blote\b/i]];
  const lugar=inicio.match(/(?:\s|^)(?:no|na)\s+([^\n]+?)(?:\s+em\s+|\s*[,–—-]\s*)([^\n,\/–—-]+?)\s*[\/-]\s*SP\b/i);
  /* falado, o endereço vem sem "/SP": aceita as cidades da região */
  const falado=original.match(/(?:\s|^)(?:no|na)\s+(?:bairro\s+)?((?:(?!\s(?:no|na)\s)[^\n,.])+?)\s+(?:em|de)\s+(Lins|Guaiçara|Promissão|Cafelândia|Getulina|Sabino|Guarantã)(?![\p{L}])/iu);
  /* bairro e cidade terminam antes de contato, nome de corretor ou telefone na mesma linha */
  const FIM=/\s+[-–—|]\s+|[;,(📲📞]|\s*\b(?:falar|fale|contato|ligar|ligue|chamar|chame|corretora?|creci|whats(?:app)?|telefone|tel)\b|\s*\d{4,}/iu;
  const limpo=x=>x.split(FIM)[0].replace(/[*_.]+$/,"").trim().replace(/(?<=^|\s)(?!(?:de|da|do|das|dos|e)(?:\s|$))\p{Ll}/gu,c=>c.toUpperCase());
  const d={
    negocio:/alug|loca[çc][ãa]o/i.test(t)?"Aluguel":"Venda",
    tipo:(tipos.find(([,r])=>r.test(inicio))||tipos.find(([,r])=>r.test(t))||["Casa"])[0],
    bairro:limpo(acha(/bairro\s*:\s*([^\n]+)/i)||(lugar?lugar[1]:"")||(falado?falado[1]:"")||((original.match(/bairro\s+([^\n,.]+?)(?=\s+em\s|[,.\n]|$)/i)||[])[1]||"")),
    cidade:limpo(acha(/cidade\s*:\s*([^\n\/]+)/i)||(lugar?lugar[2]:"")||(falado?falado[2]:"")||acha(/\b(Lins|Guaiçara|Promissão|Cafelândia|Getulina|Sabino|Guarantã)\b/i)),
    preco:(()=>{
      const v=acha(/R\$\s*([\d.]+(?:,\d{2})?)/i,/(?:valor|pre[çc]o|por)\s*(?:de|é|:)?\s*([\d.]{3,}(?:,\d{2})?)(?!\s*m)/i,/([\d.]{3,}(?:,\d{2})?)\s*reais/i).replace(/,00$/,"").replace(/\.$/,"");
      const n=Number(v.replace(/\./g,"").replace(",","."));
      const solto=Number(acha(/(?<![\d.,]|[\d)][-\s])(\d{4,})(?!\d|[.,]\d|\s*m(?![a-z])|\s*metros|[-\s]\d)/));
      return n?n.toLocaleString("pt-BR"):solto>=10000?solto.toLocaleString("pt-BR"):"";
    })(),
    quartos:acha(/(\d+)\s*(?:quartos?|dormit[óo]rios?|dorms?\b)/i),
    suites:acha(/(\d+)\s*su[íi]tes?/i)||(/su[íi]te/i.test(t)?"1":""),
    banheiros:acha(/(\d+)\s*(?:banheiros?|wc)/i),
    vagas:acha(/(\d+)\s*vagas?/i,/garagem\s*(?:p\/|para|pra|c\/|com|de)?\s*(\d+)/i),
    area:Medida(acha(/(\d+(?:[.,]\d+)*)\s*m(?:²|2|ts)?\s*[\[(]\s*(?:[áa]rea )?constru/i,/(\d+(?:[.,]\d+)*)\s*m(?:etros?(?: quadrados)?|²|2|ts)?\s*(?:de\s+)?(?:constru|[áa]rea constru)/i,/(?:[áa]rea constru[íi]da|constru[çc][ãa]o)\s*(?:de|:)?\s*(\d+(?:[.,]\d+)*)/i)),
    terreno:Medida(acha(/(\d+(?:[.,]\d+)*)\s*m(?:²|2|ts)?\s*[\[(]\s*terreno/i,/terreno\s*(?:de|com|:)?\s*(\d+(?:[.,]\d+)*)\s*m(?![a-df-z])/i,/(\d+(?:[.,]\d+)*)\s*m(?:etros?(?: quadrados)?|²|2|ts)?\s*de\s+terreno/i))
  };
  const regras={"Piscina":/piscina/i,"Área gourmet":/gourmet/i,"Churrasqueira":/churrasqueira/i,"Quintal":/quintal/i,"Móveis planejados":/planejad/i,
    "Ar-condicionado":/ar[- ]condicionado/i,"Energia solar":/energia solar|placas? solar/i,"Portão eletrônico":/port[ãa]o eletr/i,
    "Aceita financiamento":/(?<!n[ãa]o )aceita financ/i,"Perto do centro":/(?:perto|pr[óo]ximo) (?:do|ao) centro/i,"Sala":/\bsala\b(?! comercial)/i,
    "Copa":/\bcopa\b/i,"Cozinha":/cozinha/i,"Banheiro social":/banheiro social|wc social/i,"Área de serviço":/[áa]rea de servi[çc]o|lavanderia/i,
    "Área nos fundos com quarto":/[áa]rea (?:no|nos) fundos? (?:c\/|com) (?:um |1 )?quarto|quarto (?:no|nos) fundos?/i};
  return {campos:d,destaques:Object.keys(regras).filter(k=>regras[k].test(t)),linhas:linhasDaCasa(original)};
}

/* linhas do anúncio que falam da casa. Só entra linha com palavra de imóvel:
   assim nome, CRECI e telefone de outro corretor ficam de fora. */
const DA_CASA=/quarto|dormit|su[íi]te|\bsala|\bcopa\b|cozinha|banheiro|\bwc\b|lavabo|[áa]rea|garagem|\bvagas?\b|quintal|piscina|churrasqueira|gourmet|lavanderia|servi[çc]o|varanda|sacada|escrit[óo]rio|despensa|ed[íi]cula|port[ãa]o|\bpiso|forro|\blaje|reformad|planejad|arm[áa]rio|ar[- ]condicionado|energia|solar|corredor|terra[çc]o|closet|c[ôo]modo|\bmur[oa]|cerca|escritura|documenta|financia|fgts|pr[óo]ximo|perto|acabamento|po[çc]o|aquecedor|alarme|c[âa]mera|elevador|portaria|condom[íi]nio|iptu|terreno|constru|m²/i;
const DE_FORA=/r\$|creci|corretor|contato|whats|telefone|ligue|chame|agende|\bvisit|\d{4,}[-\s]?\d{4}|\(\d{2}\)|#|^(?:casa|apartamento|sobrado|terreno|ch[áa]cara|s[íi]tio)\b.*(?:venda|alug|loca)|^(?:à venda|aluga|vende|bairro|cidade|endere[çc]o|valor|pre[çc]o|descri[çc][ãa]o)\b/i;
/* arruma as linhas: tira título, preço e contato, abre a lista de "Descrição: a, b e c"
   e escreve as medidas por extenso */
const SOBRA=/r\$|creci|corretor|whats|telefone|\d{4,}[-\s]?\d{4}|\(\d{2}\)|#|^(?:casa|apartamento|sobrado|terreno|ch[áa]cara|s[íi]tio)\b.*(?:venda|alug|loca)/i;
function limparLinhas(linhas){
  const saida=[];
  for(const bruta of linhas){
    let l=bruta.replace(/[*_~]/g,"").replace(/^[^\p{L}\p{N}]+/u,"").trim(), itens=[l];
    const desc=l.match(/^descri[çc][ãa]o\s*:?\s*(.*)$/i);
    if(desc)itens=desc[1].split(/,\s+|\s+e\s+(?=[^,]*$)/);
    for(let x of itens){
      x=x.replace(/[\s;,.]+$/,"").trim();
      if(!x||SOBRA.test(x))continue;
      const m=x.match(/^(\d+(?:[.,]\d+)*)\s*m(?:²|2|ts)?\s*[\[(]?\s*(?:de\s+)?(terreno|constru\p{L}*|[áa]rea constru\p{L}*)\s*[\])]?$/iu);
      if(m)x=m[1].replace(/,00$/,"")+" m² de "+(/terreno/i.test(m[2])?"terreno":"construção");
      x=x[0].toUpperCase()+x.slice(1);
      if(!saida.some(y=>y.toLowerCase()===x.toLowerCase()))saida.push(x);
    }
  }
  return saida;
}
function linhasDaCasa(original){
  return limparLinhas(original.split("\n")).filter(l=>l.length<=90&&DA_CASA.test(l)&&!DE_FORA.test(l));
}
