'use strict';
const form = document.getElementById('booking-form');
const hours = document.getElementById('hours');
const cards = Array.from(document.querySelectorAll('.choice'));
const selection = document.getElementById('selection');
const submitButton = document.getElementById('submit-button');
const sending = document.getElementById('sending');
const failure = document.getElementById('send-error');
const success = document.getElementById('success-message');
function reflectChoice() {
  cards.forEach(card => {
    const selected = card.dataset.tier === hours.value;
    const name = card.dataset.tier.split(' (')[0];
    card.textContent = selected ? name + ' selected' : 'Choose ' + name;
    card.closest('article').classList.toggle('selected', selected);
  });
  selection.textContent = hours.value ? 'Selected package: ' + hours.value : '';
}
cards.forEach(card => {
  card.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (!success.hidden) {
      success.focus();
      return;
    }
    if (submitButton.disabled) return;
    hours.value = card.dataset.tier;
    reflectChoice();
    clearError(hours);
    document.getElementById('request-title').focus();
    document.getElementById('request').scrollIntoView({block:'start'});
  });
});
hours.addEventListener('change', reflectChoice);
window.addEventListener('pageshow', reflectChoice);
reflectChoice();

const messages = {
  'hours':'Choose the package you want to request.',
  'event-date':'Enter your event date.',
  'name':'Enter your full name.',
  'city':'Enter the city where the event will take place.',
  'email':'Enter an email address such as name@example.com.',
  'phone':'Enter a phone number where we can reach you.',
  'policies':'You must agree to the booking and cancellation policies to submit the form.',
  'consent':'You must agree to the terms and acknowledge the privacy policy to submit the form.'
};
const required = Array.from(form.querySelectorAll('[required]'));
function clearError(field) {
  const error = document.getElementById(field.id + '-error');
  if (error) error.remove();
  field.removeAttribute('aria-invalid');
  field.removeAttribute('aria-describedby');
}
function valid(field) {
  return field.validity.valid && (field.type === 'checkbox' || !!field.value.trim());
}
function validate() {
  let first;
  for (const field of required) {
    clearError(field);
    if (valid(field)) continue;
    const error = document.createElement('p');
    error.className = 'field-error';
    error.id = field.id + '-error';
    error.textContent = messages[field.id] || 'Complete this field.';
    field.closest('div').appendChild(error);
    field.setAttribute('aria-invalid','true');
    field.setAttribute('aria-describedby', error.id);
    if (!first) first = field;
  }
  if (first) first.focus();
  return !first;
}
required.forEach(field => {
  for (const event of ['input','change']) field.addEventListener(event, () => {
    if (valid(field)) clearError(field);
  });
});

// Keep native validation for the ordinary HTML POST when JavaScript is disabled.
if (window.FormData && window.fetch && window.AbortController) {
  form.noValidate = true;
  let pending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    failure.hidden = true;
    if (!validate()) return;
    pending = true;
    const payload = new FormData(form);
    // One source of truth for both field names used by the existing receiver.
    payload.set('selected_tier', hours.value);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    submitButton.disabled = true;
    sending.textContent = 'Sending your request…';
    try {
      const response = await fetch(form.action, {
        method:'POST', body:payload, headers:{Accept:'application/json'},signal:controller.signal
      });
      if (!response.ok) throw new Error('Request not confirmed');
      document.getElementById('request-content').hidden = true;
      success.hidden = false;
      success.focus();
    } catch {
      failure.hidden = false;
      failure.focus();
    } finally {
      clearTimeout(timeout);
      pending = false;
      submitButton.disabled = false;
      sending.textContent = '';
    }
  });
}
