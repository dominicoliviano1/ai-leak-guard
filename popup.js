const $ = (id) => document.getElementById(id);
let custom = [];

function render() {
  const list = $('list');
  list.replaceChildren();
  $('empty').hidden = custom.length > 0;
  custom.forEach((c, i) => {
    const li = document.createElement('li');
    const info = document.createElement('div');
    info.append(c.name);
    const code = info.appendChild(document.createElement('code'));
    code.textContent = c.regex ? `/${c.pattern}/i` : c.pattern;
    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', `Delete ${c.name}`);
    del.onclick = () => save(custom.filter((_, j) => j !== i));
    li.append(info, del);
    list.append(li);
  });
}

function save(next) {
  chrome.storage.sync.set({ custom: next }, () => {
    if (chrome.runtime.lastError) { $('error').textContent = chrome.runtime.lastError.message; return; }
    custom = next;
    render();
  });
}

$('add').addEventListener('submit', (e) => {
  e.preventDefault();
  const entry = { name: $('name').value.trim(), pattern: $('pattern').value, regex: $('regex').checked };
  try {
    if (!entry.name) throw new Error('Name is empty');
    LeakGuard.compile(entry);
  } catch (err) {
    $('error').textContent = err.message;
    return;
  }
  $('error').textContent = '';
  save([...custom, entry]);
  $('add').reset();
  $('name').focus();
});

chrome.storage.sync.get({ custom: [] }, (s) => { custom = s.custom; render(); });
