const bookingForm = document.getElementById('bookingForm');
const packageSelect = document.getElementById('packageSelect');
const guestCountInput = document.getElementById('guestCount');
const choosePackageButtons = document.querySelectorAll('.choose-package');
const packageCards = document.querySelectorAll('.package-card');
const selectedPackageText = document.getElementById('selectedPackageText');
const estimatedPriceText = document.getElementById('estimatedPriceText');
const floatingNotice = document.getElementById('floatingNotice');

const paymentModal = document.getElementById('paymentModal');
const bookingSummary = document.getElementById('bookingSummary');
const successSummary = document.getElementById('successSummary');
const simulatePayBtn = document.getElementById('simulatePayBtn');
const waConfirmBtn = document.getElementById('waConfirmBtn');

const paymentStepSummary = document.getElementById('paymentStepSummary');
const paymentStepLoading = document.getElementById('paymentStepLoading');
const paymentStepSuccess = document.getElementById('paymentStepSuccess');

const closeModalTargets = document.querySelectorAll('[data-close-modal]');
const adminWhatsAppNumber = '628582430625';
const themeButtons = document.querySelectorAll('.theme-btn');
const themePreviewName = document.getElementById('themePreviewName');
const themePreviewDesc = document.getElementById('themePreviewDesc');

const estimatorPackage = document.getElementById('estimatorPackage');
const estimatorGuests = document.getElementById('estimatorGuests');
const estimatorGuestsValue = document.getElementById('estimatorGuestsValue');
const estimatorAddonInputs = document.querySelectorAll('.estimator-addon');
const estimatorSummaryPackage = document.getElementById('estimatorSummaryPackage');
const estimatorSummaryGuests = document.getElementById('estimatorSummaryGuests');
const estimatorSummaryAddons = document.getElementById('estimatorSummaryAddons');
const estimatorTotal = document.getElementById('estimatorTotal');
const estimatorDP = document.getElementById('estimatorDP');
const applyEstimatorBtn = document.getElementById('applyEstimatorBtn');

let latestBookingData = null;
let generatedInvoice = null;
let noticeTimeout = null;

const packagePrices = {
  'Silver Package': 25000000,
  'Gold Package': 45000000,
  'Platinum Package': 75000000,
  'Custom Package': 0
};

const estimatorBasePrices = {
  'Silver Package': 25000000,
  'Gold Package': 45000000,
  'Platinum Package': 75000000,
  'Custom Package': 55000000
};

const estimatorIncludedGuests = {
  'Silver Package': 50,
  'Gold Package': 100,
  'Platinum Package': 200,
  'Custom Package': 150
};

const themeConfig = {
  luxury: {
    name: 'Modern Luxury',
    desc: 'Dominasi orange premium dengan aksen hitam elegan, cocok untuk resepsi malam yang mewah.'
  },
  classic: {
    name: 'Classic Elegance',
    desc: 'Nuansa hangat berkelas dengan sentuhan tradisional modern untuk kesan timeless.'
  },
  rustic: {
    name: 'Rustic Garden',
    desc: 'Palet earthy yang natural dan romantis, ideal untuk suasana intimate outdoor.'
  }
};

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value);
}

