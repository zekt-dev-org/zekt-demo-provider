// Builds the visitor's page and the event that carries it. Reads what the visitor chose from the environment and
// writes the event's payload, as one line of JSON, to this step's outputs.
//
// The visitor's text is never pasted into a script: it arrives through the environment, goes through escapeHtml()
// into the page, and through JSON.stringify() into the payload.
import { appendFileSync } from 'node:fs';

const TEMPLATES = ['landing-page', 'status-badge', 'team-card'];
const THEMES = {
  ocean: { primary: '#0077b6', secondary: '#00b4d8', background: '#001219' },
  sunset: { primary: '#e63946', secondary: '#f4a261', background: '#1a0a00' },
  forest: { primary: '#2d6a4f', secondary: '#52b788', background: '#0a1a0f' },
  midnight: { primary: '#4361ee', secondary: '#7209b7', background: '#0a0a1a' },
  coral: { primary: '#ff6b6b', secondary: '#ffa07a', background: '#1a0a0a' },
};

const { TEMPLATE, THEME, USER_NAME, MESSAGE, CORRELATION_ID, GITHUB_OUTPUT, GITHUB_ENV } = process.env;

function fail(reason) {
  if (GITHUB_ENV) appendFileSync(GITHUB_ENV, `FAILURE_REASON=${reason}\n`);
  console.log(`::error::${reason}`);
  process.exit(1);
}

if (!/^demo-[0-9a-f]{32}$/.test(CORRELATION_ID ?? '')) fail('The demo id is not valid.');
if (!TEMPLATES.includes(TEMPLATE)) fail('The page template is not one of ours.');
if (!Object.hasOwn(THEMES, THEME ?? '')) fail('The colour theme is not one of ours.');

const escapeHtml = (text) => String(text)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const colours = THEMES[THEME];
const name = escapeHtml(USER_NAME || 'Demo User');
const initial = escapeHtml([...(USER_NAME || 'Demo User')][0].toUpperCase());
const message = escapeHtml(MESSAGE || 'Hello from Zekt!');
const published = new Date().toISOString().replace(/\.\d+Z$/, 'Z');

const card = {
  'landing-page': `
    <h1 class="gradient">${name}</h1>
    <p class="message">${message}</p>`,
  'status-badge': `
    <p class="tick" aria-hidden="true">&#10003;</p>
    <h1>${name}&#39;s page</h1>
    <p class="status">Published</p>
    <div class="bar"></div>
    <p class="message">${message}</p>`,
  'team-card': `
    <div class="avatar" aria-hidden="true">${initial}</div>
    <h1>${name}</h1>
    <p class="message">${message}</p>`,
}[TEMPLATE];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${name}&#39;s page, published through Zekt</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Inter, 'Segoe UI', system-ui, sans-serif; background: ${colours.background}; color: #e0e0e0;
    min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
  main { background: #111; border: 1px solid #333; border-radius: 16px; padding: 48px 40px; max-width: 560px;
    width: 100%; text-align: center; line-height: 1.6; }
  h1 { font-size: 30px; line-height: 1.25; margin-bottom: 14px; color: #fff; overflow-wrap: anywhere; }
  .gradient { background: linear-gradient(135deg, ${colours.primary}, ${colours.secondary});
    -webkit-background-clip: text; background-clip: text; color: transparent; }
  .message { font-size: 18px; color: #ccc; margin-bottom: 28px; }
  .tick { font-size: 44px; line-height: 1; color: #00ff88; margin-bottom: 12px; }
  .status { color: #00ff88; font-weight: 600; margin-bottom: 18px; }
  .bar { height: 8px; border-radius: 4px; margin-bottom: 20px;
    background: linear-gradient(90deg, ${colours.primary}, ${colours.secondary}); }
  .avatar { width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center;
    justify-content: center; font-size: 36px; font-weight: 700; color: #fff;
    background: linear-gradient(135deg, ${colours.primary}, ${colours.secondary}); }
  .badge { display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 13px; color: #00ff88;
    background: rgba(0, 255, 136, 0.1); border: 1px solid rgba(0, 255, 136, 0.3); }
  footer { margin-top: 28px; font-size: 12px; color: #999; overflow-wrap: anywhere; }
  footer a { color: #00ff88; }
</style>
</head>
<body>
<main>${card}
    <p class="badge">Published through Zekt</p>
    <footer>
      A demo page, published ${published}. It is removed after about a day.<br>
      ${CORRELATION_ID}<br>
      <a href="https://www.zekt.dev">What is Zekt?</a>
    </footer>
</main>
</body>
</html>
`;

const payload = JSON.stringify({
  correlationId: CORRELATION_ID,
  template: TEMPLATE,
  theme: THEME,
  userName: USER_NAME || 'Demo User',
  html_b64: Buffer.from(html, 'utf8').toString('base64'),
});

appendFileSync(GITHUB_OUTPUT, `payload=${payload}\n`);
console.log(`Built ${html.length} characters of HTML (${TEMPLATE}, ${THEME})`);
