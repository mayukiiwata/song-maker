import { getKey, API_BASE, apiHeaders } from './_auth.js';

export default async function handler(req, res) {
  const key = getKey(req, res);
  if (!key) return;
  const id = String(req.query.id || '');
  if (!/^[\w-]+$/.test(id)) return res.status(400).json({ error: 'ジョブIDが不正です' });

  try {
    const r = await fetch(`${API_BASE}/jobs/${id}`, { headers: apiHeaders(key) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(r.status).json({ error: data.error || data.message || `Apiframeエラー（${r.status}）`, raw: data });
    }
    const job = data.data || data.job || data;
    const status = String(job.status || '').toUpperCase();
    const tracks = (job.result?.tracks || []).map(t => ({
      id: t.id, audioUrl: t.audioUrl, duration: t.duration,
    }));
    res.status(200).json({
      status,
      tracks,
      error: job.error || job.errorMessage || null,
    });
  } catch (e) {
    res.status(500).json({ error: '通信エラー：' + e.message });
  }
}
