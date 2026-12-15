// Guarda uma prévia (miniatura) de arquivo de pasta pública do Drive em um material, e apaga prévias que sobraram. Só com a chave do agente.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const hdr = { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': 'application/json' };
Deno.serve(async (req) => {
  const chave = req.headers.get('x-agente-chave') || '';
  const ok = await fetch(URL_ + '/rest/v1/rpc/verificar_chave_agente', { method: 'POST', headers: hdr, body: JSON.stringify({ k: chave }) }).then(r => r.json()).catch(() => false);
  if (ok !== true) return new Response('nao autorizado', { status: 401 });
  const { material_id, ids, total, apagar } = await req.json();
  const res: string[] = [];
  if (Array.isArray(apagar)) {
    for (const p of apagar) {
      if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(p)) { res.push('nome'); continue; }
      const d = await fetch(URL_ + '/storage/v1/object/cards/' + p, { method: 'DELETE', headers: hdr });
      res.push('del ' + d.status);
    }
  }
  if (!Array.isArray(ids)) return new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json' } });
  if (!/^[0-9a-f-]{36}$/.test(material_id)) return new Response('pedido invalido', { status: 400 });
  const paths: string[] = [];
  for (const id of ids.slice(0, 12)) {
    if (!/^[A-Za-z0-9_-]{20,60}$/.test(id)) { res.push('id'); continue; }
    try {
      const im = await fetch('https://drive.google.com/thumbnail?id=' + id + '&sz=w1000', { signal: AbortSignal.timeout(20000) });
      const ct = (im.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[ct];
      if (!im.ok || !ext) { res.push('tipo ' + ct + ' ' + im.status); continue; }
      const buf = new Uint8Array(await im.arrayBuffer());
      if (!buf.length || buf.length > 8 * 1024 * 1024) { res.push('tamanho'); continue; }
      const path = crypto.randomUUID() + '.' + ext;
      const up = await fetch(URL_ + '/storage/v1/object/cards/' + path, { method: 'POST', headers: { apikey: SRK, Authorization: 'Bearer ' + SRK, 'Content-Type': ct }, body: buf });
      if (!up.ok) { res.push('upload ' + up.status); continue; }
      paths.push(path); res.push('ok');
    } catch (e) { res.push('erro ' + String((e as Error).message || e).slice(0, 50)); }
  }
  if (paths.length) {
    const pa = await fetch(URL_ + '/rest/v1/materiais?id=eq.' + material_id, { method: 'PATCH', headers: hdr, body: JSON.stringify({ previas: paths, total_arquivos: total ?? null }) });
    res.push('patch ' + pa.status);
  }
  return new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json' } });
});