function formatDateIndo(dateValue) {
  if (!dateValue) return '-';
  const date = new Date(dateValue + 'T00:00:00');
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

function generateInvoiceNumber() {
  const random = Math.floor(100000 + Math.random() * 900000);
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  return `KV-${stamp}-${random}`;
}

function getSelectedEstimatorAddons() {
  return Array.from(estimatorAddonInputs)
    .filter((addon) => addon.checked)
    .map((addon) => ({
      name: addon.dataset.addon || '',
      price: Number(addon.dataset.price || 0)
    }));
}

function calculateEstimatorTotal() {
  const packageName = estimatorPackage.value;
  const guestCount = Number(estimatorGuests.value);
  const basePrice = estimatorBasePrices[packageName] ?? 0;
  const includedGuests = estimatorIncludedGuests[packageName] ?? 100;
  const addonList = getSelectedEstimatorAddons();
  const addonTotal = addonList.reduce((sum, addon) => sum + addon.price, 0);
  const extraGuestCount = Math.max(0, guestCount - includedGuests);
  const extraGuestPrice = extraGuestCount * 120000;
  const total = basePrice + addonTotal + extraGuestPrice;
  const downPayment = Math.round(total * 0.3);

  return {
    packageName,
    guestCount,
    addonList,
    total,
    downPayment
  };
}

function updateEstimatorUI() {
  if (!estimatorPackage || !estimatorGuests) return;

  const estimatorData = calculateEstimatorTotal();
  const addonText = estimatorData.addonList.length
    ? estimatorData.addonList.map((addon) => addon.name).join(', ')
    : 'Tanpa add-on';

  estimatorGuestsValue.textContent = String(estimatorData.guestCount);
  estimatorSummaryPackage.textContent = estimatorData.packageName;
  estimatorSummaryGuests.textContent = `${estimatorData.guestCount} orang`;
  estimatorSummaryAddons.textContent = addonText;
  estimatorTotal.textContent = formatRupiah(estimatorData.total);
  estimatorDP.textContent = formatRupiah(estimatorData.downPayment);
}

function applyTheme(themeKey) {
  const config = themeConfig[themeKey] || themeConfig.luxury;
  document.body.dataset.theme = themeKey;

  themeButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.theme === themeKey);
  });

  if (themePreviewName) themePreviewName.textContent = config.name;
  if (themePreviewDesc) themePreviewDesc.textContent = config.desc;
}

function showNotice(message) {
  if (!floatingNotice) return;
  floatingNotice.textContent = message;
  floatingNotice.classList.add('show');

  if (noticeTimeout) {
    window.clearTimeout(noticeTimeout);
  }

  noticeTimeout = window.setTimeout(() => {
    floatingNotice.classList.remove('show');
  }, 1800);
}

function setSelectedPackageCard(packageName) {
  packageCards.forEach((card) => {
    const button = card.querySelector('.choose-package');
    const isSelected = card.dataset.package === packageName && packageName;

    card.classList.toggle('selected', Boolean(isSelected));
    if (button) {
      button.textContent = isSelected ? 'Paket Terpilih' : 'Pilih Paket';
    }
  });
}

function updateEstimatePanel() {
  const selectedPackage = packageSelect.value;
  const estimatedPrice = packagePrices[selectedPackage] ?? 0;

  if (selectedPackageText) {
    selectedPackageText.textContent = selectedPackage || 'Belum dipilih';
  }

  if (estimatedPriceText) {
    if (!selectedPackage) {
      estimatedPriceText.textContent = '-';
    } else {
      estimatedPriceText.textContent = estimatedPrice > 0 ? formatRupiah(estimatedPrice) : 'Hubungi Admin';
    }
  }
}

function resetError(field) {
  field.classList.remove('error');
  const errorEl = field.parentElement.querySelector('.error-message');
  if (errorEl) errorEl.textContent = '';
}

function setError(field, message) {
  field.classList.add('error');
  const errorEl = field.parentElement.querySelector('.error-message');
  if (errorEl) errorEl.textContent = message;
}

