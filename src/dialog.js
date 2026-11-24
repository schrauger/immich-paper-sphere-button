// A small modal dialog in Immich's dark style. Plain script: build.mjs inlines it.

/** A small modal. Each action closes it, then runs (still inside the click, so it may open a tab). */
function showDialog({ title, lines, actions }) {
  const backdrop = document.createElement('div');
  backdrop.style.cssText = [
    'position:fixed', 'inset:0', 'z-index:2147483647', 'display:flex', 'align-items:center',
    'justify-content:center', 'padding:16px', 'background:rgba(0,0,0,.6)',
  ].join(';');
  const box = document.createElement('div');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.style.cssText = [
    'max-width:440px', 'padding:20px', 'border-radius:12px', 'background:#1f1f24', 'color:#eee',
    'font:14px/1.45 system-ui,sans-serif', 'box-shadow:0 8px 32px rgba(0,0,0,.5)',
  ].join(';');
  const heading = document.createElement('h2');
  heading.textContent = title;
  heading.style.cssText = 'margin:0 0 12px;font-size:17px;font-weight:600';
  box.append(heading);
  for (const line of lines) {
    const p = document.createElement('p');
    p.textContent = line;
    p.style.cssText = 'margin:0 0 8px';
    box.append(p);
  }
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:16px';
  const close = () => {
    backdrop.remove();
    document.removeEventListener('keydown', onKey, true);
  };
  // Capture Escape before Immich's viewer sees it and closes the asset.
  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    e.preventDefault();
    close();
  };
  for (const action of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.style.cssText = [
      'padding:8px 14px', 'border-radius:999px', 'cursor:pointer', 'font:600 14px/1.2 system-ui,sans-serif',
      action.primary ? 'border:0;background:#4250af;color:#fff' : 'border:1px solid #666;background:none;color:#eee',
    ].join(';');
    b.addEventListener('click', () => { close(); action.run?.(); });
    row.append(b);
  }
  box.append(row);
  backdrop.append(box);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', onKey, true);
  (document.body || document.documentElement).append(backdrop);
  row.querySelector('button')?.focus();
}
