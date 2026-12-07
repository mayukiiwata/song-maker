import { getKey, API_BASE, apiHeaders } from './_auth.js';

const VERSIONS = ['auto', 'mureka-9', 'mureka-8', 'mureka-o2', 'mureka-7.6'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POSTのみ' });
  const key = getKey(req, res);
  if (!key) return;

  const { prompt = '', lyrics = '', modelVersion = 'mureka-9' } = req.body || {};
  if (!prompt.trim()) return res.status(400).json({ error: 'スタイルを入力してください' });
  if (prompt.length > 1024) return res.status(400).json({ error: 'スタイルは1,024文字までです' });
  if (lyrics.length > 3000) return res.status(400).json({ error: '歌詞は3,000文字までです' });

  const murekaParams = {
    model_version: VERSIONS.includes(modelVersion) ? modelVersion : 'auto',
  };
  if (lyrics.trim()) murekaParams.lyrics = lyrics;

  try {
    const r = await fetch(`${API_BASE}/music/generate`, {
      method: 'POST',
      headers: apiHeaders(key),
      body: JSON.stringify({ prompt, model: 'mureka', murekaParams }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      return res.status(r.status).json({ error: data.error || data.message || `Apiframeエラー（${r.status}）`, raw: data });
    }
    const jobId = data.id || data.jobId || data.job_id || data.data?.id || data.job?.id;
    if (!jobId) return res.status(502).json({ error: 'ジョブIDが返ってきませんでした', raw: data });
    res.status(200).json({ jobId });
  } catch (e) {
    res.status(500).json({ error: '通信エラー：' + e.message });
  }
}
