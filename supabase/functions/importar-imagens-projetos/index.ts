// Baixa a foto de cada projeto (origem_imagem) e guarda no bucket privado 'cards'. Só com a chave do agente.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const hdr = { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json' };
Deno.serve(async (req) => {
  const chave = req.headers.get('x-agente-chave') || '';
  const ok = await fetch(URL_ + '/rest/v1/rpc/verificar_chave_agente', { method: 'POST', headers: hdr, body: JSON.stringify({ k: chave }) }).then(r => r.json()).catch(() => false);
  if (ok !== true) return new Response('nao autorizado', { status: 401 });
  const rows = await fetch(URL_ + '/rest/v1/projetos?select=id,nome,origem_imagem&imagem=is.null&origem_imagem=not.is.null', { headers: hdr }).then(r => r.json());
  const res: Record<string, string> = {};
  for (const p of rows as { id: string; nome: string; origem_imagem: string }[]) {
    try {
      const u = new URL(p.origem_imagem);
      if (u.protocol !== 'https:') { res[p.nome] = 'url'; continue; }
      const im = await fetch(u.href, { headers: { 'User-Agent': 'PainelMBRAS/1.0' }, signal: AbortSignal.timeout(20000) });
      const ct = (im.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[ct];
      if (!im.ok || !ext) { res[p.nome] = 'tipo ' + ct + ' ' + im.status; continue; }
      const buf = new Uint8Array(await im.arrayBuffer());
      if (!buf.length || buf.length > 9 * 1024 * 1024) { res[p.nome] = 'tamanho ' + buf.length; continue; }
      const path = crypto.randomUUID() + '.' + ext;
      const up = await fetch(URL_ + '/storage/v1/object/cards/' + path, { method: 'POST', headers: { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': ct }, body: buf });
      if (!up.ok) { res[p.nome] = 'upload ' + up.status; continue; }
      const pa = await fetch(URL_ + '/rest/v1/projetos?id=eq.' + p.id, { method: 'PATCH', headers: hdr, body: JSON.stringify({ imagem: path }) });
      res[p.nome] = pa.ok ? 'ok' : 'patch ' + pa.status;
    } catch (e) { res[p.nome] = 'erro ' + String((e as Error).message || e).slice(0, 60); }
  }
  return new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json' } });
});
