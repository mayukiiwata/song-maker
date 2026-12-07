// 別ドメインのMP3をそのまま保存できるよう中継する
export default async function handler(req, res) {
  const url = String(req.query.url || '');
  const name = String(req.query.name || 'song').replace(/[^\w\-]/g, '_');
  if (!/^https:\/\//.test(url)) return res.status(400).json({ error: 'URLが不正です' });

  try {
    const r = await fetch(url);
    if (!r.ok) return res.status(r.status).json({ error: `取得失敗（${r.status}）` });
    const type = r.headers.get('content-type') || '';
    if (!/audio|mpeg|octet-stream/.test(type)) return res.status(400).json({ error: '音声ファイルではありません' });
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', `attachment; filename="${name}.mp3"`);
    res.status(200).send(buf);
  } catch (e) {
    res.status(500).json({ error: '通信エラー：' + e.message });
  }
}