function validateForm() {
  let valid = true;

  const fullName = bookingForm.fullName;
  const whatsapp = bookingForm.whatsapp;
  const eventDate = bookingForm.eventDate;
  const guestCount = bookingForm.guestCount;
  const selectedPackage = bookingForm.packageSelect;
  const paymentMethod = bookingForm.paymentMethod;

  [fullName, whatsapp, eventDate, guestCount, selectedPackage, paymentMethod].forEach(resetError);

  if (!fullName.value.trim() || fullName.value.trim().length < 3) {
    setError(fullName, 'Nama minimal 3 karakter.');
    valid = false;
  }

  const waDigits = whatsapp.value.replace(/\D/g, '');
  if (!waDigits || waDigits.length < 10 || waDigits.length > 15) {
    setError(whatsapp, 'Nomor WhatsApp tidak valid (10-15 digit).');
    valid = false;
  }

  if (!eventDate.value) {
    setError(eventDate, 'Tanggal acara wajib diisi.');
    valid = false;
  } else {
    const pickedDate = new Date(eventDate.value + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (pickedDate < today) {
      setError(eventDate, 'Tanggal acara tidak boleh di masa lalu.');
      valid = false;
    }
  }

  const guests = Number(guestCount.value);
  if (!guests || guests < 1) {
    setError(guestCount, 'Jumlah tamu minimal 1 orang.');
    valid = false;
  }

  if (!selectedPackage.value) {
    setError(selectedPackage, 'Silakan pilih paket wedding.');
    valid = false;
  }

  if (!paymentMethod.value) {
    setError(paymentMethod, 'Silakan pilih metode pembayaran.');
    valid = false;
  }

  return valid;
}

function getBookingData() {
  const selectedPackage = bookingForm.packageSelect.value;
  const guestCount = Number(bookingForm.guestCount.value) || 0;
  const packagePrice = packagePrices[selectedPackage] ?? 0;
  const whatsappRaw = bookingForm.whatsapp.value.trim();

  return {
    fullName: bookingForm.fullName.value.trim(),
    whatsapp: whatsappRaw,
    eventDate: bookingForm.eventDate.value,
    guestCount,
    packageName: selectedPackage,
    price: packagePrice,
    paymentMethod: bookingForm.paymentMethod.value
  };
}

function openModal() {
  paymentModal.classList.add('open');
  paymentModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  paymentModal.classList.remove('open');
  paymentModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  showSummaryStep();
}

function showSummaryStep() {
  paymentStepSummary.classList.remove('hidden');
  paymentStepLoading.classList.add('hidden');
  paymentStepSuccess.classList.add('hidden');
}

function showLoadingStep() {
  paymentStepSummary.classList.add('hidden');
  paymentStepLoading.classList.remove('hidden');
  paymentStepSuccess.classList.add('hidden');
}

function showSuccessStep() {
  paymentStepSummary.classList.add('hidden');
  paymentStepLoading.classList.add('hidden');
  paymentStepSuccess.classList.remove('hidden');
}

function renderSummary(data) {
  const priceText = data.price > 0 ? formatRupiah(data.price) : 'Hubungi Admin';

  bookingSummary.innerHTML = `
    <p><strong>Nama:</strong> ${data.fullName}</p>
    <p><strong>WhatsApp:</strong> ${data.whatsapp}</p>
    <p><strong>Paket:</strong> ${data.packageName}</p>
    <p><strong>Tanggal:</strong> ${formatDateIndo(data.eventDate)}</p>
    <p><strong>Jumlah Tamu:</strong> ${data.guestCount} orang</p>
    <p><strong>Metode Pembayaran:</strong> ${data.paymentMethod}</p>
    <p><strong>Estimasi Harga:</strong> ${priceText}</p>
  `;
}

function renderSuccess(data, invoice) {
  successSummary.innerHTML = `
    <p><strong>Invoice:</strong> ${invoice}</p>
    <p><strong>Nama:</strong> ${data.fullName}</p>
    <p><strong>Paket:</strong> ${data.packageName}</p>
    <p><strong>Tanggal:</strong> ${formatDateIndo(data.eventDate)}</p>
    <p><strong>Jumlah Tamu:</strong> ${data.guestCount} orang</p>
    <p><strong>Metode Bayar:</strong> ${data.paymentMethod}</p>
  `;
}

function setWhatsAppConfirmationLink(data, invoice) {
  const message = [
    'Halo admin Kevin Venue, saya sudah melakukan booking:',
    `Nama: ${data.fullName}`,
    `Paket: ${data.packageName}`,
    `Tanggal: ${formatDateIndo(data.eventDate)}`,
    `Jumlah Tamu: ${data.guestCount}`,
    `Metode Bayar: ${data.paymentMethod}`,
    `Invoice: ${invoice}`
  ].join('\n');

  waConfirmBtn.href = `https://wa.me/${adminWhatsAppNumber}?text=${encodeURIComponent(message)}`;
}

function handleChoosePackageClick(card) {
  const packageName = card.dataset.package || '';
  const guests = Number(card.dataset.guests || 0);

  packageSelect.value = packageName;
  setSelectedPackageCard(packageName);
  updateEstimatePanel();
  resetError(packageSelect);

  if (guests > 0 && (!guestCountInput.value || Number(guestCountInput.value) < 1)) {
    guestCountInput.value = guests;
    resetError(guestCountInput);
  }

  if (packageName) {
    showNotice(`${packageName} dipilih`);
  }

  if (estimatorPackage) {
    estimatorPackage.value = packageName;
    if (guests > 0) estimatorGuests.value = String(guests);
    updateEstimatorUI();
  }

  document.getElementById('booking').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

choosePackageButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.package-card');
    if (card) handleChoosePackageClick(card);
  });
});

