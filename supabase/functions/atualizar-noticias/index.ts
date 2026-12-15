// Agente de notícias da MBRAS: alturíssimo padrão, bairros nobres, wellness/bem-estar e localização em São Paulo.
// Para cada notícia nova, também guarda a imagem de capa da própria matéria (og:image) no bucket privado 'cards'.
// Só roda se o chamador enviar a chave do agente (guardada no Vault do banco).
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const FONTES = [
  { nome: 'Secovi-SP', feed: 'https://secovi.com.br/feed/' },
  { nome: 'Secovi-SP', feed: 'https://secovi.com.br/feed/?paged=2' },
  { nome: 'Portas', feed: 'https://portas.com.br/feed/' },
  { nome: 'Portas', feed: 'https://portas.com.br/feed/?paged=2' },
  { nome: 'Portas', feed: 'https://portas.com.br/feed/?paged=3' },
  { nome: 'Portas', feed: 'https://portas.com.br/feed/?paged=4' },
  { nome: 'Portas', feed: 'https://portas.com.br/feed/?paged=5' },
  { nome: 'Portas', feed: 'https://portas.com.br/feed/?paged=6' },
];
const NOBRE = /alt[íi]ssimo[\s-]+padr|alto[\s-]+padr|ultra[\s-]?luxo|\bluxo\b|de luxo|mans[ãa]o|mans[õo]es|branded|\bjardins\b|jardim paulista|jardim paulistano|jardim europa|jardim am[ée]rica|cidade jardim|alto de pinheiros|\bpinheiros\b|itaim|vila nova concei|brooklin|campo belo|moema|faria lima/i;
const BEM = /wellness|well-being|bem[\s-]?estar|qualidade de vida|\bsa[úu]de\b|localiza[çc][ãa]o|mobilidade|[áa]reas? verdes?|\bparques?\b|sustent|\bspa\b|longevidade|biofilia|hotelaria/i;
const IMOV = /im[óo]ve(l|is)|residen|apartament|moradia|morar|lan[çc]amento|empreendimento|incorpora/i;
const SP = /s[ãa]o paulo|capital paulista|paulistan|, SP\b|jardins|itaim|moema|pinheiros|brooklin|campo belo|cidade jardim|vila nova concei|faria lima/i;
const FORA = /campinas|baixada|santos|interior|ribeir[ãa]o|sorocaba|montes claros|minha casa|minha vida|mcmv|habita[çc][ãa]o popular|popular|baixa renda|distrato|apresenta[çc][õo]es|webinar|evento|ladr|furt|roubo|crime|pol[íi]cia|opera[çc][ãa]o|mandado|aposta|temporal|chuva|inc[êe]ndio|morre|preso|pris[ãa]o|plano de sa[úu]de|hospital|itaquera|butantã|vila leopoldina|zona leste|parelheiros/i;
const MAX_DIAS = 45, POR_FONTE = 5, MANTER = 8, MAX_IMG = 6 * 1024 * 1024;

