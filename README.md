# AI Leak Guard

Chrome extension that warns before you paste or send secrets (API keys, private keys, passwords, card numbers, SSNs) into AI chatbots, and offers to redact them. Everything runs locally in the browser.

## Try it
1. Open `chrome://extensions`, turn on **Developer mode**.
2. **Load unpacked** → pick this folder.
3. Paste `AKIAIOSFODNN7EXAMPLE` into a supported AI chat.

## Develop
- `node test.js` — detector tests
- `python make_icons.py` — regenerate `icons/` (needs Pillow)
- `sh store/render.sh` — regenerate store images from `store/src/`

Store listing text: `store/listing.txt`. Privacy policy: [`store/privacy-policy.html`](https://dominicoliviano1.github.io/ai-leak-guard/store/privacy-policy.html).
