const API_BASE = 'https://ondifrdcaikjmmfraiox.supabase.co/functions/v1/auth';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_ENyblYCoSPn4K8qtL8Pr3g_kZcc022K';
document.querySelectorAll('form[data-auth]').forEach((form) => {
  if (form.dataset.auth.includes('register') && !form.querySelector('[name="username"]')) { const field=document.createElement('div'); field.className='field'; field.innerHTML='<label for="register-username">Username</label><input id="register-username" name="username" type="text" placeholder="your username" autocomplete="username" minlength="3" maxlength="30" pattern="[A-Za-z0-9_]+" required>'; form.querySelector('[name="email"]')?.closest('.field')?.before(field); }
  if (form.dataset.auth.includes('login')) { const input=form.querySelector('[name="email"]'); const label=form.querySelector('label[for="email"]'); if(input){input.name='username'; input.type='text'; input.id='username'; input.placeholder='your username'; input.autocomplete='username';} if(label){label.htmlFor='username'; label.textContent='Username';} }
});
document.querySelectorAll('input[type="password"]').forEach((input) => {
  const wrap = input.parentElement; if (!wrap || wrap.querySelector('[data-password-toggle]')) return;
  wrap.classList.add('password-field');
  const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'password-toggle'; toggle.dataset.passwordToggle = 'true'; toggle.setAttribute('aria-label', 'Show password'); toggle.textContent = 'Show';
  toggle.addEventListener('click', () => { const visible = input.type === 'text'; input.type = visible ? 'password' : 'text'; toggle.textContent = visible ? 'Show' : 'Hide'; toggle.setAttribute('aria-label', visible ? 'Show password' : 'Hide password'); });
  wrap.appendChild(toggle);
});
document.querySelectorAll('form[data-auth]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const message = form.querySelector('[data-auth-message]');
    const payload = Object.fromEntries(new FormData(form).entries());
    button.disabled = true; button.textContent = 'Please wait…'; if (message) message.textContent = '';
    try {
      const response = await fetch(API_BASE, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` }, body: JSON.stringify({ ...payload, route: form.dataset.auth.includes('register') ? 'register' : 'login' }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Something went wrong.');
      if (message) message.textContent = form.dataset.auth.includes('register') ? 'Account created. You can log in now.' : 'Logged in successfully.';
      if (form.dataset.auth.includes('login')) setTimeout(() => { window.location.href = result.role === 'admin' ? '/admin' : '/owner'; }, 600);
    } catch (error) { if (message) message.textContent = error.message; }
    finally { button.disabled = false; button.textContent = form.dataset.auth.includes('register') ? 'Create account' : 'Log in'; }
  });
});