const hdr = { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json' };
const txt = (s: string) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
  .replace(/&#8211;|&#8212;/g, '-').replace(/&#8220;|&#8221;/g, '"').replace(/&#8216;|&#8217;/g, "'").replace(/\s+/g, ' ').trim();
const tag = (b: string, t: string) => { const m = b.match(new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>', 'i')); return m ? m[1] : ''; };

type Item = { titulo: string; link: string; data: Date; fonte: string };
async function itens(f: { nome: string; feed: string }, diag: string[]) {
  const r = await fetch(f.feed, { headers: { 'User-Agent': 'PainelMBRAS/1.0 (leitor de feed)' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(f.feed + ' ' + r.status);
  const xml = (await r.text()).slice(0, 600000);
  const out: Item[] = [];
  let total = 0;
  for (const b of xml.split(/<item[\s>]/i).slice(1)) {
    total++;
    const titulo = txt(tag(b, 'title')), link = txt(tag(b, 'link')), desc = txt(tag(b, 'description'));
    const data = new Date(txt(tag(b, 'pubDate')));
    if (!titulo || !/^https?:\/\//i.test(link) || isNaN(+data)) continue;
    if (Date.now() - +data > MAX_DIAS * 864e5) continue;
    const t = titulo + ' ' + desc;
    if (FORA.test(t)) continue;
    if (!SP.test(t)) continue;
    if (!(NOBRE.test(t) || (BEM.test(t) && IMOV.test(t)))) continue;
    out.push({ titulo: titulo.slice(0, 300), link, data, fonte: f.nome });
  }
  diag.push(f.feed.replace('https://', '') + ': ' + total + ' itens, ' + out.length + ' servem');
  return out;
}

// Procura a imagem de capa da matéria (og:image), baixa e guarda no bucket privado. Devolve o caminho ou null.
async function capa(link: string, erros: string[]): Promise<string | null> {
  try {
    const p = await fetch(link, { headers: { 'User-Agent': 'PainelMBRAS/1.0 (leitor de feed)' }, signal: AbortSignal.timeout(12000) });
    if (!p.ok) return null;
    const html = (await p.text()).slice(0, 400000);
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
    if (!m) return null;
    const u = new URL(m[1].replace(/&amp;/g, '&'), link);
    if (u.protocol !== 'https:') return null;
    const im = await fetch(u.href, { headers: { 'User-Agent': 'PainelMBRAS/1.0 (leitor de feed)' }, signal: AbortSignal.timeout(15000) });
    const ct = (im.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[ct];
    if (!im.ok || !ext) return null;
    const buf = new Uint8Array(await im.arrayBuffer());
    if (!buf.length || buf.length > MAX_IMG) return null;
    const path = crypto.randomUUID() + '.' + ext;
    const up = await fetch(URL_ + '/storage/v1/object/cards/' + path, { method: 'POST', headers: { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': ct }, body: buf });
    if (!up.ok) { erros.push('capa ' + up.status); return null; }
    return path;
  } catch (e) { erros.push('capa: ' + String((e as Error).message || e).slice(0, 80)); return null; }
}

Deno.serve(async (req) => {
  const chave = req.headers.get('x-agente-chave') || '';
  const ok = await fetch(URL_ + '/rest/v1/rpc/verificar_chave_agente', { method: 'POST', headers: hdr, body: JSON.stringify({ k: chave }) }).then(r => r.json()).catch(() => false);
  if (ok !== true) return new Response('nao autorizado', { status: 401 });

  const erros: string[] = [], diag: string[] = [];
  let achados: Item[] = [];
  for (const f of FONTES) { try { achados = achados.concat(await itens(f, diag)); } catch (e) { erros.push(String((e as Error).message || e)); } }
  const vistos = new Set<string>(), cont: Record<string, number> = {};
  const todos = achados.sort((a, b) => +b.data - +a.data).filter(i => {
    if (vistos.has(i.link) || (cont[i.fonte] || 0) >= POR_FONTE) return false;
    vistos.add(i.link); cont[i.fonte] = (cont[i.fonte] || 0) + 1; return true;
  });

  const links = todos.map(i => i.link);
  const ja = links.length ? await fetch(URL_ + '/rest/v1/noticias?select=link&link=in.(' + links.map(l => '"' + l.replace(/"/g, '') + '"').join(',') + ')', { headers: hdr }).then(r => r.json()) : [];
  const existentes = new Set((Array.isArray(ja) ? ja : []).map((x: { link: string }) => x.link));
  const novos = todos.filter(i => !existentes.has(i.link)).sort((a, b) => +a.data - +b.data);
  let gravados = 0, comCapa = 0;
  for (const i of novos) {
    const imagem = await capa(i.link, erros);
    if (imagem) comCapa++;
    const r = await fetch(URL_ + '/rest/v1/noticias', { method: 'POST', headers: { ...hdr, Prefer: 'return=minimal' },
      body: JSON.stringify({ titulo: i.titulo, link: i.link, imagem, fonte: i.fonte + ' · ' + i.data.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }), automatica: true }) });
    if (r.ok) gravados++; else { erros.push('gravar ' + r.status); if (imagem) await fetch(URL_ + '/storage/v1/object/cards/' + imagem, { method: 'DELETE', headers: hdr }); }
  }
  // mantém só as 8 automáticas mais recentes e apaga as fotos das removidas
  const lista = await fetch(URL_ + '/rest/v1/noticias?select=id,imagem&automatica=eq.true&order=criado_em.desc&offset=' + MANTER, { headers: hdr }).then(r => r.json()).catch(() => []);
  if (Array.isArray(lista) && lista.length) {
    await fetch(URL_ + '/rest/v1/noticias?id=in.(' + lista.map((x: { id: string }) => x.id).join(',') + ')', { method: 'DELETE', headers: hdr });
    for (const x of lista as { imagem: string | null }[]) if (x.imagem) await fetch(URL_ + '/storage/v1/object/cards/' + x.imagem, { method: 'DELETE', headers: hdr });
  }
  return new Response(JSON.stringify({ lidos: todos.length, gravados, comCapa, erros, diag }), { headers: { 'Content-Type': 'application/json' } });
});
