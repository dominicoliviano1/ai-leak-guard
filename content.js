(() => {
  const { scan: scanBuiltIn } = globalThis.LeakGuard;
  let allowedText = null; // text the user chose to "send anyway"

  let custom = [];
  chrome.storage.sync.get({ custom: [] }, (s) => { custom = s.custom; });
  chrome.storage.onChanged.addListener((ch) => { if (ch.custom) custom = ch.custom.newValue || []; });
  const scan = (text) => scanBuiltIn(text, custom);

  const editableOf = (el) =>
    el?.closest?.('textarea, input[type="text"], input:not([type]), [contenteditable]:not([contenteditable="false"])');

  // execCommand is deprecated but is still the one way to insert text that every chat editor
  // (textarea, ProseMirror, Lexical, Quill) treats as real user input.
  const insert = (text) => document.execCommand('insertText', false, text);

  // The dialog takes focus, so remember the caret and put it back before inserting.
  function saveCaret(el) {
    if (el && 'selectionStart' in el) {
      const s = el.selectionStart, e = el.selectionEnd;
      return () => { el.focus(); el.setSelectionRange(s, e); };
    }
    const sel = getSelection();
    const range = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    return () => { el?.focus(); if (range) { sel.removeAllRanges(); sel.addRange(range); } };
  }

  function selectAll(el) {
    if ('select' in el) el.select();
    else getSelection().selectAllChildren(el);
  }

  // Shows the warning. Resolves to 'redact' | 'allow' | 'cancel'.
  function ask(findings, action) {
    return new Promise((resolve) => {
      const host = document.createElement('div');
      const root = host.attachShadow({ mode: 'closed' });
      root.innerHTML = `
        <style>
          .bg{color-scheme:light;position:fixed;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center;z-index:2147483647;font:14px/1.4 system-ui,sans-serif}
          .box{background:#fff;color:#111;border-radius:10px;padding:20px 22px;max-width:420px;box-shadow:0 10px 40px rgba(0,0,0,.3)}
          h2{margin:0 0 8px;font-size:17px;color:#b42318}
          ul{margin:8px 0 16px;padding-left:20px}
          .row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
          button{font:inherit;padding:7px 12px;border-radius:6px;border:1px solid #ccc;background:#f5f5f5;color:#111;cursor:pointer}
          button.primary{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
          button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
        </style>
        <div class="bg">
          <div class="box" role="alertdialog" aria-modal="true" aria-labelledby="t" aria-describedby="d">
            <h2 id="t">Sensitive data detected</h2>
            <div id="d">You're about to ${action} this into an AI chatbot:<ul></ul></div>
            <div class="row">
              <button data-v="cancel">Cancel</button>
              <button data-v="allow">${action === 'paste' ? 'Paste' : 'Send'} anyway</button>
              <button data-v="redact" class="primary">${action === 'paste' ? 'Paste' : 'Replace with'} redacted</button>
            </div>
          </div>
        </div>`;
      // Names can be user-defined, so set as text, never HTML.
      const ul = root.querySelector('ul');
      for (const f of findings) ul.appendChild(document.createElement('li')).textContent = f.type + (f.count > 1 ? ` ×${f.count}` : '');
      const done = (v) => { host.remove(); resolve(v); };
      root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => done(b.dataset.v)));
      root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); done('cancel'); } });
      document.documentElement.appendChild(host);
      root.querySelector('.primary').focus();
    });
  }

  window.addEventListener('paste', async (e) => {
    const text = e.clipboardData?.getData('text/plain');
    const el = editableOf(e.target);
    if (!text || !el) return;
    const { findings, redacted } = scan(text);
    if (!findings.length) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const restore = saveCaret(el);
    const choice = await ask(findings, 'paste');
    restore();
    if (choice === 'redact') insert(redacted);
    else if (choice === 'allow') insert(text);
  }, true);

  // Catches secrets typed by hand or pasted before the extension loaded.
  // shortcut: only Enter is checked, not clicks on the send button; add a click hook per site if users ask.
  window.addEventListener('keydown', async (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    const el = editableOf(e.target);
    if (!el) return;
    const text = 'value' in el ? el.value : el.innerText;
    if (text === allowedText) return;
    const { findings, redacted } = scan(text);
    if (!findings.length) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const restore = saveCaret(el);
    const choice = await ask(findings, 'send');
    restore();
    if (choice === 'redact') { selectAll(el); insert(redacted); }
    else if (choice === 'allow') allowedText = text; // the next Enter goes through
  }, true);
})();
