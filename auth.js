const API_BASE = 'https://nook-platform-s9st.onrender.com';
document.querySelectorAll('form[data-auth]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const message = form.querySelector('[data-auth-message]');
    const payload = Object.fromEntries(new FormData(form).entries());
    button.disabled = true; button.textContent = 'Please wait…'; if (message) message.textContent = '';
    try {
      const response = await fetch(`${API_BASE}${form.dataset.auth}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Something went wrong.');
      if (message) message.textContent = form.dataset.auth.includes('register') ? 'Account created. Check your email to confirm your account.' : 'Logged in successfully.';
      if (form.dataset.auth.includes('login')) setTimeout(() => { window.location.href = 'index.html'; }, 600);
    } catch (error) { if (message) message.textContent = error.message; }
    finally { button.disabled = false; button.textContent = form.dataset.auth.includes('register') ? 'Create account' : 'Log in'; }
  });
});
