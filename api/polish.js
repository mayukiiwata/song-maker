// 歌詞を整える（任意機能）：画面で保存したClaudeのAPIキーで、歌詞の手直し案を1つ返す
const MODEL = 'claude-sonnet-5-5';

const RHYME = {
  strong: '各行の行末（できれば行中も）で、母音をそろえた韻をはっきり踏ませてください。',
  light: '自然さを優先し、行末の母音がそろう箇所を控えめに増やしてください。',
  none: '韻は気にしなくてかまいません。',
};
const LENGTH = {
  shorter: '全体の文字量を2〜3割減らし、歌いやすく詰め込みすぎない量にしてください。',
  same: '全体の文字量はほぼ今のままにしてください。',
  longer: '全体の文字量を2〜3割増やし、Aメロ・Bメロ・サビそれぞれが曲として十分な長さになるようにしてください。',
  fit: '一般的な3〜4分のJ-POPとして適切な文字量（Aメロ4行・Bメロ2〜4行・サビ4〜6行程度）に増減してください。',
};
const KEEP = {
  most: '元の言葉・言い回し・意味はできるだけ残し、必要な箇所だけ直してください。',
  some: '伝えたい意味と雰囲気は残しつつ、言い回しは自由に整えてください。',
  bold: 'テーマと雰囲気だけ残して、大胆に書き直してかまいません。',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POSTのみ' });
  const key = req.headers['x-anthropic-key'];
  if (!key) return res.status(401).json({ error: 'ClaudeのAPIキーが未設定です' });

  const { lyrics = '', rhyme = 'light', length = 'fit', keep = 'some', style = '' } = req.body || {};
  if (!lyrics.trim()) return res.status(400).json({ error: '歌詞を入力してください' });
  if (lyrics.length > 3000) return res.status(400).json({ error: '歌詞は3,000文字までです' });

  const system = 'あなたは日本語の作詞家です。渡された歌詞を、指示に沿って歌として自然で美しい歌詞に整えます。'
    + '出力は整えた歌詞の本文だけにしてください。説明・前置き・コメント・引用符は書かないでください。'
    + '[Verse 1] [Chorus] のような角かっこの見出し行があれば、その行はそのまま残してください。見出しがなければ付けないでください。'
    + '段落の間は空行で区切ってください。';
  const prompt = [
    '次の歌詞を整えてください。',
    `・韻：${RHYME[rhyme] || RHYME.light}`,
    `・文字量：${LENGTH[length] || LENGTH.fit}`,
    `・元の言葉：${KEEP[keep] || KEEP.some}`,
    style ? `・曲の雰囲気（参考）：${style}` : '',
    '',
    '----- 歌詞 -----',
    lyrics,
  ].filter(Boolean).join('\n');

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2500,
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = data?.error?.message || `Claudeのエラー（${r.status}）`;
      return res.status(r.status).json({ error: msg });
    }
    const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
    if (!text) return res.status(502).json({ error: '手直し案が返ってきませんでした' });
    res.status(200).json({ lyrics: text });
  } catch (e) {
    res.status(500).json({ error: '通信エラー：' + e.message });
  }
}
