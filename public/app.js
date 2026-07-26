// Shared helpers: authenticated fetch + login overlay (token gate).
async function api(pathname, options = {}) {
  const res = await fetch(pathname, {
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    ...options,
  });
  if (res.status === 401) {
    await showLogin();
    return api(pathname, options); // retry once logged in
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `${res.status} ${res.statusText}`);
  return data;
}

function showLogin() {
  return new Promise((resolve) => {
    if (document.querySelector('.login-overlay')) {
      // already showing; wait for the existing flow to finish
      const t = setInterval(() => {
        if (!document.querySelector('.login-overlay')) { clearInterval(t); resolve(); }
      }, 300);
      return;
    }
    const overlay = document.createElement('div');
    overlay.className = 'login-overlay';
    const box = document.createElement('div');
    box.className = 'login-box';
    const h = document.createElement('h2');
    h.textContent = 'Admin token required';
    const p = document.createElement('p');
    p.className = 'muted small';
    p.textContent = 'Enter the ADMIN_TOKEN from your Render dashboard (Environment tab).';
    const input = document.createElement('input');
    input.type = 'password';
    input.placeholder = 'ADMIN_TOKEN';
    const err = document.createElement('div');
    err.className = 'flash err';
    err.style.display = 'none';
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.style.marginTop = '1rem';
    btn.textContent = 'Sign in';
    async function submit() {
      err.style.display = 'none';
      try {
        await fetch('/api/login', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ token: input.value }),
        }).then(async (r) => {
          if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'login failed');
        });
        overlay.remove();
        resolve();
      } catch (e) {
        err.textContent = e.message;
        err.style.display = 'block';
      }
    }
    btn.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    box.append(h, p, input, err, btn);
    overlay.append(box);
    document.body.append(overlay);
    input.focus();
  });
}

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  location.href = '/';
}

function flash(el, kind, msg) {
  el.className = `flash ${kind}`;
  el.textContent = msg;
  el.style.display = msg ? 'block' : 'none';
}
