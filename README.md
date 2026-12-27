# Visual Portal MCP + Skill

[Browse the library / 開啟影像庫](https://ego-011-visual-portal.egow.workers.dev/) · [Example / 範例](https://ego-011-visual-portal.egow.workers.dev/#261704076286)

Find cinematography, composition, editing, color and motion references.
Explore Chinese, English, Japanese and Korean technique labels, then mix
published Chinese or English prompt layers. No account or API key required.

搜尋構圖、運鏡、轉場、特效、光影、動態設計及節奏參考。分類及標籤支援繁中、英文、日文、韓文。中英提示詞可按層組合。無需登入。

## Connect / 連接

Add a Streamable HTTP MCP server named `visual-portal` with URL
`https://ego-011-visual-portal.egow.workers.dev/mcp`. For stdio-only clients,
use Node.js 22+ and the following local bridge. No npm install is needed.

支援遠端 MCP 的客戶端可直接使用上述網址。只支援 stdio 時，先安裝 Node.js 22 或以上，然後執行：

```sh
git clone https://github.com/kingheiego/visual-portal-mcp.git
cd visual-portal-mcp
node visual-portal.mjs
```

The bridge waits for newline-separated JSON-RPC on stdin. In your client's
MCP configuration, use `node` as the command and the **absolute path** to
`visual-portal.mjs` as its only argument. Copy `skills/visual-portal` to
your client's skills directory if supported. To remove, disconnect the
server and remove that skill folder. The bridge has no background daemon.

本機橋接程式等候 JSON-RPC 輸入。在 MCP 設定填入 `node` 和 `visual-portal.mjs`
的絕對路徑；可把 `skills/visual-portal` 複製到客戶端技能目錄。移除時解除連接並移除該技能。

## Try / 試用

> Find three featured camera moves. Show cards and combine only their timing and framing.
>
> 找三個精選運鏡，顯示參考卡，只組合節奏和構圖。

```sh
node smoke.mjs
```

`list_techniques`, `search`, `recommend_references`, `find_similar`,
`fetch`, `get_prompt_layers`, `compose_prompt`, `render_reference_cards`.
Cards use structured data and linked posters; display varies by client.
Open the named links if inline previews are unavailable. On 429, wait a minute.

## Privacy / 私隱

The bridge sends tool arguments to the public service and keeps up to 64
responses in memory for 30 seconds. It does not upload local files, install
services or forward client identity metadata. Use non-sensitive search terms.
Your AI client may send results to its own provider. Video is not prefetched.

查詢參數會傳往公開服務，請勿輸入機密。橋接程式只在記憶體暫存結果 30 秒，不會上載本機檔案。
卡片顯示視客戶端而定；未能顯示時請使用連結。遇到限流請稍後再試。

The MIT license covers this client and skill only, not the hosted catalog,
media, prompts, trademarks or third-party works. Report issues without private data.
