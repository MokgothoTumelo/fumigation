const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  nav?.classList.toggle('is-open', !isOpen);
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open menu');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

const quoteForm = document.querySelector('#quotation-form');
const photoInput = document.querySelector('#quote-photos');
const photoSelection = document.querySelector('#photo-selection');
const photoPreview = document.querySelector('#photo-preview');
const clearPhotosButton = document.querySelector('#clear-photos');
const formFeedback = document.querySelector('#form-feedback');
let previewUrls = [];

function renderPhotoPreview() {
  previewUrls.forEach((url) => URL.revokeObjectURL(url));
  previewUrls = [];
  photoPreview.replaceChildren();

  const files = Array.from(photoInput.files ?? []);
  photoSelection.hidden = files.length === 0;

  files.forEach((file) => {
    const previewUrl = URL.createObjectURL(file);
    previewUrls.push(previewUrl);

    const figure = document.createElement('figure');
    figure.className = 'photo-thumb';

    const image = document.createElement('img');
    image.src = previewUrl;
    image.alt = `Selected photo: ${file.name}`;

    const caption = document.createElement('figcaption');
    caption.textContent = file.name;

    figure.append(image, caption);
    photoPreview.append(figure);
  });
}

photoInput?.addEventListener('change', renderPhotoPreview);

clearPhotosButton?.addEventListener('click', () => {
  photoInput.value = '';
  renderPhotoPreview();
});

quoteForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;

  const data = new FormData(quoteForm);
  const files = Array.from(photoInput.files ?? []);
  const message = [
    'Hi Burn Chemical, I would like to request a treatment quotation.',
    '',
    `Name: ${data.get('name')}`,
    `WhatsApp number: ${data.get('phone')}`,
    `Email: ${data.get('email')}`,
    `Area / suburb: ${data.get('location')}`,
    `Pest: ${data.get('pest')}`,
    `Details: ${data.get('details')}`,
    '',
    files.length
      ? 'I have selected a photo to help identify the pest. Please review it with my request.'
      : '',
    'Please review my request and send the quotation to me by WhatsApp and email.'
  ].filter(Boolean).join('\n');

  if (files.length && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
    let canShareFiles = false;
    try {
      canShareFiles = navigator.canShare({ files });
    } catch {
      canShareFiles = false;
    }

    if (canShareFiles) {
      formFeedback.textContent = 'Choose WhatsApp in the share menu, then select Burn Chemical to send your request and photo.';
      try {
        await navigator.share({
          title: 'Burn Chemical treatment enquiry',
          text: message,
          files
        });
        return;
      } catch (error) {
        if (error.name === 'AbortError') {
          formFeedback.textContent = 'Sharing was cancelled. You can try again or open WhatsApp and attach the photo in the chat.';
          return;
        }
      }
    }
  }

  const whatsappMessage = files.length
    ? `${message}\n\nI will attach the selected photo in this WhatsApp chat.`
    : message;
  const whatsappUrl = `https://wa.me/27673666047?text=${encodeURIComponent(whatsappMessage)}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

  formFeedback.textContent = files.length
    ? 'WhatsApp is opening with your request. In the chat, attach the selected photo before sending.'
    : 'WhatsApp is opening with your request. Send it to Burn Chemical so they can prepare your quote for WhatsApp and email.';
});

