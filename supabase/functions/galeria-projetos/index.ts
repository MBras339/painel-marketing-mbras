// Para um projeto com código (ex.: MB19655), baixa todas as fotos da galeria do site da MBRAS e guarda no bucket privado 'cards'.
// Corpo: { codigo, urls? }. Só funciona com a chave do agente (cabeçalho x-agente-chave).
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const hdr = { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json' };
const MAX = 60, LOTE = 5;
async function uma(url: string): Promise<string | null> {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.hostname !== 'ik.imagekit.io') return null;
    u.searchParams.set('tr', 'w-1600,q-78,f-jpg');
    const im = await fetch(u.href, { headers: { 'User-Agent': 'PainelMBRAS/1.0' }, signal: AbortSignal.timeout(25000) });
    const ct = (im.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!im.ok || ct !== 'image/jpeg') return null;
    const buf = new Uint8Array(await im.arrayBuffer());
    if (!buf.length || buf.length > 8 * 1024 * 1024) return null;
    const path = crypto.randomUUID() + '.jpg';
    const up = await fetch(URL_ + '/storage/v1/object/cards/' + path, { method: 'POST', headers: { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': ct }, body: buf });
    return up.ok ? path : null;
  } catch { return null; }
}
Deno.serve(async (req) => {
  const chave = req.headers.get('x-agente-chave') || '';
  const ok = await fetch(URL_ + '/rest/v1/rpc/verificar_chave_agente', { method: 'POST', headers: hdr, body: JSON.stringify({ k: chave }) }).then(r => r.json()).catch(() => false);
  if (ok !== true) return new Response('nao autorizado', { status: 401 });
  const { codigo, urls } = await req.json();
  if (!/^MB\d{3,6}$/.test(codigo)) return new Response('codigo invalido', { status: 400 });
  let lista: string[] = Array.isArray(urls) ? urls : [];
  let origem = 'corpo';
  if (!lista.length) {
    origem = 'site';
    const r = await fetch('https://www.mbras.com.br/api/go-api/api/photos-all/' + codigo, { headers: { 'User-Agent': 'PainelMBRAS/1.0', Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) return new Response(JSON.stringify({ erro: 'site ' + r.status }), { status: 502, headers: { 'Content-Type': 'application/json' } });
    const j = await r.json();
    lista = (j.photos || []).sort((a: { seq: number }, b: { seq: number }) => a.seq - b.seq).map((p: { imagekit_url: string }) => p.imagekit_url);
  }
  lista = lista.slice(0, MAX);
  const proj = await fetch(URL_ + '/rest/v1/projetos?select=id,galeria&codigo=eq.' + codigo, { headers: hdr }).then(r => r.json());
  if (!Array.isArray(proj) || !proj[0]) return new Response(JSON.stringify({ erro: 'projeto nao encontrado' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  const paths: (string | null)[] = [];
  for (let i = 0; i < lista.length; i += LOTE) paths.push(...await Promise.all(lista.slice(i, i + LOTE).map(uma)));
  const boas = paths.filter((p): p is string => !!p);
  if (boas.length) {
    const antigas: string[] = proj[0].galeria || [];
    await fetch(URL_ + '/rest/v1/projetos?id=eq.' + proj[0].id, { method: 'PATCH', headers: hdr, body: JSON.stringify({ galeria: boas }) });
    for (const a of antigas) await fetch(URL_ + '/storage/v1/object/cards/' + a, { method: 'DELETE', headers: hdr });
  }
  return new Response(JSON.stringify({ codigo, origem, total: lista.length, gravadas: boas.length }), { headers: { 'Content-Type': 'application/json' } });
});