packageSelect.addEventListener('change', () => {
  setSelectedPackageCard(packageSelect.value);
  updateEstimatePanel();
  resetError(packageSelect);
});

bookingForm.whatsapp.addEventListener('input', () => {
  const cleaned = bookingForm.whatsapp.value.replace(/\D/g, '').slice(0, 15);
  bookingForm.whatsapp.value = cleaned;
  resetError(bookingForm.whatsapp);
});

bookingForm.fullName.addEventListener('input', () => {
  resetError(bookingForm.fullName);
});

bookingForm.eventDate.addEventListener('change', () => {
  resetError(bookingForm.eventDate);
});

bookingForm.guestCount.addEventListener('input', () => {
  resetError(bookingForm.guestCount);
});

bookingForm.paymentMethod.addEventListener('change', () => {
  resetError(bookingForm.paymentMethod);
});

themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const themeKey = button.dataset.theme || 'luxury';
    applyTheme(themeKey);
    showNotice(`Tema ${themeConfig[themeKey].name} aktif`);
  });
});

if (estimatorPackage && estimatorGuests) {
  estimatorPackage.addEventListener('change', updateEstimatorUI);
  estimatorGuests.addEventListener('input', updateEstimatorUI);
}

estimatorAddonInputs.forEach((addon) => {
  addon.addEventListener('change', updateEstimatorUI);
});

if (applyEstimatorBtn) {
  applyEstimatorBtn.addEventListener('click', () => {
    const estimatorData = calculateEstimatorTotal();
    packageSelect.value = estimatorData.packageName;
    guestCountInput.value = String(estimatorData.guestCount);
    setSelectedPackageCard(estimatorData.packageName);
    updateEstimatePanel();
    resetError(packageSelect);
    resetError(guestCountInput);
    showNotice('Estimasi diterapkan ke form booking');

    document.getElementById('booking').scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
}

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (!validateForm()) return;

  latestBookingData = getBookingData();
  renderSummary(latestBookingData);
  showSummaryStep();
  openModal();
});

simulatePayBtn.addEventListener('click', () => {
  if (!latestBookingData) return;

  showLoadingStep();

  window.setTimeout(() => {
    generatedInvoice = generateInvoiceNumber();
    renderSuccess(latestBookingData, generatedInvoice);
    setWhatsAppConfirmationLink(latestBookingData, generatedInvoice);
    showSuccessStep();
  }, 2000);
});

closeModalTargets.forEach((el) => {
  el.addEventListener('click', closeModal);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && paymentModal.classList.contains('open')) {
    closeModal();
  }
});

// Force rupiah format for price labels from numeric data attributes.
document.querySelectorAll('[data-price-text]').forEach((priceNode) => {
  const value = Number(priceNode.dataset.priceText || 0);
  if (value > 0) {
    priceNode.textContent = formatRupiah(value);
  }
});

// Smooth scroll for internal anchors.
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Reveal animation when sections enter viewport.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll('.fade-in-up').forEach((node) => observer.observe(node));

// Set minimum event date to today.
const eventDateInput = document.getElementById('eventDate');
if (eventDateInput) {
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  eventDateInput.min = minDate;
}

setSelectedPackageCard(packageSelect.value);
updateEstimatePanel();
applyTheme('luxury');
updateEstimatorUI();
