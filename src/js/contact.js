const form = document.querySelector('#project-form');
const send = form.querySelector('[type="submit"]');
const availability = document.querySelector('#form-availability');
const feedback = document.querySelector('#form-feedback');
const category = form.elements.namedItem('travaux');
const options = [...category.options];
const requested = new URLSearchParams(location.search).get('travaux');
if (options.some((option) => option.value === requested)) category.value = requested;

let endpoint;
try {
  const configured = import.meta.env.VITE_FORM_ENDPOINT?.trim();
  if (configured) endpoint = new URL(configured, location.origin);
  if (endpoint && endpoint.protocol !== 'https:' && endpoint.origin !== location.origin) endpoint = undefined;
} catch {
  endpoint = undefined;
}
const fields = Array.from(form.querySelectorAll('input, select, textarea'));
const defaultLabel = send.textContent;
send.disabled = false;
availability.hidden = Boolean(endpoint);

function validate(field) {
  if (field.required && !['checkbox', 'select-one'].includes(field.type)) {
    field.setCustomValidity(field.value.trim() ? '' : 'Renseignez ce champ.');
  }
  const error = document.querySelector('#' + field.id + '-erreur');
  const valid = field.validity.valid;
  field.classList.toggle('is-invalid', !valid);
  if (valid) field.removeAttribute('aria-invalid');
  else field.setAttribute('aria-invalid', 'true');
  if (error) {
    error.hidden = valid;
    error.textContent = valid ? '' : field.dataset.error;
  }
  return valid;
}

form.addEventListener('input', (event) => {
  if (event.target.hasAttribute('aria-invalid')) validate(event.target);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (send.disabled) return;
  feedback.textContent = '';
  const invalid = fields.filter((field) => !validate(field));
  if (invalid.length) {
    feedback.textContent = 'Vérifiez les champs signalés avant de poursuivre.';
    invalid[0].focus();
    return;
  }
  if (!endpoint) {
    feedback.textContent = 'L’envoi est indisponible pour le moment. Votre demande n’a pas été transmise.';
    return;
  }
  send.disabled = true;
  form.setAttribute('aria-busy', 'true');
  send.textContent = 'Envoi en cours…';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Échec de l’envoi');
    const result = await response.json();
    if (result?.ok !== true) throw new Error('Réception non confirmée');
    form.reset();
    feedback.textContent = 'Votre demande a bien été reçue. Nous allons l’étudier.';
  } catch {
    feedback.textContent = 'Nous n’avons pas pu confirmer la réception. Vos informations sont encore dans le formulaire.';
  } finally {
    form.removeAttribute('aria-busy');
    send.textContent = defaultLabel;
    send.disabled = false;
  }
});
