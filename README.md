# AI Leak Guard

**A Chrome extension that warns you before you paste or send secrets into AI chatbots, and offers to redact them first.**

It only takes one paste. A config file with an AWS key, a stack trace with a database password, a customer record with a card number. Once it's in an AI chat, you can't take it back. AI Leak Guard checks what you paste or type into supported chatbots and stops you before sensitive data gets through.

Everything runs locally in your browser. Nothing you type is sent anywhere.

![Warning dialog](store/1-warning.png)

## How it works

1. Paste text into a supported AI chat.
2. If it contains something sensitive, a warning lists what was found.
3. Choose **Paste redacted** to swap each secret for a placeholder like `[REDACTED AWS access key]`. Your question still makes sense, and the secret stays with you.
4. Or choose **Paste anyway** or **Cancel**. It's always your call.
5. If you typed a secret by hand, the extension also checks your message when you press Enter.

![Redacted paste](store/2-redacted.png)

## What it detects

| Category | Examples |
|---|---|
| API keys and tokens | AWS, OpenAI, Anthropic, Google, Stripe, Slack, GitHub |
| Private keys | RSA, EC and OpenSSH private key blocks |
| Credentials in config | `password=`, `secret=`, `api_key=` lines, database URLs with a password |
| Session tokens | JWTs |
| Personal data | US Social Security numbers, credit card numbers |

Credit card numbers are checked with the **Luhn algorithm**, so order numbers and phone numbers don't trigger false alarms. Specific patterns run before general ones, so an Anthropic key isn't reported as an OpenAI key.

## Add your own patterns

Click the toolbar icon to add words or patterns specific to your company, such as project code names, customer IDs or internal domains. Use plain text or a regular expression. Patterns sync across your Chrome profile and apply immediately.

![Custom patterns](store/3-custom.png)

## Supported sites

ChatGPT · Claude · Gemini · Microsoft Copilot · Perplexity · DeepSeek · Grok

The extension only runs on these sites.

## Privacy

- All checks happen inside your browser.
- No servers, no analytics, no tracking.
- Custom patterns are stored in your own Chrome sync storage.
- Permission used: `storage` only.

See the full [privacy policy](store/privacy-policy.html).

## Install (developer mode)

1. Clone or download this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Paste `AKIAIOSFODNN7EXAMPLE` (AWS's documented example key, not a real credential) into a supported AI chat to see the warning.

## Development

```bash
node test.js                # run the detector tests
python make_icons.py        # regenerate icons/ (needs Pillow)
sh store/render.sh          # regenerate store images from store/src/
```

| File | Purpose |
|---|---|
| `detectors.js` | Detection patterns, Luhn check, redaction (shared with tests) |
| `content.js` | Intercepts paste and send events, shows the warning dialog |
| `popup.html` / `popup.js` | Toolbar popup for custom patterns |
| `manifest.json` | Chrome extension manifest (Manifest V3) |
| `test.js` | Tests for detectors, redaction and custom patterns |
| `store/` | Chrome Web Store listing text, images and privacy policy |

## Limitations

- Detection is pattern-based. It can't catch a secret that has no recognizable format, and a regex can occasionally flag harmless text.
- It is designed for pasted and typed text.
- It only covers the sites listed above.
- Personal-data detection currently covers US Social Security numbers and credit card numbers.

## Author

Dominic Oliviano, BSIT student at STI College Global City.
[LinkedIn](https://www.linkedin.com/in/dominic-oliviano-aa98bb3a1)
