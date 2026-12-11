/**
 * Stride Mobility - Document Templates Configuration
 * Defines all 12 official templates (Medical Release ROI, AOR/Rep Forms, and Wheelchair ABNs)
 * with verified PDF coordinate mappings.
 */

window.STRIDE_TEMPLATES = [
  // ==========================================
  // Release Form (ROI)
  // ==========================================
  {
    id: 'roi',
    title: 'Medical Release Form (Initial Wheelchair & Repair ROI)',
    shortTitle: 'Medical Release (Initial & Repair)',
    category: 'Release Form',
    badge: 'ROI Form',
    badgeClass: 'badge-roi',
    icon: '📄',
    description: 'Authorizes medical records release to Stride Mobility for initial wheelchair documentation, delivery, and repairs.',
    cost: null,
    templateFile: 'roi_template.pdf',
    embeddedKey: 'roi_template',
    previewPages: ['roi_template_page_1'],
    defaultSelected: true,
    pdfMapping: {
      type: 'direct_draw',
      patientName: { x: 86, y: 660, size: 10.5, maxWidth: 332 },
      releasingOrg: { x: 78, y: 633, size: 10, maxWidth: 376 },
      receivingAddress: { x: 78, y: 539, size: 9.5, maxWidth: 465 },
      expiration: { mmX: 212, ddX: 243.5, yyyyX: 268.5, y: 297, size: 9.5, yyyySize: 9.0 },
      privacyContact: { x: 76, y: 215, size: 9.5, maxWidth: 196 },
      officeAddress: { x: 293, y: 215, size: 9.5, maxWidth: 262 },
      signature: { x: 78, y: 132.5, width: 315, height: 22 },
      date: { mmX: 456, ddX: 487.5, yyyyX: 522, y: 133, size: 9.5 },
      printedName: { x: 78, y: 93, size: 10.5, maxWidth: 330 },
      repAuthority: { x: 78, y: 53, size: 9.5, maxWidth: 330 }
    }
  },

  // ==========================================
  // AOR / Representative Forms
  // ==========================================
  {
    id: 'caresource_marketplace',
    title: 'CareSource Marketplace AOR Form',
    shortTitle: 'CareSource Marketplace',
    category: 'AOR / Representative Forms',
    badge: 'Marketplace AOR (2p)',
    badgeClass: 'badge-rep',
    icon: '📋',
    description: 'Appointment of Representative (AOR) form for CareSource Marketplace plans.',
    cost: null,
    templateFile: 'Rep Form Caresource Marketplace.pdf',
    embeddedKey: 'caresource_marketplace',
    previewPages: ['caresource_marketplace_page_1', 'caresource_marketplace_page_2'],
    defaultSelected: false,
    pdfMapping: {
      type: 'caresource_marketplace',
      patientAddressBox: { x: 140, y: 420.5, size: 8.5, minSize: 6.2, maxWidth: 144, line1Y: 424.5, line2Y: 417.0 },
      signatureP2: { x: 118, y: 643.5, width: 215, height: 21 }
    }
  },
  {
    id: 'caresource_medicaid',
    title: 'CareSource Ohio Medicaid AOR (ODM 06723)',
    shortTitle: 'CareSource Medicaid',
    category: 'AOR / Representative Forms',
    badge: 'ODM 06723 Rev. 5/17 (2p)',
    badgeClass: 'badge-rep',
    icon: '📋',
    description: 'Designation of Authorized Representative & PHI Authorization for CareSource Ohio Medicaid.',
    cost: null,
    templateFile: 'Rep Form Caresource Medicaid.pdf',
    embeddedKey: 'caresource_medicaid',
    previewPages: ['caresource_medicaid_page_1', 'caresource_medicaid_page_2'],
    defaultSelected: false,
    pdfMapping: {
      type: 'caresource_medicaid',
      signatureP1: { x: 44, y: 151, width: 380, height: 19.5 },
      signatureP2: { x: 52, y: 113, width: 330, height: 24 },
      repAuthorityP2: { x: 316, y: 70, size: 8.5, maxWidth: 245 }
    }
  },
  {
    id: 'caresource_mycare',
    title: 'Medicare & CareSource MyCare AOR (CMS-1696)',
    shortTitle: 'Medicare / CareSource MyCare',
    category: 'AOR / Representative Forms',
    badge: 'CMS-1696 Exp. 2028 (2p)',
    badgeClass: 'badge-rep',
    icon: '⚖️',
    description: 'Official CMS-1696 Appointment of Representative for Medicare and CareSource MyCare Ohio.',
    cost: null,
    templateFile: 'Rep Form Caresource MyCare.pdf',
    embeddedKey: 'caresource_mycare',
    previewPages: ['caresource_mycare_page_1', 'caresource_mycare_page_2'],
    defaultSelected: false,
    pdfMapping: {
      type: 'caresource_mycare',
      signatureP1: { x: 42, y: 484.0, width: 360, height: 16.0 }
    }
  },
  {
    id: 'rep_medicaid',
    title: 'Ohio Medicaid AOR Form (ODM 06723 Rev. 7/2025)',
    shortTitle: 'Ohio Medicaid Rep Form',
    category: 'AOR / Representative Forms',
    badge: 'ODM 06723 Rev. 7/25 (3p)',
    badgeClass: 'badge-rep',
    icon: '🏛️',
    description: 'Ohio Department of Medicaid Designation of Authorized Representative (ODM 06723 Rev. 7/2025).',
    cost: null,
    templateFile: 'Rep Form Medicaid.pdf',
    embeddedKey: 'rep_medicaid',
    previewPages: ['rep_medicaid_page_1', 'rep_medicaid_page_2', 'rep_medicaid_page_3'],
    defaultSelected: false,
    pdfMapping: {
      type: 'rep_medicaid',
      signatureP1: { x: 34, y: 132.5, width: 420, height: 18.5 }
    }
  },
  {
    id: 'medical_mutual',
    title: 'Medical Mutual AOR Form (Appeals & Info)',
    shortTitle: 'Medical Mutual Rep',
    category: 'AOR / Representative Forms',
    badge: 'Medical Mutual (3p)',
    badgeClass: 'badge-rep',
    icon: '🏥',
    description: 'Medical Mutual of Ohio Designation of Authorized Representative for Appeals and Information.',
    cost: null,
    templateFile: 'Rep Form Medical Mutual.pdf',
    embeddedKey: 'medical_mutual',
    previewPages: ['medical_mutual_page_1', 'medical_mutual_page_2', 'medical_mutual_page_3'],
    defaultSelected: false,
    pdfMapping: {
      type: 'medical_mutual',
      signatureP3: { x: 76, y: 344.2, width: 340, height: 13.0 }
    }
  },

  // ==========================================
  // Wheelchair ABNs (6 Models incl. K0007)
  // ==========================================
  {
    id: 'abn_k0862',
    title: 'ABN - K0862 HD Power Wheelchair',
    shortTitle: 'ABN: K0862 HD Power',
    category: 'Wheelchair ABNs',
    badge: '$20,000 Est.',
    badgeClass: 'badge-abn',
    icon: '⚡',
    itemCode: 'K0862',
    itemDesc: 'K0862 HD Power Wheelchair',
    description: 'Advance Beneficiary Notice for heavy duty power wheelchair. Option 1 pre-selected to bill payor.',
    reason: 'Not a covered benefit.  Beneficiary lives in a long term care facility.',
    cost: '20000',
    templateFile: 'abn_k0862.pdf',
    embeddedKey: 'abn_k0862',
    previewPages: ['abn_k0862_page_1'],
    defaultSelected: false,
    pdfMapping: {
      type: 'acroform_and_draw',
      patientFieldName: 'PatientName',
      payorFieldName: 'PayorName',
      dateFieldName: 'Date mmddyyyy',
      strideHeaderBox: { x: 338, y: 724, width: 238, height: 50 },
      signatureCoords: { x: 48, y: 116.5, width: 320, height: 19 }
    }
  },
  {
    id: 'abn_k0861',
    title: 'ABN - K0861 Power Wheelchair',
    shortTitle: 'ABN: K0861 Power',
    category: 'Wheelchair ABNs',
    badge: '$20,000 Est.',
    badgeClass: 'badge-abn',
    icon: '⚡',
    itemCode: 'K0861',
    itemDesc: 'K0861 Power Wheelchair',
    description: 'Advance Beneficiary Notice for standard power wheelchair. Option 1 pre-selected to bill payor.',
    reason: 'Not a covered benefit.  Beneficiary lives in a long term care facility.',
    cost: '20000',
    templateFile: 'abn_k0861.pdf',
    embeddedKey: 'abn_k0861',
    previewPages: ['abn_k0861_page_1'],
    defaultSelected: false,
    pdfMapping: {
      type: 'acroform_and_draw',
      patientFieldName: 'PatientName',
      payorFieldName: 'PayorName',
      dateFieldName: 'Date mmddyyyy',
      strideHeaderBox: { x: 338, y: 724, width: 238, height: 50 },
      signatureCoords: { x: 48, y: 116.5, width: 320, height: 19 }
    }
  },
  {
    id: 'abn_k0863',
    title: 'ABN - K0863 Ultra-HD Power Wheelchair',
    shortTitle: 'ABN: K0863 Ultra-HD',
    category: 'Wheelchair ABNs',
    badge: '$20,000 Est.',
    badgeClass: 'badge-abn',
    icon: '⚡',
    itemCode: 'K0863',
    itemDesc: 'K0863 Ultra-HD Power Wheelchair',
    description: 'Advance Beneficiary Notice for ultra heavy-duty power wheelchair. Option 1 pre-selected to bill payor.',
    reason: 'Not a covered benefit.  Beneficiary lives in a long term care facility.',
    cost: '20000',
    templateFile: 'abn_k0863.pdf',
    embeddedKey: 'abn_k0863',
    previewPages: ['abn_k0863_page_1'],
    defaultSelected: false,
    pdfMapping: {
      type: 'acroform_and_draw',
      patientFieldName: 'PatientName',
      payorFieldName: 'PayorName',
      dateFieldName: 'Date mmddyyyy',
      strideHeaderBox: { x: 338, y: 724, width: 238, height: 50 },
      signatureCoords: { x: 48, y: 116.5, width: 320, height: 19 }
    }
  },
  {
    id: 'abn_k0005',
    title: 'ABN - K0005 Ultralight Manual Wheelchair',
    shortTitle: 'ABN: K0005 Ultralight',
    category: 'Wheelchair ABNs',
    badge: '$10,000 Est.',
    badgeClass: 'badge-abn',
    icon: '🦽',
    itemCode: 'K0005',
    itemDesc: 'K0005 Ultralight Manual Wheelchair',
    description: 'Advance Beneficiary Notice for ultralight manual wheelchair. Option 1 pre-selected to bill payor.',
    reason: 'Not a covered benefit.  Beneficiary lives in a long term care facility.',
    cost: '10000',
    templateFile: 'abn_k0005.pdf',
    embeddedKey: 'abn_k0005',
    previewPages: ['abn_k0005_page_1'],
    defaultSelected: false,
    pdfMapping: {
      type: 'acroform_and_draw',
      patientFieldName: 'PatientName',
      payorFieldName: 'PayorName',
      dateFieldName: 'Date mmddyyyy',
      strideHeaderBox: { x: 338, y: 724, width: 238, height: 50 },
      signatureCoords: { x: 48, y: 116.5, width: 320, height: 19 }
    }
  },
  {
    id: 'abn_k0007',
    title: 'ABN - K0007 Heavy Duty Manual Wheelchair',
    shortTitle: 'ABN: K0007 HD Manual',
    category: 'Wheelchair ABNs',
    badge: '$10,000 Est.',
    badgeClass: 'badge-abn',
    icon: '🦽',
    itemCode: 'K0007',
    itemDesc: 'K0007 Heavy Duty Manual Wheelchair',
    description: 'Advance Beneficiary Notice for heavy duty manual wheelchair. Option 1 pre-selected to bill payor.',
    reason: 'Not a covered benefit.  Beneficiary lives in a long term care facility.',
    cost: '10000',
    templateFile: 'abn_k0007.pdf',
    embeddedKey: 'abn_k0007',
    previewPages: ['abn_k0007_page_1'],
    defaultSelected: false,
    pdfMapping: {
      type: 'acroform_and_draw',
      patientFieldName: 'PatientName',
      payorFieldName: 'PayorName',
      dateFieldName: 'Date mmddyyyy',
      strideHeaderBox: { x: 338, y: 724, width: 238, height: 50 },
      signatureCoords: { x: 48, y: 116.5, width: 320, height: 19 }
    }
  },
  {
    id: 'abn_e1161',
    title: 'ABN - E1161 Tilt-In-Space Wheelchair',
    shortTitle: 'ABN: E1161 Tilt-In-Space',
    category: 'Wheelchair ABNs',
    badge: '$15,000 Est.',
    badgeClass: 'badge-abn',
    icon: '♿',
    itemCode: 'E1161',
    itemDesc: 'E1161 Tilt-In-Space Wheelchair',
    description: 'Advance Beneficiary Notice for tilt-in-space wheelchair. Option 1 pre-selected to bill payor.',
    reason: 'Not a covered benefit.  Beneficiary lives in a long term care facility.',
    cost: '15000',
    templateFile: 'abn_e1161.pdf',
    embeddedKey: 'abn_e1161',
    previewPages: ['abn_e1161_page_1'],
    defaultSelected: false,
    pdfMapping: {
      type: 'acroform_and_draw',
      patientFieldName: 'PatientName',
      payorFieldName: 'PayorName',
      dateFieldName: 'Date mmddyyyy',
      strideHeaderBox: { x: 338, y: 724, width: 238, height: 50 },
      signatureCoords: { x: 48, y: 116.5, width: 320, height: 19 }
    }
  }
];
