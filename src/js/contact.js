import { localise } from './language.js';

const form = document.querySelector('#project-form');

if (form) {
  const send = form.querySelector('[type="submit"]');
  const availability = document.querySelector('#form-availability');
  const feedback = document.querySelector('#form-feedback');
  const service = form.elements.namedItem('service');
  const email = form.elements.namedItem('email');
  const telephone = form.elements.namedItem('telephone');
  const contactError = document.querySelector('#contact-erreur');

  const requestedService = new URLSearchParams(location.search).get('service');
  if ([...service.options].some((option) => option.value === requestedService)) {
    service.value = requestedService;
  }

  const requestedFrequency = new URLSearchParams(location.search).get('frequence');
  const description = form.elements.namedItem('description');
  if (requestedFrequency && description) {
    description.value = requestedFrequency === 'regulier'
      ? localise('Je souhaite un entretien régulier.', 'I would like regular cleaning.', 'Ich wünsche eine regelmässige Reinigung.')
      : localise('Je souhaite un nettoyage ponctuel.', 'I would like a one-off clean.', 'Ich wünsche eine einmalige Reinigung.');
  }

  let endpoint;
  try {
    const configured = import.meta.env.VITE_FORM_ENDPOINT?.trim();
    if (configured) endpoint = new URL(configured, location.origin);
    if (endpoint && endpoint.protocol !== 'https:' && endpoint.origin !== location.origin) endpoint = undefined;
  } catch {
    endpoint = undefined;
  }

  const fields = [...form.querySelectorAll('input, select, textarea')];
  const defaultLabel = send.textContent;
  availability.hidden = Boolean(endpoint);
  send.disabled = !endpoint;

  function validate(field) {
    const error = document.querySelector('#' + field.id + '-erreur');
    const valid = field.validity.valid && (!field.required || (field.type === 'checkbox' ? field.checked : field.value.trim()));
    field.classList.toggle('is-invalid', !valid);
    if (valid) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', 'true');
    if (error) {
      error.hidden = valid;
      error.textContent = valid ? '' : field.dataset.error || localise('Vérifiez cette information.', 'Please check this information.', 'Bitte überprüfen Sie diese Angabe.');
    }
    return Boolean(valid);
  }

  function validateContact() {
    const hasContact = Boolean(email.value.trim() || telephone.value.trim());
    const contactIsValid = (!email.value.trim() || email.validity.valid) &&
      (!telephone.value.trim() || telephone.validity.valid);
    const valid = hasContact && contactIsValid;
    contactError.hidden = valid;
    const emailInvalid = !valid && (!hasContact || Boolean(email.value.trim() && !email.validity.valid));
    const telephoneInvalid = !valid && (!hasContact || Boolean(telephone.value.trim() && !telephone.validity.valid));
    email.classList.toggle('is-invalid', emailInvalid);
    telephone.classList.toggle('is-invalid', telephoneInvalid);
    if (emailInvalid) email.setAttribute('aria-invalid', 'true');
    else email.removeAttribute('aria-invalid');
    if (telephoneInvalid) telephone.setAttribute('aria-invalid', 'true');
    else telephone.removeAttribute('aria-invalid');
    return valid;
  }

  form.addEventListener('input', (event) => {
    if (event.target.hasAttribute('aria-invalid')) {
      if (event.target === email || event.target === telephone) validateContact();
      else validate(event.target);
    }
  });
  form.addEventListener('change', (event) => {
    if (event.target === service && event.target.hasAttribute('aria-invalid')) validate(service);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.disabled || !endpoint) return;
    feedback.textContent = '';

    const invalid = fields.filter((field) => field !== email && field !== telephone && !validate(field));
    const contactValid = validateContact();
    if (invalid.length || !contactValid) {
      feedback.textContent = localise('Vérifiez les champs indiqués avant d’envoyer votre demande.', 'Check the highlighted fields before sending your request.', 'Bitte überprüfen Sie die markierten Felder, bevor Sie Ihre Anfrage senden.');
      (invalid[0] || email).focus();
      return;
    }

    send.disabled = true;
    form.setAttribute('aria-busy', 'true');
    send.textContent = localise('Envoi de la demande…', 'Sending your request…', 'Anfrage wird gesendet…');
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

      const receivedService = service.value;
      form.reset();
      feedback.textContent = localise('PN Services a reçu votre demande de devis et vous répondra aux coordonnées indiquées.', 'PN Services has received your quote request and will reply using the contact details you provided.', 'PN Services hat Ihre Offertanfrage erhalten und antwortet Ihnen über die angegebenen Kontaktdaten.');
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'quote_request_received', service: receivedService });
      window.dispatchEvent(new CustomEvent('quote_request_received', { detail: { service: receivedService } }));
    } catch {
      feedback.textContent = localise('La demande n’a pas pu être confirmée. Vos informations sont conservées ; réessayez dans un instant.', 'We could not confirm receipt. Your entries are still in the form. Please try again shortly.', 'Der Eingang Ihrer Anfrage konnte nicht bestätigt werden. Ihre Angaben bleiben im Formular. Bitte versuchen Sie es gleich nochmals.');
    } finally {
      form.removeAttribute('aria-busy');
      send.textContent = defaultLabel;
      send.disabled = false;
    }
  });
}
