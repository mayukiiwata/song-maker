// 共通：APIキーは画面で保存したものを毎回ヘッダーで受け取る（サーバーには保存しない）
// 環境変数 APIFRAME_API_KEY があればそちらを予備として使う
export function getKey(req, res) {
  const key = req.headers['x-apiframe-key'] || process.env.APIFRAME_API_KEY;
  if (!key) {
    res.status(401).json({ error: 'APIキーが未設定です。画面上の「APIキー」欄に貼って保存してください' });
    return null;
  }
  return key;
}

export const API_BASE = 'https://api.apiframe.ai/v2';

export function apiHeaders(key) {
  return {
    'X-API-Key': key,
    'Content-Type': 'application/json',
  };
}
