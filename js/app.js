/**
 * Stride Mobility - Mobile ATP Signature Web App Controller
 * Streamlined single-screen intake, address entry, office presets, and PDF signing engine.
 */

document.addEventListener('DOMContentLoaded', () => {
  const DEFAULT_STRIDE_OFFICE = {
    id: 'huron_default',
    label: 'Huron Office (Default)',
    name: 'Stride Mobility Group LLC',
    street: '2455 Sawmill Parkway',
    city: 'Huron',
    state: 'OH',
    zip: '44839',
    phone: '419-616-6017',
    fax: '419-754-2692',
    privacyContact: 'Stride Mobility Privacy Officer'
  };

  // Helper: Today's date MM/DD/YYYY
  function getTodayFormatted() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  }

  // Application State
  const state = {
    atp: {
      name: '',
      role: 'OT/L, ATP',
      email: '',
      ccEmail: ''
    },
    selectedDocs: new Set(['roi']),
    patientName: '',
    date: getTodayFormatted(),
    patientAddress: {
      street: '',
      city: '',
      state: 'OH',
      zip: ''
    },
    patientPhone: '',
    strideOffice: Object.assign({}, DEFAULT_STRIDE_OFFICE),
    stridePresets: [Object.assign({}, DEFAULT_STRIDE_OFFICE)],
    signerType: 'patient', // 'patient' | 'representative'
    repName: '',
    repAuthority: 'Power of Attorney (POA)',
    releasingOrg: 'Primary Care Physician / Medical Records',
    roiExpiration: '1 Year from Date of Signature',
    payorName: 'United Medicare',
    generatedResult: null
  };

  // DOM Elements - Header & ATP Modal
  const atpDisplayEmail = document.getElementById('atpDisplayEmail');
  const atpEditBtn = document.getElementById('atpEditBtn');
  const atpModal = document.getElementById('atpModal');
  const atpNameInput = document.getElementById('atpNameInput');
  const atpRoleInput = document.getElementById('atpRoleInput');
  const atpEmailInput = document.getElementById('atpEmailInput');
  const atpCcInput = document.getElementById('atpCcInput');
  const saveAtpBtn = document.getElementById('saveAtpBtn');
  const closeAtpModalBtn = document.getElementById('closeAtpModalBtn');
  const cancelAtpModalBtn = document.getElementById('cancelAtpModalBtn');

  // DOM Elements - Patient Details & Address
  const patientNameInput = document.getElementById('patientNameInput');
  const dateInput = document.getElementById('dateInput');
  const patientStreetInput = document.getElementById('patientStreetInput');
  const patientCityInput = document.getElementById('patientCityInput');
  const patientStateInput = document.getElementById('patientStateInput');
  const patientZipInput = document.getElementById('patientZipInput');
  const patientPhoneInput = document.getElementById('patientPhoneInput');
  const payorNameInput = document.getElementById('payorNameInput');
  const releasingOrgInput = document.getElementById('releasingOrgInput');
  const signerTypeRepToggle = document.getElementById('signerTypeRepToggle');
  const repFieldsGroup = document.getElementById('repFieldsGroup');
  const repNameInput = document.getElementById('repNameInput');
  const repAuthorityInput = document.getElementById('repAuthorityInput');
  const sigLabel = document.getElementById('sigLabel');

  // DOM Elements - Stride Office Address
  const strideOfficeSummary = document.getElementById('strideOfficeSummary');
  const toggleStrideOfficeBtn = document.getElementById('toggleStrideOfficeBtn');
  const strideOfficeFields = document.getElementById('strideOfficeFields');
  const strideOfficePresetSelect = document.getElementById('strideOfficePresetSelect');
  const deleteStridePresetBtn = document.getElementById('deleteStridePresetBtn');
  const strideOfficeNameInput = document.getElementById('strideOfficeNameInput');
  const strideStreetInput = document.getElementById('strideStreetInput');
  const strideCityInput = document.getElementById('strideCityInput');
  const strideStateInput = document.getElementById('strideStateInput');
  const strideZipInput = document.getElementById('strideZipInput');
  const stridePhoneInput = document.getElementById('stridePhoneInput');
  const strideFaxInput = document.getElementById('strideFaxInput');
  const stridePrivacyContactInput = document.getElementById('stridePrivacyContactInput');
  const saveStrideOfficeBtn = document.getElementById('saveStrideOfficeBtn');
  const saveStridePresetBtn = document.getElementById('saveStridePresetBtn');

  // Document checkboxes
  const docCheckboxesContainer = document.getElementById('docCheckboxesContainer');
  const docSelectedCountBadge = document.getElementById('docSelectedCountBadge');

  // Signature elements
  const canvas = document.getElementById('signatureCanvas');
  const undoSigBtn = document.getElementById('undoSigBtn');
  const clearSigBtn = document.getElementById('clearSigBtn');
  const openFullscreenSigBtn = document.getElementById('openFullscreenSigBtn');

  // Fullscreen signature modal
  const fsSigModal = document.getElementById('fsSigModal');
  const fsCanvas = document.getElementById('fsCanvas');
  const fsUndoBtn = document.getElementById('fsUndoBtn');
  const fsClearBtn = document.getElementById('fsClearBtn');
  const fsDoneBtn = document.getElementById('fsDoneBtn');
  const fsHeaderApproveBtn = document.getElementById('fsHeaderApproveBtn');
  const fsApproveExportBtn = document.getElementById('fsApproveExportBtn');
  const fsCancelBtn = document.getElementById('fsCancelBtn');

  // Bottom action buttons
  const shareBtn = document.getElementById('shareBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const viewPdfBtn = document.getElementById('viewPdfBtn');
  const newPatientBtn = document.getElementById('newPatientBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');

  // Document Preview Modal (Show Documents to Patient)
  const previewDocsBtn = document.getElementById('previewDocsBtn');
  const docPreviewModal = document.getElementById('docPreviewModal');
  const previewDocTitle = document.getElementById('previewDocTitle');
  const previewPatientChip = document.getElementById('previewPatientChip');
  const docTabsBar = document.getElementById('docTabsBar');
  const docPageBar = document.getElementById('docPageBar');
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');
  const pageIndicator = document.getElementById('pageIndicator');
  const previewDocImg = document.getElementById('previewDocImg');
  const prevDocBtn = document.getElementById('prevDocBtn');
  const nextDocBtn = document.getElementById('nextDocBtn');
  const donePreviewBtn = document.getElementById('donePreviewBtn');
  const closeDocPreviewBtn = document.getElementById('closeDocPreviewBtn');
  const docViewport = document.getElementById('docViewport');

  let reviewDocsList = [];
  let currentDocIdx = 0;
  let currentPageIdx = 0;

  // Attachment instructions modal
  const attachmentModal = document.getElementById('attachmentModal');
  const downloadedFilenameTag = document.getElementById('downloadedFilenameTag');
  const openMailDraftBtn = document.getElementById('openMailDraftBtn');
  const closeAttachmentModalBtn = document.getElementById('closeAttachmentModalBtn');
  const closeAttachmentFooterBtn = document.getElementById('closeAttachmentFooterBtn');
  const serverSyncStatus = document.getElementById('serverSyncStatus');

  // PDF Preview modal
  const pdfViewModal = document.getElementById('pdfViewModal');
  const pdfViewFrame = document.getElementById('pdfViewFrame');
  const closePdfViewModalBtn = document.getElementById('closePdfViewModalBtn');
  const closePdfViewFooterBtn = document.getElementById('closePdfViewFooterBtn');

  // Initialize Engines
  const SignatureEngine = window.StrideSignaturePad || window.SignaturePad;
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const initialPen = isDark ? '#ffffff' : '#0a0f18';
  const sigPad = new SignatureEngine(canvas, { penColor: initialPen });
  const fsSigPad = new SignatureEngine(fsCanvas, { penColor: initialPen });
  const pdfGenerator = new StridePdfGenerator();
  const shareManager = new StrideShareManager();

  // Set default date
  dateInput.value = state.date;

  // 1. Load Stored ATP Profile
  function loadAtpProfile() {
    try {
      const stored = localStorage.getItem('stride_atp_profile');
      if (stored) {
        const parsed = JSON.parse(stored);
        state.atp = Object.assign(state.atp, parsed);
        atpNameInput.value = state.atp.name || '';
        atpRoleInput.value = state.atp.role || 'OT/L, ATP';
        atpEmailInput.value = state.atp.email || '';
        atpCcInput.value = state.atp.ccEmail || '';
        atpDisplayEmail.textContent = state.atp.email || 'Set ATP Email';
      } else {
        atpRoleInput.value = state.atp.role;
        atpDisplayEmail.textContent = 'Set ATP Email';
      }
    } catch (e) {
      console.warn('Could not read ATP profile from localStorage:', e);
    }
  }

  function saveAtpProfile() {
    const email = atpEmailInput.value.trim();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid ATP email address', 'error');
      return;
    }
    state.atp.name = atpNameInput.value.trim();
    state.atp.role = atpRoleInput.value.trim() || 'OT/L, ATP';
    state.atp.email = email;
    state.atp.ccEmail = atpCcInput.value.trim();
    state.generatedResult = null;

    try {
      localStorage.setItem('stride_atp_profile', JSON.stringify(state.atp));
      atpDisplayEmail.textContent = state.atp.email;
      closeModal(atpModal);
      showToast('ATP profile saved on this device.', 'success');
    } catch (e) {
      showToast('Could not save profile to device storage', 'error');
    }
  }

  atpEditBtn.addEventListener('click', () => openModal(atpModal));
  closeAtpModalBtn.addEventListener('click', () => closeModal(atpModal));
  cancelAtpModalBtn.addEventListener('click', () => closeModal(atpModal));
  saveAtpBtn.addEventListener('click', saveAtpProfile);

  // 1b. Stride Office Address & Saved Location Presets
  function formatOfficeSummary(office) {
    const csz = [office.city, [office.state, office.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const addr = [office.street, csz].filter(Boolean).join(', ');
    const parts = [office.name || 'Stride Mobility Group', addr, office.phone].filter(Boolean);
    return parts.join(' · ');
  }

  function syncStrideInputsFromState() {
    strideOfficeNameInput.value = state.strideOffice.name || '';
    strideStreetInput.value = state.strideOffice.street || '';
    strideCityInput.value = state.strideOffice.city || '';
    strideStateInput.value = state.strideOffice.state || '';
    strideZipInput.value = state.strideOffice.zip || '';
    stridePhoneInput.value = state.strideOffice.phone || '';
    strideFaxInput.value = state.strideOffice.fax || '';
    stridePrivacyContactInput.value = state.strideOffice.privacyContact || '';
    strideOfficeSummary.textContent = formatOfficeSummary(state.strideOffice);
  }

  function renderStridePresets() {
    strideOfficePresetSelect.innerHTML = '';
    state.stridePresets.forEach((preset) => {
      const opt = document.createElement('option');
      opt.value = preset.id;
      opt.textContent = preset.label || `${preset.city || 'Custom'} Office`;
      strideOfficePresetSelect.appendChild(opt);
    });

    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom Address (Unsaved)';
    strideOfficePresetSelect.appendChild(customOpt);

    const match = state.stridePresets.find((p) => p.id === state.strideOffice.id);
    if (match) {
      strideOfficePresetSelect.value = match.id;
      deleteStridePresetBtn.classList.toggle('hidden', match.id === DEFAULT_STRIDE_OFFICE.id);
    } else {
      strideOfficePresetSelect.value = '__custom__';
      deleteStridePresetBtn.classList.add('hidden');
    }
  }

  function loadStrideOffice() {
    try {
      const storedPresets = localStorage.getItem('stride_office_presets');
      if (storedPresets) {
        const parsed = JSON.parse(storedPresets);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasDefault = parsed.some((p) => p.id === DEFAULT_STRIDE_OFFICE.id);
          state.stridePresets = hasDefault
            ? parsed
            : [Object.assign({}, DEFAULT_STRIDE_OFFICE), ...parsed];
        }
      }
      const storedDefault = localStorage.getItem('stride_office_default');
      if (storedDefault) {
        state.strideOffice = Object.assign({}, DEFAULT_STRIDE_OFFICE, JSON.parse(storedDefault));
      }
    } catch (e) {
      console.warn('Could not load saved Stride office:', e);
    }
    syncStrideInputsFromState();
    renderStridePresets();
  }

  function persistStridePresets() {
    try {
      localStorage.setItem('stride_office_presets', JSON.stringify(state.stridePresets));
    } catch (e) {
      console.warn('Could not save Stride office presets:', e);
    }
  }

  function saveStrideOfficeAsDefault() {
    try {
      localStorage.setItem('stride_office_default', JSON.stringify(state.strideOffice));
      showToast('Default Stride office address saved on this device.', 'success');
    } catch (e) {
      showToast('Could not save office address to device storage', 'error');
    }
  }

  function onStrideFieldInput() {
    state.strideOffice = {
      id: '__custom__',
      label: 'Custom Address',
      name: strideOfficeNameInput.value.trim(),
      street: strideStreetInput.value.trim(),
      city: strideCityInput.value.trim(),
      state: strideStateInput.value.trim().toUpperCase(),
      zip: strideZipInput.value.trim(),
      phone: stridePhoneInput.value.trim(),
      fax: strideFaxInput.value.trim(),
      privacyContact: stridePrivacyContactInput.value.trim()
    };
    strideOfficeSummary.textContent = formatOfficeSummary(state.strideOffice);
    strideOfficePresetSelect.value = '__custom__';
    deleteStridePresetBtn.classList.add('hidden');
    state.generatedResult = null;
  }

  toggleStrideOfficeBtn.addEventListener('click', () => {
    const isHidden = strideOfficeFields.classList.toggle('hidden');
    toggleStrideOfficeBtn.textContent = isHidden ? 'Edit Address' : 'Done';
    toggleStrideOfficeBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  strideOfficePresetSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === '__custom__') {
      deleteStridePresetBtn.classList.add('hidden');
      return;
    }
    const found = state.stridePresets.find((p) => p.id === val);
    if (found) {
      state.strideOffice = Object.assign({}, found);
      syncStrideInputsFromState();
      deleteStridePresetBtn.classList.toggle('hidden', found.id === DEFAULT_STRIDE_OFFICE.id);
      state.generatedResult = null;
      showToast(`Switched Stride office to ${found.label}`, 'info');
    }
  });

  [
    strideOfficeNameInput,
    strideStreetInput,
    strideCityInput,
    strideStateInput,
    strideZipInput,
    stridePhoneInput,
    strideFaxInput,
    stridePrivacyContactInput
  ].forEach((el) => {
    el.addEventListener('input', onStrideFieldInput);
  });

  saveStrideOfficeBtn.addEventListener('click', () => {
    saveStrideOfficeAsDefault();
  });

  saveStridePresetBtn.addEventListener('click', () => {
    const suggested = state.strideOffice.city
      ? `${state.strideOffice.city} Office`
      : 'Stride Branch Office';
    const label = window.prompt('Enter a name for this Stride location preset:', suggested);
    if (!label || !label.trim()) return;

    const cleanLabel = label.trim();
    const id = 'office_' + cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now().toString(36);
    const newPreset = Object.assign({}, state.strideOffice, { id, label: cleanLabel });

    state.stridePresets.push(newPreset);
    state.strideOffice = Object.assign({}, newPreset);
    persistStridePresets();
    saveStrideOfficeAsDefault();
    renderStridePresets();
    showToast(`Saved location preset "${cleanLabel}".`, 'success');
  });

  deleteStridePresetBtn.addEventListener('click', () => {
    const currentId = strideOfficePresetSelect.value;
    if (!currentId || currentId === DEFAULT_STRIDE_OFFICE.id || currentId === '__custom__') return;
    state.stridePresets = state.stridePresets.filter((p) => p.id !== currentId);
    state.strideOffice = Object.assign({}, DEFAULT_STRIDE_OFFICE);
    persistStridePresets();
    syncStrideInputsFromState();
    renderStridePresets();
    state.generatedResult = null;
    showToast('Removed saved location preset.', 'info');
  });

  // 2. Render Categorized Document Checkboxes
  function renderDocCheckboxes() {
    docCheckboxesContainer.innerHTML = '';

    const categories = [];
    window.STRIDE_TEMPLATES.forEach((doc) => {
      const cat = doc.category || 'Documents';
      if (!categories.includes(cat)) categories.push(cat);
    });

    categories.forEach((category) => {
      const groupBlock = document.createElement('div');
      groupBlock.className = 'doc-group-block';

      const heading = document.createElement('div');
      heading.className = 'doc-group-heading';
      heading.textContent = category;
      groupBlock.appendChild(heading);

      const grid = document.createElement('div');
      grid.className = 'docs-checkbox-grid';

      window.STRIDE_TEMPLATES.filter((d) => (d.category || 'Documents') === category).forEach((doc) => {
        const isChecked = state.selectedDocs.has(doc.id);

        const item = document.createElement('label');
        item.className = `doc-checkbox-item ${isChecked ? 'checked' : ''}`;

        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.value = doc.id;
        chk.checked = isChecked;

        chk.addEventListener('change', (e) => {
          if (e.target.checked) {
            state.selectedDocs.add(doc.id);
            item.classList.add('checked');
          } else {
            state.selectedDocs.delete(doc.id);
            item.classList.remove('checked');
          }
          state.generatedResult = null;
          updateSelectedCount();
        });

        const info = document.createElement('div');
        info.className = 'doc-checkbox-info';

        const title = document.createElement('span');
        title.className = 'doc-checkbox-title';
        title.textContent = doc.shortTitle || doc.title;

        const meta = document.createElement('span');
        meta.className = 'doc-checkbox-meta';
        meta.textContent = doc.badge || '';

        info.appendChild(title);
        info.appendChild(meta);

        const rowPreviewBtn = document.createElement('button');
        rowPreviewBtn.type = 'button';
        rowPreviewBtn.className = 'doc-row-preview-btn';
        rowPreviewBtn.title = `Preview ${doc.shortTitle || doc.title}`;
        rowPreviewBtn.textContent = 'View';
        rowPreviewBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openDocPreview([doc.id]);
        });

        item.appendChild(chk);
        item.appendChild(info);
        item.appendChild(rowPreviewBtn);

        grid.appendChild(item);
      });

      groupBlock.appendChild(grid);
      docCheckboxesContainer.appendChild(groupBlock);
    });

    updateSelectedCount();
  }

  function updateSelectedCount() {
    const count = state.selectedDocs.size;
    docSelectedCountBadge.textContent = `${count} selected`;
    docSelectedCountBadge.classList.toggle('is-empty', count === 0);

    if (previewDocsBtn) {
      if (count === 0) {
        previewDocsBtn.textContent = 'Preview';
        previewDocsBtn.style.opacity = '0.5';
      } else if (count === 1) {
        previewDocsBtn.textContent = 'Preview (1)';
        previewDocsBtn.style.opacity = '1';
      } else {
        previewDocsBtn.textContent = `Preview (${count})`;
        previewDocsBtn.style.opacity = '1';
      }
    }
  }

  // 2b. Patient Document Reviewer Engine
  if (previewDocsBtn) {
    previewDocsBtn.addEventListener('click', () => {
      const selected = Array.from(state.selectedDocs);
      if (selected.length === 0) {
        showToast('Please select at least one document to preview', 'info');
        return;
      }
      openDocPreview(selected);
    });
  }

  function openDocPreview(docIds, initialIndex = 0) {
    reviewDocsList = docIds.map((id) => window.STRIDE_TEMPLATES.find((t) => t.id === id)).filter(Boolean);
    if (reviewDocsList.length === 0) return;

    currentDocIdx = Math.max(0, Math.min(initialIndex, reviewDocsList.length - 1));
    currentPageIdx = 0;

    renderDocTabs();
    updateDocView();
    openModal(docPreviewModal);
  }

  function renderDocTabs() {
    docTabsBar.innerHTML = '';
    if (reviewDocsList.length <= 1) {
      docTabsBar.classList.add('hidden');
      return;
    }
    docTabsBar.classList.remove('hidden');

    reviewDocsList.forEach((doc, idx) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `doc-tab-btn ${idx === currentDocIdx ? 'active' : ''}`;
      tab.textContent = doc.shortTitle || doc.title;
      tab.addEventListener('click', () => {
        currentDocIdx = idx;
        currentPageIdx = 0;
        renderDocTabs();
        updateDocView();
      });
      docTabsBar.appendChild(tab);
    });
  }

  function updateDocView() {
    const doc = reviewDocsList[currentDocIdx];
    if (!doc) return;

    previewDocTitle.textContent = doc.title;
    if (state.patientName) {
      previewPatientChip.textContent = `Patient: ${state.patientName} (${state.date})`;
    } else {
      previewPatientChip.textContent = `Official Form (${state.date})`;
    }

    const pages = doc.previewPages || [];
    const totalPages = pages.length;

    if (totalPages > 1) {
      docPageBar.classList.remove('hidden');
      pageIndicator.textContent = `Page ${currentPageIdx + 1} of ${totalPages}`;
      prevPageBtn.disabled = currentPageIdx === 0;
      nextPageBtn.disabled = currentPageIdx === totalPages - 1;
      prevPageBtn.style.opacity = currentPageIdx === 0 ? '0.4' : '1';
      nextPageBtn.style.opacity = currentPageIdx === totalPages - 1 ? '0.4' : '1';
    } else {
      docPageBar.classList.add('hidden');
    }

    const pageKey = pages[currentPageIdx] || `${doc.embeddedKey}_page_1`;
    let imgSrc = '';
    if (window.STRIDE_PREVIEWS_DATA && window.STRIDE_PREVIEWS_DATA[pageKey]) {
      imgSrc = window.STRIDE_PREVIEWS_DATA[pageKey];
    } else {
      imgSrc = `assets/previews/${pageKey}.webp`;
    }
    previewDocImg.src = imgSrc;
    docViewport.scrollTo({ top: 0, behavior: 'smooth' });

    prevDocBtn.disabled = currentDocIdx === 0;
    nextDocBtn.disabled = currentDocIdx === reviewDocsList.length - 1;
    prevDocBtn.style.opacity = currentDocIdx === 0 ? '0.4' : '1';
    nextDocBtn.style.opacity = currentDocIdx === reviewDocsList.length - 1 ? '0.4' : '1';

    const tabs = docTabsBar.querySelectorAll('.doc-tab-btn');
    tabs.forEach((t, i) => {
      t.classList.toggle('active', i === currentDocIdx);
    });
  }

  prevPageBtn.addEventListener('click', () => {
    if (currentPageIdx > 0) {
      currentPageIdx--;
      updateDocView();
    }
  });

  nextPageBtn.addEventListener('click', () => {
    const doc = reviewDocsList[currentDocIdx];
    if (doc && currentPageIdx < (doc.previewPages || []).length - 1) {
      currentPageIdx++;
      updateDocView();
    }
  });

  prevDocBtn.addEventListener('click', () => {
    if (currentDocIdx > 0) {
      currentDocIdx--;
      currentPageIdx = 0;
      renderDocTabs();
      updateDocView();
    }
  });

  nextDocBtn.addEventListener('click', () => {
    if (currentDocIdx < reviewDocsList.length - 1) {
      currentDocIdx++;
      currentPageIdx = 0;
      renderDocTabs();
      updateDocView();
    }
  });

  donePreviewBtn.addEventListener('click', () => {
    closeModal(docPreviewModal);
    const sigSec = document.querySelector('.sig-section');
    if (sigSec) {
      sigSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  closeDocPreviewBtn.addEventListener('click', () => {
    closeModal(docPreviewModal);
  });

  // 3. Patient, Address & Representative Input Handlers
  patientNameInput.addEventListener('input', (e) => {
    state.patientName = e.target.value.trim();
    state.generatedResult = null;
  });

  dateInput.addEventListener('input', (e) => {
    state.date = e.target.value.trim();
    state.generatedResult = null;
  });

  patientStreetInput.addEventListener('input', (e) => {
    state.patientAddress.street = e.target.value.trim();
    state.generatedResult = null;
  });

  patientCityInput.addEventListener('input', (e) => {
    state.patientAddress.city = e.target.value.trim();
    state.generatedResult = null;
  });

  patientStateInput.addEventListener('input', (e) => {
    state.patientAddress.state = e.target.value.trim().toUpperCase();
    state.generatedResult = null;
  });

  patientZipInput.addEventListener('input', (e) => {
    state.patientAddress.zip = e.target.value.trim();
    state.generatedResult = null;
  });

  patientPhoneInput.addEventListener('input', (e) => {
    state.patientPhone = e.target.value.trim();
    state.generatedResult = null;
  });

  payorNameInput.addEventListener('input', (e) => {
    state.payorName = e.target.value.trim();
    state.generatedResult = null;
  });

  if (releasingOrgInput) {
    releasingOrgInput.addEventListener('input', (e) => {
      state.releasingOrg = e.target.value.trim();
      state.generatedResult = null;
    });
  }

  signerTypeRepToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
      state.signerType = 'representative';
      repFieldsGroup.classList.remove('hidden');
      sigLabel.textContent = 'Sign Below (Representative / POA)';
    } else {
      state.signerType = 'patient';
      repFieldsGroup.classList.add('hidden');
      sigLabel.textContent = 'Sign Below (Patient)';
    }
    state.generatedResult = null;
  });

  repNameInput.addEventListener('input', (e) => {
    state.repName = e.target.value.trim();
    state.generatedResult = null;
  });

  repAuthorityInput.addEventListener('change', (e) => {
    state.repAuthority = e.target.value;
    state.generatedResult = null;
  });

  // 4. Signature Events & Landscape Fullscreen Mode
  undoSigBtn.addEventListener('click', () => {
    sigPad.undo();
    state.generatedResult = null;
  });

  clearSigBtn.addEventListener('click', () => {
    sigPad.clear();
    state.generatedResult = null;
  });

  openFullscreenSigBtn.addEventListener('click', () => {
    fsSigPad.setStrokes(sigPad.getStrokes());
    fsSigModal.classList.add('active');
    setTimeout(() => fsSigPad.resize(), 100);
  });

  function handleFsApprove(andExport = false) {
    if (fsSigPad.isEmpty()) {
      showToast('Please sign on the pad before approving', 'info');
      return;
    }
    sigPad.setStrokes(fsSigPad.getStrokes());
    fsSigModal.classList.remove('active');
    state.generatedResult = null;
    showToast('Signature approved. Ready to export.', 'success');

    const actionsBar = document.querySelector('.actions-bar');
    if (actionsBar) {
      actionsBar.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (andExport) {
      setTimeout(() => {
        shareBtn.click();
      }, 300);
    }
  }

  fsUndoBtn.addEventListener('click', () => fsSigPad.undo());
  fsClearBtn.addEventListener('click', () => fsSigPad.clear());
  if (fsHeaderApproveBtn) {
    fsHeaderApproveBtn.addEventListener('click', () => handleFsApprove(false));
  }
  if (fsDoneBtn) {
    fsDoneBtn.addEventListener('click', () => handleFsApprove(false));
  }
  if (fsApproveExportBtn) {
    fsApproveExportBtn.addEventListener('click', () => handleFsApprove(true));
  }
  fsCancelBtn.addEventListener('click', () => {
    fsSigModal.classList.remove('active');
  });

  // 5. Validation Check
  function validateForm() {
    if (!state.patientName) {
      showToast('Please enter the patient name', 'error');
      patientNameInput.focus();
      return false;
    }
    if (state.selectedDocs.size === 0) {
      showToast('Please select at least one document', 'error');
      return false;
    }
    if (sigPad.isEmpty()) {
      showToast('Please capture the patient signature before continuing', 'error');
      return false;
    }
    if (state.signerType === 'representative' && !state.repName) {
      showToast('Please enter the representative printed name', 'error');
      repNameInput.focus();
      return false;
    }
    return true;
  }

  // 6. Generate PDFs
  async function generateDocuments() {
    if (!validateForm()) return null;

    if (state.generatedResult) {
      return state.generatedResult;
    }

    showToast('Stamping official signed PDFs...', 'info');

    try {
      const signaturePng = sigPad.toDataURL();
      const selectedIds = Array.from(state.selectedDocs);

      const sessionData = {
        patientName: state.patientName,
        date: state.date,
        patientAddress: Object.assign({}, state.patientAddress),
        patientPhone: state.patientPhone,
        strideOffice: Object.assign({}, state.strideOffice),
        signerType: state.signerType,
        repName: state.repName,
        repAuthority: state.repAuthority,
        releasingOrg: state.releasingOrg,
        roiExpiration: state.roiExpiration,
        payorName: state.payorName || 'United Medicare',
        atpName: state.atp.name,
        atpRole: state.atp.role,
        atpEmail: state.atp.email
      };

      const result = await pdfGenerator.generateAllSelected(selectedIds, sessionData, signaturePng);
      state.generatedResult = result;
      viewPdfBtn.classList.remove('hidden');

      // Attempt background auto-sync to laptop brightree folder if server is reachable
      shareManager.saveToServer(result.packageDoc.filename, result.packageDoc.blob).then((saved) => {
        if (saved && serverSyncStatus) {
          serverSyncStatus.textContent = 'Synced to laptop brightree_incoming folder.';
        }
      });

      return result;
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast(`Error generating PDFs: ${err.message}`, 'error');
      return null;
    }
  }

  // 7. Email / Share Workflow
  let pendingMailtoUrl = '';

  shareBtn.addEventListener('click', async () => {
    const result = await generateDocuments();
    if (!result) return;

    const docTitles = result.individualDocs.map((d) => d.title);

    // Attempt Native Mobile File Sharing (Works on HTTPS / iOS Safari / Secure PWA)
    if (shareManager.hasNativeShare && navigator.canShare) {
      try {
        const fileObj = new File([result.packageDoc.blob], result.packageDoc.filename, {
          type: 'application/pdf',
          lastModified: Date.now()
        });

        if (navigator.canShare({ files: [fileObj] })) {
          await navigator.share({
            title: `Signed Documents: ${state.patientName}`,
            text: `Attached are the completed signed Stride Mobility documents for ${state.patientName} (${state.date}).`,
            files: [fileObj]
          });
          showToast('Shared successfully with attachment.', 'success');
          return;
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.warn('Native share error, falling back:', err);
      }
    }

    // Fallback: Download file locally and show the clear 1-tap attachment helper modal
    shareManager.downloadBlob(result.packageDoc.blob, result.packageDoc.filename);

    const patientAddrText = pdfGenerator.formatFullAddress(state.patientAddress);
    const strideAddrText = pdfGenerator.formatFullAddress(state.strideOffice);

    pendingMailtoUrl = shareManager.createMailtoUrl(
      state.atp.email,
      state.patientName,
      state.date,
      docTitles,
      result.packageDoc.filename,
      state.atp.ccEmail,
      { patientAddress: patientAddrText, strideOfficeAddress: strideAddrText }
    );

    downloadedFilenameTag.textContent = result.packageDoc.filename;
    openModal(attachmentModal);
  });

  openMailDraftBtn.addEventListener('click', () => {
    closeModal(attachmentModal);
    if (pendingMailtoUrl) {
      window.location.href = pendingMailtoUrl;
    }
  });

  closeAttachmentModalBtn.addEventListener('click', () => closeModal(attachmentModal));
  closeAttachmentFooterBtn.addEventListener('click', () => closeModal(attachmentModal));

  // 8. Download PDF Button
  downloadBtn.addEventListener('click', async () => {
    const result = await generateDocuments();
    if (!result) return;

    shareManager.downloadBlob(result.packageDoc.blob, result.packageDoc.filename);
    showToast(`Downloaded ${result.packageDoc.filename}`, 'success');
  });

  // 9. View Stamped PDF
  viewPdfBtn.addEventListener('click', async () => {
    const result = await generateDocuments();
    if (!result) return;

    const pdfUrl = URL.createObjectURL(result.packageDoc.blob);
    pdfViewFrame.src = pdfUrl;
    openModal(pdfViewModal);
  });

  closePdfViewModalBtn.addEventListener('click', () => closeModal(pdfViewModal));
  closePdfViewFooterBtn.addEventListener('click', () => closeModal(pdfViewModal));

  // 10. Next Patient Reset (Clears patient info & signature; preserves ATP & Stride Office)
  newPatientBtn.addEventListener('click', () => {
    if (state.patientName || state.patientAddress.street || !sigPad.isEmpty()) {
      if (!confirm('Start next patient? Unsaved patient info and signature will be cleared.')) return;
    }

    patientNameInput.value = '';
    state.patientName = '';
    patientStreetInput.value = '';
    patientCityInput.value = '';
    patientStateInput.value = 'OH';
    patientZipInput.value = '';
    patientPhoneInput.value = '';
    state.patientAddress = { street: '', city: '', state: 'OH', zip: '' };
    state.patientPhone = '';

    payorNameInput.value = 'United Medicare';
    state.payorName = 'United Medicare';

    sigPad.clear();
    state.date = getTodayFormatted();
    dateInput.value = state.date;

    if (releasingOrgInput) {
      releasingOrgInput.value = 'Primary Care Physician / Medical Records';
      state.releasingOrg = 'Primary Care Physician / Medical Records';
    }

    signerTypeRepToggle.checked = false;
    state.signerType = 'patient';
    repFieldsGroup.classList.add('hidden');
    repNameInput.value = '';
    state.repName = '';
    sigLabel.textContent = 'Sign Below (Patient)';

    state.selectedDocs = new Set(['roi']);
    renderDocCheckboxes();

    viewPdfBtn.classList.add('hidden');
    state.generatedResult = null;

    showToast('Ready for next patient. Stride office address kept.', 'info');
  });

  // 11. Theme Toggle
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    themeToggleBtn.textContent = nextTheme === 'dark' ? '🌙' : '☀️';

    const penColor = nextTheme === 'dark' ? '#ffffff' : '#0a0f18';
    sigPad.options.penColor = penColor;
    fsSigPad.options.penColor = penColor;
    sigPad.redraw();
    fsSigPad.redraw();
  });

  // Modal helpers
  function openModal(modal) { modal.classList.add('active'); }
  function closeModal(modal) { modal.classList.remove('active'); }

  // Toast Helper
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    let icon = 'ℹ';
    if (type === 'success') icon = '✓';
    if (type === 'error') icon = '!';
    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 3500);
  }

  // Register PWA Service Worker for Offline Standalone Support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then((reg) => console.log('[Stride Sign] Offline Service Worker active:', reg.scope))
        .catch((err) => console.warn('[Stride Sign] Service Worker error:', err));
    });
  }

  window.addEventListener('offline', () => {
    showToast('Offline Mode: Signing and PDF generation continue working locally.', 'info');
  });

  window.addEventListener('online', () => {
    showToast('Back Online: Ready to email and share packages.', 'success');
  });

  // Initial Boot
  loadAtpProfile();
  loadStrideOffice();
  renderDocCheckboxes();

  if (!state.atp.email && !window.location.search.includes('autotest=true')) {
    setTimeout(() => openModal(atpModal), 400);
  }

  // Diagnostic Test Mode (?autotest=true)
  if (window.location.search.includes('autotest=true')) {
    console.log('[AUTOTEST] Running automated test for address & signature workflow...');
    state.atp.email = 'tsanders@stridemobility.com';
    state.atp.name = 'Tim Sanders, ATP';
    state.atp.role = 'OT/L, ATP';
    atpDisplayEmail.textContent = state.atp.email;

    patientNameInput.value = 'Jonathon Doe';
    state.patientName = 'Jonathon Doe';
    patientStreetInput.value = '742 Maplewood Ave, Suite 104';
    patientCityInput.value = 'Sandusky';
    patientStateInput.value = 'OH';
    patientZipInput.value = '44870';
    patientPhoneInput.value = '419-555-0192';
    state.patientAddress = {
      street: '742 Maplewood Ave, Suite 104',
      city: 'Sandusky',
      state: 'OH',
      zip: '44870'
    };
    state.patientPhone = '419-555-0192';

    if (releasingOrgInput) {
      releasingOrgInput.value = 'Buckeye Mobility & Rehab Specialists (Ohio)';
      state.releasingOrg = 'Buckeye Mobility & Rehab Specialists (Ohio)';
    }

    state.selectedDocs = new Set([
      'roi',
      'caresource_marketplace',
      'caresource_medicaid',
      'caresource_mycare',
      'rep_medicaid',
      'medical_mutual',
      'abn_k0007'
    ]);
    renderDocCheckboxes();

    sigPad.setStrokes([
      [{ x: 30, y: 50 }, { x: 70, y: 30 }, { x: 100, y: 60 }, { x: 150, y: 40 }],
      [{ x: 160, y: 45 }, { x: 200, y: 55 }, { x: 230, y: 40 }]
    ]);

    setTimeout(async () => {
      try {
        const result = await generateDocuments();
        if (result && result.packageDoc) {
          const testBanner = document.createElement('div');
          testBanner.id = 'autotestResult';
          testBanner.style.cssText = 'position:fixed;top:8px;left:8px;right:8px;background:#10b981;color:#fff;padding:10px;border-radius:6px;font-weight:bold;z-index:9999;text-align:center;font-size:0.85rem;';
          testBanner.textContent = `AUTOTEST PASSED: Generated ${result.individualDocs.length} documents (${result.packageDoc.pageCount} pages, ${result.packageDoc.bytes.length} bytes)`;
          document.body.appendChild(testBanner);
          window.__AUTOTEST_SUCCESS = true;
          window.__AUTOTEST_RESULT = {
            docCount: result.individualDocs.length,
            packagePages: result.packageDoc.pageCount,
            bytes: result.packageDoc.bytes.length
          };
          console.log('[AUTOTEST] PASSED:', window.__AUTOTEST_RESULT);
        }
      } catch (err) {
        console.error('[AUTOTEST] FAILED:', err);
      }
    }, 400);
  }
});
