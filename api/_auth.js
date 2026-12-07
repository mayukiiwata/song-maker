// 共通：APIキーの決め方
// 1) 画面で保存した自分のキー（x-apiframe-key）があればそれを使う（サーバーには保存しない）
// 2) なければ「お試し」：合言葉（x-trial-pass）がVercel環境変数 TRIAL_PASSWORD と一致したときだけ、
//    オーナーのキー（環境変数 APIFRAME_API_KEY）を使う。合言葉はコードには書かない（リポジトリが公開のため）
export function getKey(req, res) {
  const own = req.headers['x-apiframe-key'];
  if (own) return own;

  const pass = (req.headers['x-trial-pass'] || '').trim();
  const clean = v => (v || '').trim().replace(/^["']+|["']+$/g, '').trim(); // 環境変数に紛れた空白・改行・引用符を除く
  const trialPass = clean(process.env.TRIAL_PASSWORD);
  const ownerKey = clean(process.env.APIFRAME_API_KEY);
  if (pass && trialPass && ownerKey && pass === trialPass) return ownerKey;

  if (pass) {
    const why = !trialPass || !ownerKey ? 'お試しは今使えません（サーバー側の設定がまだです）' : 'お試し用の合言葉が違います';
    res.status(401).json({ error: why });
    return null;
  }
  res.status(401).json({ error: 'APIキーが未設定です。画面上の「APIキー」欄に貼って保存するか、お試しの合言葉を入れてください' });
  return null;
}

export const API_BASE = 'https://api.apiframe.ai/v2';

export function apiHeaders(key) {
  return {
    'X-API-Key': key,
    'Content-Type': 'application/json',
  };
}
