/**
 * Stride Mobility - Client-Side PDF Generation Engine
 * Uses pdf-lib to stamp all 12 official templates (Medical Release ROI, CareSource /
 * Medicare / Medicaid / Medical Mutual AOR Forms, and Wheelchair ABNs) with
 * patient addresses, Stride office addresses, and verified signature placements.
 */

class StridePdfGenerator {
  constructor() {
    this.pdfLib = window.PDFLib;
  }

  getDefaultStrideOffice() {
    return {
      name: 'Stride Mobility Group LLC',
      street: '2455 Sawmill Parkway',
      city: 'Huron',
      state: 'OH',
      zip: '44839',
      phone: '419-616-6017',
      fax: '419-754-2692',
      privacyContact: 'Stride Mobility Privacy Officer'
    };
  }

  base64ToUint8Array(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  async loadTemplateBytes(templateDef) {
    if (window.STRIDE_TEMPLATES_DATA && window.STRIDE_TEMPLATES_DATA[templateDef.embeddedKey]) {
      return this.base64ToUint8Array(window.STRIDE_TEMPLATES_DATA[templateDef.embeddedKey]);
    }

    const url = `assets/templates/${encodeURIComponent(templateDef.templateFile)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load template ${templateDef.templateFile}: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    return new Uint8Array(arrayBuffer);
  }

  splitNameParts(fullName) {
    const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return { first: '', middleInitial: '', last: '' };
    if (parts.length === 1) return { first: parts[0], middleInitial: '', last: '' };
    if (parts.length === 2) return { first: parts[0], middleInitial: '', last: parts[1] };
    const last = parts.pop();
    const first = parts.shift();
    const middle = parts.join(' ');
    return { first, middleInitial: middle.charAt(0).toUpperCase(), last };
  }

  parseDateParts(dateStr) {
    if (!dateStr) return { mm: '', dd: '', yyyy: '' };
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const mm = parts[0].padStart(2, '0');
      const dd = parts[1].padStart(2, '0');
      const yyyy = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
      return { mm, dd, yyyy };
    }
    return { mm: '', dd: '', yyyy: dateStr };
  }

  calcExpiration(dateStr) {
    const d = this.parseDateParts(dateStr);
    if (!d.yyyy) return { mm: '12', dd: '08', yyyy: '2027' };
    const curY = parseInt(d.yyyy, 10);
    const nextY = String(isNaN(curY) ? 2027 : (curY < 100 ? curY + 2001 : curY + 1));
    return { mm: d.mm || '01', dd: d.dd || '01', yyyy: nextY };
  }

  parsePhoneDigits(phoneStr) {
    const digits = (phoneStr || '').replace(/\D/g, '');
    const normalized = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
    return {
      raw: normalized,
      area: normalized.slice(0, 3),
      mid: normalized.slice(3, 6),
      last: normalized.slice(6, 10),
      rest7: normalized.slice(3, 10)
    };
  }

  formatCityStateZip(addr) {
    if (!addr) return '';
    const city = (addr.city || '').trim();
    const state = (addr.state || '').trim().toUpperCase();
    const zip = (addr.zip || '').trim();
    const stateZip = [state, zip].filter(Boolean).join(' ');
    if (city && stateZip) return `${city}, ${stateZip}`;
    return city || stateZip;
  }

  formatFullAddress(addr) {
    if (!addr) return '';
    const street = (addr.street || '').trim();
    const csz = this.formatCityStateZip(addr);
    return [street, csz].filter(Boolean).join(', ');
  }

  drawTextFit(page, text, opts) {
    const clean = (text || '').toString().trim();
    if (!clean) return;

    const font = opts.font;
    let size = opts.size || 10;
    const minSize = opts.minSize || 6.5;
    const maxWidth = opts.maxWidth;

    if (maxWidth && font) {
      let width = font.widthOfTextAtSize(clean, size);
      while (width > maxWidth && size > minSize) {
        size -= 0.35;
        width = font.widthOfTextAtSize(clean, size);
      }
    }

    page.drawText(clean, {
      x: opts.x,
      y: opts.y,
      size: size,
      font: font,
      color: opts.color
    });
  }

  removeFieldByName(form, fieldName) {
    if (!form || !fieldName) return;
    try {
      const f = form.getField(fieldName);
      if (f) form.removeField(f);
    } catch (_) {}
  }

  drawSignatureProportional(page, sigImage, targetX, baselineY, maxWidth, maxHeight) {
    if (!sigImage || !page) return;

    const imgWidth = sigImage.width;
    const imgHeight = sigImage.height;
    if (!imgWidth || !imgHeight) return;

    const aspect = imgWidth / imgHeight;

    let drawW = maxWidth;
    let drawH = drawW / aspect;

    if (drawH > maxHeight) {
      drawH = maxHeight;
      drawW = drawH * aspect;
    }

    if (drawW > maxWidth) {
      drawW = maxWidth;
      drawH = drawW / aspect;
    }

    page.drawImage(sigImage, {
      x: targetX,
      y: baselineY,
      width: drawW,
      height: drawH
    });
  }

  /**
   * Generates a single stamped, flattened PDF for a template definition
   */
  async generateDocument(templateDef, sessionData, signaturePngDataUrl) {
    const { PDFDocument, rgb, StandardFonts } = this.pdfLib;

    const templateBytes = await this.loadTemplateBytes(templateDef);
    const pdfDoc = await PDFDocument.load(templateBytes, { ignoreEncryption: true });
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let sigImage = null;
    if (signaturePngDataUrl) {
      sigImage = await pdfDoc.embedPng(signaturePngDataUrl);
    }

    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const secondPage = pages.length > 1 ? pages[1] : null;
    const thirdPage = pages.length > 2 ? pages[2] : null;

    let form = null;
    try {
      form = pdfDoc.getForm();
    } catch (_) {
      form = null;
    }

    const safeSetText = (fieldName, text, maxLenOverride = null) => {
      if (!form) return;
      try {
        const field = form.getTextField(fieldName);
        if (!field) return;
        if (maxLenOverride !== null && typeof field.setMaxLength === 'function') {
          field.setMaxLength(maxLenOverride);
        }
        const val = (text || '').toString();
        const maxLen = typeof field.getMaxLength === 'function' ? field.getMaxLength() : undefined;
        field.setText(maxLen && val.length > maxLen ? val.slice(0, maxLen) : val);
      } catch (_) {}
    };

    const safeCheck = (fieldName) => {
      if (!form) return;
      try {
        const cb = form.getCheckBox(fieldName);
        if (cb) cb.check();
      } catch (_) {}
    };

    const safeUncheck = (fieldName) => {
      if (!form) return;
      try {
        const cb = form.getCheckBox(fieldName);
        if (cb) cb.uncheck();
      } catch (_) {}
    };

    const inkColor = rgb(0.05, 0.05, 0.1);
    const mutedInk = rgb(0.12, 0.12, 0.18);

    const patientName = (sessionData.patientName || '').trim();
    const nameParts = this.splitNameParts(patientName);
    const patientAddr = sessionData.patientAddress || {};
    const patientFullAddr = this.formatFullAddress(patientAddr);
    const patientCsz = this.formatCityStateZip(patientAddr);
    const patientPhone = (sessionData.patientPhone || '').trim();
    const hasPatientAddr = !!(patientAddr.street || patientAddr.city || patientAddr.zip);
    const patientStateVal = hasPatientAddr ? (patientAddr.state || '').trim().toUpperCase() : '';

    const strideOffice = Object.assign(
      this.getDefaultStrideOffice(),
      sessionData.strideOffice || {}
    );
    const strideFullAddr = this.formatFullAddress(strideOffice);
    const strideCsz = this.formatCityStateZip(strideOffice);
    const stridePhone = (strideOffice.phone || '').trim();
    const strideFax = (strideOffice.fax || '').trim();
    const strideName = (strideOffice.name || '').trim() || 'Stride Mobility Group LLC';
    const privacyContact = (strideOffice.privacyContact || '').trim() || 'Stride Mobility Privacy Officer';

    const atpName = (sessionData.atpName && sessionData.atpName.trim()) || 'Stride Mobility Representative';
    const atpRole = (sessionData.atpRole && sessionData.atpRole.trim()) || 'OT/L, ATP';
    const atpEmail = (sessionData.atpEmail && sessionData.atpEmail.trim()) || 'info@stridemobility.com';
    const dp = this.parseDateParts(sessionData.date);

    const printedSignerName = sessionData.signerType === 'representative' && sessionData.repName
      ? `${sessionData.repName} (Rep for ${patientName})`
      : patientName;

    if (templateDef.id === 'roi') {
      // ========================================================
      // 1. Medical Release Form (Initial & Repair ROI)
      // ========================================================
      const map = templateDef.pdfMapping;

      if (patientName) {
        this.drawTextFit(firstPage, patientName.toUpperCase(), {
          x: map.patientName.x,
          y: map.patientName.y,
          size: map.patientName.size,
          maxWidth: map.patientName.maxWidth,
          font: helveticaBold,
          color: inkColor
        });
      }

      const releasing = (sessionData.releasingOrg || '').trim() || 'Primary Care Physician / Medical Records';
      this.drawTextFit(firstPage, releasing, {
        x: map.releasingOrg.x,
        y: map.releasingOrg.y,
        size: map.releasingOrg.size,
        maxWidth: map.releasingOrg.maxWidth,
        font: helveticaFont,
        color: inkColor
      });

      if (strideFullAddr) {
        const receivingParts = [strideFullAddr];
        if (stridePhone) receivingParts.push(`Phone: ${stridePhone}`);
        if (strideFax) receivingParts.push(`Fax: ${strideFax}`);
        this.drawTextFit(firstPage, receivingParts.join('  '), {
          x: map.receivingAddress.x,
          y: map.receivingAddress.y,
          size: map.receivingAddress.size,
          maxWidth: map.receivingAddress.maxWidth,
          font: helveticaFont,
          color: inkColor
        });
      }

      const exp = this.calcExpiration(sessionData.date);
      firstPage.drawText(exp.mm, { x: map.expiration.mmX, y: map.expiration.y, size: map.expiration.size, font: helveticaBold, color: inkColor });
      firstPage.drawText(exp.dd, { x: map.expiration.ddX, y: map.expiration.y, size: map.expiration.size, font: helveticaBold, color: inkColor });
      firstPage.drawText(exp.yyyy, { x: map.expiration.yyyyX, y: map.expiration.y, size: map.expiration.yyyySize || 9.0, font: helveticaBold, color: inkColor });

      this.drawTextFit(firstPage, privacyContact, {
        x: map.privacyContact.x,
        y: map.privacyContact.y,
        size: map.privacyContact.size,
        maxWidth: map.privacyContact.maxWidth,
        font: helveticaFont,
        color: inkColor
      });
      if (strideFullAddr) {
        this.drawTextFit(firstPage, strideFullAddr, {
          x: map.officeAddress.x,
          y: map.officeAddress.y,
          size: map.officeAddress.size,
          maxWidth: map.officeAddress.maxWidth,
          font: helveticaFont,
          color: inkColor
        });
      }

      if (sigImage) {
        this.drawSignatureProportional(firstPage, sigImage, map.signature.x, map.signature.y, map.signature.width, map.signature.height);
      }

      if (sessionData.date && dp.mm && dp.dd) {
        firstPage.drawText(dp.mm, { x: map.date.mmX, y: map.date.y, size: map.date.size, font: helveticaBold, color: inkColor });
        firstPage.drawText(dp.dd, { x: map.date.ddX, y: map.date.y, size: map.date.size, font: helveticaBold, color: inkColor });
        firstPage.drawText(dp.yyyy, { x: map.date.yyyyX, y: map.date.y, size: map.date.size, font: helveticaBold, color: inkColor });
      }

      if (printedSignerName) {
        this.drawTextFit(firstPage, printedSignerName, {
          x: map.printedName.x,
          y: map.printedName.y,
          size: map.printedName.size,
          maxWidth: map.printedName.maxWidth,
          font: helveticaBold,
          color: inkColor
        });
      }

      if (sessionData.signerType === 'representative' && sessionData.repAuthority) {
        this.drawTextFit(firstPage, sessionData.repAuthority, {
          x: map.repAuthority.x,
          y: map.repAuthority.y,
          size: map.repAuthority.size,
          maxWidth: map.repAuthority.maxWidth,
          font: helveticaFont,
          color: mutedInk
        });
      }

    } else if (templateDef.id === 'caresource_marketplace') {
      // ========================================================
      // 3. CareSource Marketplace AOR Form (2 Pages)
      // ========================================================
      const map = templateDef.pdfMapping;

      // Page 1: Uncheck Relative (wrongly checked in template), keep Healthcare Provider checked
      safeUncheck('Check Box5');
      safeCheck('Check Box6');

      safeSetText('Name of person you are appointing as an Authorized Representative', atpName);

      // Stride Office contact info (dynamic)
      safeSetText('Text1', strideFullAddr);
      safeSetText('Text2', stridePhone);
      safeSetText('Text3', atpEmail);
      safeSetText('Text4', strideFax);

      // Covered Person (Patient) info
      safeSetText('Text5', patientName);
      safeSetText('Text6', ''); // Drawn cleanly with auto-fit/wrap after flatten so long addresses never clip in 150pt box
      if (patientPhone) {
        safeSetText('Text7', patientPhone);
      }

      safeSetText('I', patientName);
      safeSetText('Member Name appoint', atpName);

      // Page 2: Dates, Rep Acceptance, POA checkboxes
      if (secondPage) {
        safeSetText('Date', sessionData.date);
        safeSetText('I_1', atpName);
        safeSetText('hereby accept the above appointment I am aan', `Mobility Equipment Supplier / ${atpRole}`);
        safeSetText('Date_1', sessionData.date);

        if (sessionData.signerType === 'representative') {
          const auth = (sessionData.repAuthority || '').toLowerCase();
          if (auth.includes('guardian')) {
            safeCheck('Check Box2');
          } else {
            safeCheck('Check Box1');
          }
        }
      }

      // Remove red SIGN widget on Page 2 before flattening
      this.removeFieldByName(form, 'Signature of Authorized Representative');

      if (form) {
        try { form.flatten(); } catch (_) {}
      }

      // Page 1: Draw Patient Address cleanly inside the Covered Person Mailing Address box (x=137..287, y=416..432)
      if (patientFullAddr) {
        const ab = map.patientAddressBox;
        const singleW = helveticaFont.widthOfTextAtSize(patientFullAddr, ab.size);
        const pStreet = (patientAddr.street || '').trim();
        if (singleW > ab.maxWidth && pStreet && patientCsz) {
          this.drawTextFit(firstPage, pStreet, {
            x: ab.x,
            y: ab.line1Y,
            size: 7.2,
            minSize: 5.5,
            maxWidth: ab.maxWidth,
            font: helveticaFont,
            color: inkColor
          });
          this.drawTextFit(firstPage, patientCsz, {
            x: ab.x,
            y: ab.line2Y,
            size: 7.2,
            minSize: 5.5,
            maxWidth: ab.maxWidth,
            font: helveticaFont,
            color: inkColor
          });
        } else {
          this.drawTextFit(firstPage, patientFullAddr, {
            x: ab.x,
            y: ab.y,
            size: ab.size,
            minSize: ab.minSize,
            maxWidth: ab.maxWidth,
            font: helveticaFont,
            color: inkColor
          });
        }
      }

      // Page 2: Draw Patient/Rep Signature cleanly ON TOP of the signature line (HLINE y=642.0)
      if (secondPage && sigImage) {
        const s = map.signatureP2;
        this.drawSignatureProportional(secondPage, sigImage, s.x, s.y, s.width, s.height);
      }

      // If POA/Rep signed, note relationship neatly next to "*Parent, Guardian, Conservator, Other please specify"
      if (secondPage && sessionData.signerType === 'representative' && sessionData.repName) {
        this.drawTextFit(secondPage, `${sessionData.repName} (${sessionData.repAuthority || 'POA'})`, {
          x: 336,
          y: 613,
          size: 8.5,
          maxWidth: 215,
          font: helveticaFont,
          color: mutedInk
        });
      }

    } else if (templateDef.id === 'caresource_medicaid') {
      // ========================================================
      // 4. CareSource Ohio Medicaid AOR (ODM 06723 Rev. 5/2017, 2 Pages)
      // ========================================================
      const map = templateDef.pdfMapping;

      // Page 1: Patient Info & Address
      safeSetText('Name of ApplicantRecipient', patientName);
      safeSetText('Street Address include Apt', (patientAddr.street || '').trim());
      safeSetText('City', (patientAddr.city || '').trim());
      safeSetText('State', patientStateVal);
      safeSetText('Zip', (patientAddr.zip || '').trim());

      safeSetText('Date or Event', '1 Year from Date of Signature');

      // Page 1: Stride Office & Rep Info (dynamic)
      safeSetText('Name of Representative', atpName);
      safeSetText('Title', atpRole);
      safeSetText('Company', strideName);
      safeSetText('Work Phone', stridePhone);
      safeSetText('Email Address', atpEmail);
      safeSetText('Mailing Address', (strideOffice.street || '').trim());
      safeSetText('City_2', (strideOffice.city || '').trim());
      safeSetText('State_2', (strideOffice.state || '').trim().toUpperCase());
      safeSetText('Zip_2', (strideOffice.zip || '').trim());

      safeCheck('Act on my behalf in all matters with the agency agency includes the County Department of Job and Family');

      // Page 1 Dates & Rep Title
      safeSetText('Text4', sessionData.date);
      safeSetText('Title (if employee of an organization)', atpRole);
      safeSetText('Date (mm/dd/yyyy)', sessionData.date);

      // Page 2: Section 2 PHI Authorization + Patient Address
      if (secondPage) {
        safeSetText('Name of ApplicantRecipient_2', patientName);
        safeSetText('Address', (patientAddr.street || '').trim());
        safeSetText('City_3', (patientAddr.city || '').trim());
        safeSetText('State_3', patientStateVal);
        safeSetText('Zip Code', (patientAddr.zip || '').trim());

        safeSetText('This protected health information may be disclosed', 'All records and information necessary for wheelchair evaluation, authorization, billing and repairs.');
        safeSetText('The information is being released for the following purposes', 'Wheelchair procurement, prior authorization, insurance claim submission and repair services.');
        safeSetText('Date or Event 1', '1 Year from Signature');
      }

      // Strip red SIGN widget icons before flattening
      this.removeFieldByName(form, 'Signature1');
      this.removeFieldByName(form, 'Signature2');
      this.removeFieldByName(form, 'Signature6');

      if (form) {
        try { form.flatten(); } catch (_) {}
      }

      // Draw Page 1 Patient/Rep Signature cleanly inside cell (y=149.3..171.6)
      if (sigImage) {
        const s1 = map.signatureP1;
        this.drawSignatureProportional(firstPage, sigImage, s1.x, s1.y, s1.width, s1.height);
      }

      // Draw Page 2 Patient/Rep Signature cleanly inside cell (y=110.1..139.5)
      if (secondPage && sigImage) {
        const s2 = map.signatureP2;
        this.drawSignatureProportional(secondPage, sigImage, s2.x, s2.y, s2.width, s2.height);
      }

      // If POA/Rep signed, note authority in Page 2 bottom box
      if (secondPage && sessionData.signerType === 'representative' && sessionData.repName) {
        const ra = map.repAuthorityP2;
        this.drawTextFit(secondPage, `${sessionData.repName} - ${sessionData.repAuthority || 'Power of Attorney'}`, {
          x: ra.x,
          y: ra.y,
          size: ra.size,
          maxWidth: ra.maxWidth,
          font: helveticaFont,
          color: inkColor
        });
      }

    } else if (templateDef.id === 'caresource_mycare') {
      // ========================================================
      // 5. Medicare & CareSource MyCare AOR (CMS-1696 Exp. 12/31/2028)
      // ========================================================
      const map = templateDef.pdfMapping;

      // Section 1: Patient Name, Address, Phone (comb boxes) & Date
      safeSetText('Name', patientName);
      safeSetText('Mailing address', (patientAddr.street || '').trim());
      safeSetText('Text5', (patientAddr.city || '').trim());
      safeSetText('State', patientStateVal, 2);
      // Clear broken Section 1 ZIP widget (wrong width/maxlen=4 in CMS PDF) - drawn cleanly per comb box below
      safeSetText('ZIP code', '');

      const pPhone = this.parsePhoneDigits(patientPhone);
      if (pPhone.area) safeSetText('Phone number w', pPhone.area, 3);
      if (pPhone.rest7) safeSetText('i', pPhone.rest7, 7);

      safeSetText('Date s', dp.mm, 2);
      safeSetText('Text4', ''); // Drawn cleanly per 2-digit comb box below
      safeSetText('gned mmddyyyy', dp.yyyy, 4);

      // Section 2: Stride Office & ATP Info (strictly in Section 2 Representative fields only)
      safeSetText('Professional status or relationship to the person in Section 1 attorney relative etc', atpName);
      safeSetText('Text2', `${atpRole} / Mobility Equipment Supplier`);
      safeSetText('Mailing address_2', (strideOffice.street || '').trim());
      safeSetText('Text1', (strideOffice.city || '').trim());
      safeSetText('State_2', (strideOffice.state || '').trim().toUpperCase(), 2);
      safeSetText('undefined', (strideOffice.zip || '').replace(/\D/g, '').slice(0, 5), 5);

      const sPhone = this.parsePhoneDigits(stridePhone);
      if (sPhone.area) safeSetText('Phone number w_2', sPhone.area, 3);
      if (sPhone.mid) safeSetText('i_3', sPhone.mid, 3);
      if (sPhone.last) safeSetText('th area code', sPhone.last, 4);

      const sFax = this.parsePhoneDigits(strideFax);
      if (sFax.area) safeSetText('Fax optional_2', sFax.area, 3);
      if (sFax.mid) safeSetText('undefined_2', sFax.mid, 3);
      if (sFax.last) safeSetText('undefined_3', sFax.last, 4);

      safeSetText('Email optional_2', atpEmail);

      // Leave Representative Signatures in Sections 2, 3, and 4 cleanly blank for Stride employee signing;
      // populate Section 2 & 3 dates cleanly for convenience
      safeSetText('Signature_2', '');
      safeSetText('Date s_2', dp.mm, 2);
      safeSetText('Text3', ''); // Drawn cleanly per 2-digit comb box below
      safeSetText('gned mmddyyyy_2', dp.yyyy, 4);

      safeSetText('Text6', '');
      safeSetText('Date s_3', dp.mm, 2);
      safeSetText('undefined_4', dp.dd, 2);
      safeSetText('gned mmddyyyy_3', dp.yyyy, 4);

      if (form) {
        try { form.flatten(); } catch (_) {}
      }

      // Draw Section 1 Patient ZIP digits centered inside the exact 5 printed comb boxes
      const pZipDigits = (patientAddr.zip || '').replace(/\D/g, '').slice(0, 5);
      const s1ZipCenters = [441.1, 458.4, 475.7, 492.5, 506.9];
      for (let i = 0; i < pZipDigits.length && i < s1ZipCenters.length; i++) {
        const ch = pZipDigits[i];
        const w = helveticaFont.widthOfTextAtSize(ch, 12);
        firstPage.drawText(ch, {
          x: s1ZipCenters[i] - w / 2,
          y: 547.2,
          size: 12,
          font: helveticaFont,
          color: rgb(0, 0, 0)
        });
      }

      // Draw Section 1 & Section 2 Day (DD) digits centered inside their exact 2 comb boxes
      if (dp.dd && dp.dd.length === 2) {
        const dayCenters = [478.9, 494.6];
        [488.2, 229.2].forEach((rowY) => {
          for (let i = 0; i < 2; i++) {
            const ch = dp.dd[i];
            const w = helveticaFont.widthOfTextAtSize(ch, 12);
            firstPage.drawText(ch, {
              x: dayCenters[i] - w / 2,
              y: rowY,
              size: 12,
              font: helveticaFont,
              color: rgb(0, 0, 0)
            });
          }
        });
      }

      // Draw Section 1 Patient/Rep Signature cleanly below "Signature" (y=501.3) and above line (y=482.8)
      if (sigImage) {
        const s1 = map.signatureP1;
        this.drawSignatureProportional(firstPage, sigImage, s1.x, s1.y, s1.width, s1.height);
      }

    } else if (templateDef.id === 'rep_medicaid') {
      // ========================================================
      // 6. Ohio Medicaid AOR Form (ODM 06723 Rev. 7/2025, 3 Pages)
      // ========================================================
      const map = templateDef.pdfMapping;

      // Patient Name & Address
      safeSetText('First Name of ApplicantRecipient', nameParts.first);
      safeSetText('Last Name of ApplicantRecipient', nameParts.last);
      safeSetText('Street Address include Apt', (patientAddr.street || '').trim());
      safeSetText('City', (patientAddr.city || '').trim());
      safeSetText('State', patientStateVal);
      safeSetText('Zip Code', (patientAddr.zip || '').trim());

      safeSetText('This authority lasts until', '1 Year from Date of Signature');

      // Stride Office & Rep Info (dynamic)
      safeSetText('Name of Representative', atpName);
      safeSetText('Title', atpRole);
      safeSetText('Company', strideName);
      safeSetText('Work Phone', stridePhone);
      safeSetText('Email Address', atpEmail);
      safeSetText('Mailing Address', (strideOffice.street || '').trim());
      safeSetText('City_2', (strideOffice.city || '').trim());
      safeSetText('State_2', (strideOffice.state || '').trim().toUpperCase());
      safeSetText('Zip Code_2', (strideOffice.zip || '').trim());

      safeCheck('Act on my behalf in all matters with the agency agency includes the County Department of Job and Family');

      safeSetText('Date', sessionData.date);
      safeSetText('Title if employee of an organization', atpRole);
      safeSetText('Date_2', sessionData.date);

      // Remove red SIGN widgets before flattening
      this.removeFieldByName(form, 'Signature2');
      this.removeFieldByName(form, 'Signature3');

      if (form) {
        try { form.flatten(); } catch (_) {}
      }

      // Draw Patient/Rep Signature cleanly inside cell (y=131.1..152.7)
      if (sigImage) {
        const s1 = map.signatureP1;
        this.drawSignatureProportional(firstPage, sigImage, s1.x, s1.y, s1.width, s1.height);
      }

    } else if (templateDef.id === 'medical_mutual') {
      // ========================================================
      // 7. Medical Mutual AOR Form (X9148-PRV R11.25, 3 Pages)
      // ========================================================
      const map = templateDef.pdfMapping;

      // Page 1: Patient Name, Address & Phone
      safeSetText('First Name', nameParts.first);
      if (nameParts.middleInitial) safeSetText('Middle Initial', nameParts.middleInitial);
      safeSetText('Last Name', nameParts.last);
      safeSetText('Address', patientFullAddr);
      if (patientPhone) safeSetText('Phone Number', patientPhone);

      // Page 1: Stride Office & Rep Info (dynamic)
      safeSetText('Name', `${strideName} / ${atpName}`);
      safeSetText('Relationship', `Mobility Supplier / ${atpRole}`);
      safeSetText('Address2', strideFullAddr);
      safeSetText('Phone Number2', stridePhone);
      safeSetText('Fax', strideFax);
      safeSetText('Provider', strideName);

      // Page 2: All levels of internal appeal and external review
      safeCheck('Check Box4');

      // Page 3: Dates & Printed Names
      if (thirdPage) {
        safeSetText('Date2_es_:date', sessionData.date);
        safeSetText('Printed Name', printedSignerName);
        safeSetText('Authorized Representative Printed Name', atpName);
        safeSetText('Date3_es_:date', sessionData.date);
      }

      if (form) {
        try { form.flatten(); } catch (_) {}
      }

      // Draw "Wheelchair & Repairs" cleanly on Page 1 'Other' box only (avoids shared 'Other' field on Page 2)
      firstPage.drawText('Wheelchair & Repairs', {
        x: 451,
        y: 193,
        size: 8.5,
        font: helveticaFont,
        color: inkColor
      });

      // Page 3: Draw Patient/Rep Signature cleanly below "Signature" (y=357.8) and above bottom line (y=343.7)
      if (thirdPage && sigImage) {
        const s3 = map.signatureP3;
        this.drawSignatureProportional(thirdPage, sigImage, s3.x, s3.y, s3.width, s3.height);
      }

    } else {
      // ========================================================
      // 8. Wheelchair ABN Documents (K0862, K0861, K0863, K0005, K0007, E1161)
      // ========================================================
      try {
        if (!form) form = pdfDoc.getForm();

        safeSetText(templateDef.pdfMapping.patientFieldName || 'PatientName', patientName);
        safeSetText(templateDef.pdfMapping.payorFieldName || 'PayorName', (sessionData.payorName || '').trim() || 'United Medicare');
        safeSetText(templateDef.pdfMapping.dateFieldName || 'Date mmddyyyy', sessionData.date || '');
        safeSetText('Item test service or careRow1', templateDef.itemDesc || '');
        safeSetText('Reason Medicare may not payRow1', templateDef.reason || 'Not a covered benefit.  Beneficiary lives in a long term care facility.');
        safeSetText('Estimated costRow1', templateDef.cost || '');

        // Flatten BEFORE drawing Stride notifier block & signature
        form.flatten();

        // Redraw Top-Right Notifier Block with configured Stride Office Address & Phone
        const hdr = templateDef.pdfMapping.strideHeaderBox || { x: 338, y: 724, width: 238, height: 50 };
        firstPage.drawRectangle({
          x: hdr.x,
          y: hdr.y,
          width: hdr.width,
          height: hdr.height,
          color: rgb(1, 1, 1)
        });

        const abnBlack = rgb(0, 0, 0);
        const singleAddr = [strideOffice.street, strideCsz].filter(Boolean).join('   ');
        const singleAddrW = helveticaBold.widthOfTextAtSize(singleAddr, 10);

        if (singleAddrW <= 228 || !strideOffice.street || !strideCsz) {
          this.drawTextFit(firstPage, strideName, { x: 341.5, y: 760, size: 10.5, maxWidth: 230, font: helveticaBold, color: abnBlack });
          if (singleAddr) {
            this.drawTextFit(firstPage, singleAddr, { x: 341.5, y: 747, size: 10, maxWidth: 230, font: helveticaBold, color: abnBlack });
          }
          if (stridePhone) {
            this.drawTextFit(firstPage, stridePhone, { x: 341.5, y: 734, size: 10, maxWidth: 230, font: helveticaBold, color: abnBlack });
          }
        } else {
          this.drawTextFit(firstPage, strideName, { x: 341.5, y: 761, size: 10, maxWidth: 230, font: helveticaBold, color: abnBlack });
          this.drawTextFit(firstPage, strideOffice.street, { x: 341.5, y: 749, size: 9.5, maxWidth: 230, font: helveticaBold, color: abnBlack });
          this.drawTextFit(firstPage, strideCsz, { x: 341.5, y: 737, size: 9.5, maxWidth: 230, font: helveticaBold, color: abnBlack });
          if (stridePhone) {
            this.drawTextFit(firstPage, stridePhone, { x: 341.5, y: 725.5, size: 9.5, maxWidth: 230, font: helveticaBold, color: abnBlack });
          }
        }

        // Draw Patient/Rep Signature cleanly below "Signature" (y=136.3) and above bottom line (y=114.5)
        if (sigImage) {
          const sCoords = templateDef.pdfMapping.signatureCoords || { x: 48, y: 116.5, width: 320, height: 19 };
          this.drawSignatureProportional(firstPage, sigImage, sCoords.x, sCoords.y, sCoords.width, sCoords.height);
        }

        if (sessionData.signerType === 'representative' && sessionData.repName) {
          this.drawTextFit(firstPage, `Signed by POA/Rep: ${sessionData.repName} (${sessionData.repAuthority || 'Legal Rep'})`, {
            x: 45,
            y: 100,
            size: 8.5,
            maxWidth: 520,
            font: helveticaFont,
            color: rgb(0.2, 0.2, 0.3)
          });
        }
      } catch (err) {
        console.warn('Form fill warning:', err);
      }
    }

    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
  }

  /**
   * Generates all selected documents and creates a single merged package PDF
   */
  async generateAllSelected(selectedTemplateIds, sessionData, signaturePngDataUrl) {
    const { PDFDocument } = this.pdfLib;
    const cleanPatient = (sessionData.patientName || 'Patient').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
    const cleanDate = (sessionData.date || '').replace(/\//g, '-');

    const generatedDocs = [];
    const mergedPdf = await PDFDocument.create();

    for (const tid of selectedTemplateIds) {
      const def = window.STRIDE_TEMPLATES.find((t) => t.id === tid);
      if (!def) continue;

      const pdfBytes = await this.generateDocument(def, sessionData, signaturePngDataUrl);

      let docName = 'Document';
      if (def.id === 'roi') docName = 'Medical_Release_ROI';
      else if (def.id === 'caresource_marketplace') docName = 'CareSource_Marketplace_AOR';
      else if (def.id === 'caresource_medicaid') docName = 'CareSource_Medicaid_AOR';
      else if (def.id === 'caresource_mycare') docName = 'CareSource_MyCare_CMS1696_AOR';
      else if (def.id === 'rep_medicaid') docName = 'Ohio_Medicaid_ODM06723_AOR';
      else if (def.id === 'medical_mutual') docName = 'Medical_Mutual_AOR';
      else if (def.itemCode) docName = `ABN_${def.itemCode}`;
      else docName = `ABN_${def.id}`;

      const filename = `${cleanPatient}_Stride_${docName}.pdf`;
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });

      generatedDocs.push({
        id: def.id,
        title: def.title,
        filename: filename,
        bytes: pdfBytes,
        blob: blob
      });

      const singleDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const copiedPages = await mergedPdf.copyPages(singleDoc, singleDoc.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    let packageDoc = null;
    if (generatedDocs.length > 0) {
      const packageBytes = await mergedPdf.save();
      const packageFilename = `${cleanPatient}_Signed_Documents_${cleanDate}.pdf`;
      const packageBlob = new Blob([packageBytes], { type: 'application/pdf' });
      packageDoc = {
        title: 'Complete Signed Documents Package',
        filename: packageFilename,
        bytes: packageBytes,
        blob: packageBlob,
        pageCount: mergedPdf.getPageCount()
      };
    }

    return {
      individualDocs: generatedDocs,
      packageDoc: packageDoc
    };
  }
}

window.StridePdfGenerator = StridePdfGenerator;
