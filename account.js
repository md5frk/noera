(() => {
  const settings = document.currentScript.dataset;
  if (settings.emailReady !== 'true' || !settings.origin || !settings.key) return;
  const origin = new URL(settings.origin);
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(origin.origin) ||
      !settings.key.startsWith('sb_publishable_')) return;

  const entry = document.querySelector('#account-entry');
  const dialog = document.querySelector('#account-dialog');
  const form = dialog.querySelector('form');
  const email = form.elements.email;
  const code = form.elements.code;
  const submit = form.querySelector('[type=submit]');
  const status = dialog.querySelector('[role=status]');
  const codeRow = code.closest('label');
  const signout = dialog.querySelector('[data-signout]');
  const reset = dialog.querySelector('[data-reset]');
  let stage = 'email';
  let session = null;
  let expiration;
  let busy = false;

  function display(next, message = '') {
    stage = next;
    const signedIn = next === 'account';
    form.hidden = signedIn;
    signout.hidden = !signedIn;
    reset.hidden = next !== 'code';
    codeRow.hidden = code.disabled = next !== 'code';
    email.readOnly = next === 'code';
    submit.textContent = next === 'email' ? 'Надіслати код' : 'Підтвердити код';
    status.textContent = message;
    entry.textContent = signedIn ? 'Мій акаунт' : 'Увійти';
  }
  async function request(endpoint, body, token) {
    const headers = {'Content-Type': 'application/json', apikey: settings.key};
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(origin.origin + '/auth/v1/' + endpoint, {
      method: 'POST', headers, body: JSON.stringify(body), credentials: 'omit',
      redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error(String(response.status));
    return response;
  }
  function clearSession(message) {
    clearTimeout(expiration);
    session = null;
    form.reset();
    display('email', message);
  }
  entry.hidden = false;
  display('email');
  entry.onclick = () => dialog.showModal();
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  reset.onclick = () => {
    if (busy) return;
    code.value = '';
    display('email');
    email.focus();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    busy = submit.disabled = reset.disabled = true;
    const address = email.value.trim();
    email.readOnly = true;
    try {
      if (stage === 'email') {
        await request('otp', {email: address, create_user: true});
        display('code', 'Перевір пошту та введи одноразовий код.');
        code.focus();
      } else {
        const response = await request('verify', {email: address, token: code.value.trim(), type: 'email'});
        const data = await response.json();
        if (!data.access_token || !data.user?.id || !(data.expires_in > 0)) throw new Error('invalid');
        session = data.access_token;
        code.value = '';
        display('account', 'Вхід підтверджено для ' + address + '. Сеанс діє в цій вкладці до оновлення сторінки.');
        expiration = setTimeout(() => clearSession('Сеанс завершено. Увійди ще раз.'), data.expires_in * 1000);
      }
    } catch (error) {
      status.textContent = error.message === '429' ? 'Забагато спроб. Спробуй пізніше.' :
        stage === 'code' ? 'Не вдалося підтвердити код. Перевір код або запроси новий.' :
        'Не вдалося надіслати код. Спробуй пізніше.';
    } finally {
      email.readOnly = stage !== 'email';
      busy = submit.disabled = reset.disabled = false;
    }
  };
  signout.onclick = async () => {
    if (busy || !session) return;
    busy = signout.disabled = true;
    try {
      await request('logout?scope=local', {}, session);
      clearSession('Вихід виконано.');
    } catch {
      clearSession('Сеанс у цій вкладці закрито. Сервер не підтвердив вихід.');
    } finally {
      busy = signout.disabled = false;
    }
  };
})();
