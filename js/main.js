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


/* Order builder */
const orderLines = Array.from(document.querySelectorAll('.order-line'));
const orderTotal = document.querySelector('#order-total');
const orderSubmit = document.querySelector('#order-submit');
const orderFeedback = document.querySelector('#order-feedback');
const orderClear = document.querySelector('#order-clear');
const orderLocation = document.querySelector('#order-location');
const cartOpen = document.querySelector('#cart-open');
const cartClose = document.querySelector('#cart-close');
const cartCount = document.querySelector('#cart-count');
const orderDrawer = document.querySelector('#order-drawer');
const orderOverlay = document.querySelector('#order-overlay');
const MAX_QTY = 20;
const quantities = {};

orderLines.forEach((line) => { quantities[line.dataset.item] = 0; });

function formatRand(amount) {
  return `R${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function openCart() {
  orderOverlay.hidden = false;
  orderDrawer.inert = false;
  orderDrawer.classList.add('is-open');
  document.documentElement.classList.add('drawer-open');
  cartClose.focus();
}

function closeCart(returnFocus = true) {
  orderDrawer.classList.remove('is-open');
  orderDrawer.inert = true;
  orderOverlay.hidden = true;
  document.documentElement.classList.remove('drawer-open');
  if (returnFocus && !cartOpen.hidden) cartOpen.focus();
}

function renderOrder() {
  let total = 0;
  let count = 0;

  orderLines.forEach((line) => {
    const key = line.dataset.item;
    const qty = quantities[key];
    total += qty * Number(line.dataset.price);
    count += qty;

    line.querySelector('output').textContent = qty;
    const [minus, plus] = line.querySelectorAll('.stepper button');
    minus.disabled = qty === 0;
    plus.disabled = qty >= MAX_QTY;

    const badge = document.querySelector(`[data-add="${key}"]`)
      ?.closest('.product-card')
      ?.querySelector('.product-count');
    if (badge) {
      badge.hidden = qty === 0;
      badge.textContent = `${qty} in order`;
    }
  });

  orderTotal.textContent = formatRand(total);
  orderSubmit.disabled = count === 0;
  orderClear.hidden = count === 0;
  cartCount.textContent = count;
  cartOpen.hidden = count === 0;
  orderFeedback.textContent = count === 0
    ? 'Add at least one item to send your order.'
    : 'Estimated total only. We’ll confirm availability, delivery and final pricing on WhatsApp.';
}

function changeQty(key, delta) {
  if (!(key in quantities)) return;
  quantities[key] = Math.min(MAX_QTY, Math.max(0, quantities[key] + delta));
  renderOrder();
}

orderLines.forEach((line) => {
  line.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => changeQty(line.dataset.item, Number(button.dataset.step)));
  });
});

document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => {
    changeQty(button.dataset.add, 1);
    const label = button.firstChild;
    const original = label.textContent;
    label.textContent = 'Added ';
    setTimeout(() => { label.textContent = original; }, 1200);
  });
});

cartOpen?.addEventListener('click', openCart);
cartClose?.addEventListener('click', () => closeCart());
orderOverlay?.addEventListener('click', () => closeCart());

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && orderDrawer.classList.contains('is-open')) closeCart();
});

orderClear?.addEventListener('click', () => {
  Object.keys(quantities).forEach((key) => { quantities[key] = 0; });
  orderLocation.value = '';
  orderLocation.classList.remove('is-invalid');
  renderOrder();
  closeCart(false);
});

orderSubmit?.addEventListener('click', () => {
  const lines = orderLines
    .filter((line) => quantities[line.dataset.item] > 0)
    .map((line) => {
      const qty = quantities[line.dataset.item];
      const price = Number(line.dataset.price);
      return `- ${qty} x ${line.dataset.name} (${formatRand(qty * price)})`;
    });
  if (!lines.length) return;

  const location = orderLocation.value.trim();
  if (!location) {
    orderLocation.classList.add('is-invalid');
    orderFeedback.textContent = 'Please enter your delivery location before sending your order.';
    orderLocation.focus();
    return;
  }
  orderLocation.classList.remove('is-invalid');

  const total = orderLines.reduce((sum, line) => sum + quantities[line.dataset.item] * Number(line.dataset.price), 0);
  const message = [
    'Hi Burn Chemical, I would like to order:',
    '',
    ...lines,
    '',
    `Estimated total: ${formatRand(total)}`,
    '',
    `Delivery location: ${location}`,
    '',
    'Please confirm availability, delivery and the final price.'
  ].join('\n');

  window.open(`https://wa.me/27673666047?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  orderFeedback.textContent = 'WhatsApp is opening with your order. Send the message to complete your request.';
});

orderLocation?.addEventListener('input', () => {
  if (orderLocation.value.trim()) orderLocation.classList.remove('is-invalid');
});

renderOrder();