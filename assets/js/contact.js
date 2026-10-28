const WEB3FORMS_ACCESS_KEY = 'YOUR_WEB3FORMS_KEY';

(() => {
  'use strict';
  const form = document.getElementById('contact-form');
  if (!form) return;
  const EMAIL = 'harrison@progress-dev.com';
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const fields = {
    name: { el: form.elements.name, msg: v => v ? '' : 'Please enter your name.' },
    email: { el: form.elements.email, msg: v => !v ? 'Please enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address, like jane@agency.co.uk.' },
    message: { el: form.elements.message, msg: v => v.length >= 10 ? '' : v ? 'Please add a little more detail (at least 10 characters).' : 'Please tell me about your project.' }
  };
  let submitted = false;

  form.noValidate = true;
  form.elements.access_key.value = WEB3FORMS_ACCESS_KEY;

  function check(f) {
    const err = document.getElementById(f.el.getAttribute('aria-describedby'));
    const msg = f.msg(f.el.value.trim());
    err.textContent = msg;
    f.el.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }

  Object.values(fields).forEach(f => {
    f.el.addEventListener('blur', () => { if (submitted || f.el.value) check(f); });
    f.el.addEventListener('input', () => { if (f.el.getAttribute('aria-invalid') === 'true') check(f); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    submitted = true;
    const bad = Object.values(fields).filter(f => !check(f));
    if (bad.length) { bad[0].el.focus(); return; }
    if (form.elements.botcheck.checked) return; // honeypot ticked: silently drop

    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending...';
    status.className = 'form-status';
    status.textContent = '';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || res.status);
      form.reset();
      submitted = false;
      status.className = 'form-status ok';
      status.textContent = "Thanks, your message is in. I'll reply within one working day.";
    } catch {
      status.className = 'form-status bad';
      status.innerHTML = `Sorry, that didn't send. Please email me directly at <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
})();
