# zekt-demo-provider

The first of the two repositories behind the live demo on
[www.zekt.dev](https://www.zekt.dev/zekt-demo.html#dispatch).

A visitor picks a look and a message. This repository builds a small web page from them and sends it, as one event,
to Zekt. [zekt-demo-consumer](https://github.com/zekt-dev-org/zekt-demo-consumer) subscribes to that event and
publishes the page. This repository has no token for the other one, and its workflow never names it.

```
visitor → this repository → Zekt → zekt-demo-consumer → GitHub Pages
```

## What to look at

| File | What it shows |
|---|---|
| [`zekt-ship-it-provider.yml`](.github/workflows/zekt-ship-it-provider.yml) | Sending an event with [`zekt-action`](https://github.com/zekt-dev-org/zekt-action): no secret is stored, only `id-token: write` |
| [`build-page.mjs`](.github/scripts/build-page.mjs) | Building the page and the event's payload from text a stranger typed |
| [`report-progress.mjs`](.github/scripts/report-progress.mjs) | How the demo page knows how far the run is. Only the demo needs this |

Text from outside reaches a script through `env:`, never as an expression inside `run:`. Copy that part too.

## The event

`event_type` is `ship-it-demo`. The subscriber reads the payload at `github.event.client_payload.zekt.payload`:

| Field | Value |
|---|---|
| `correlationId` | The demo's id, `demo-` and 32 characters |
| `template` | `landing-page`, `status-badge` or `team-card` |
| `theme` | `ocean`, `sunset`, `forest`, `midnight` or `coral` |
| `userName` | The name the visitor typed |
| `html_b64` | The finished page, base64-encoded |

## Variables

| Variable | Value |
|---|---|
| `ZEKT_DEMO_API` | Where progress is reported: `https://www.zekt.dev` |
| `ZEKT_API_URL` | Only for a copy that must not use production: that environment's API address |
