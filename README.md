# Stride Sign - Mobile ATP Patient Signature App

A mobile-first, 100% client-side HTML/JS Progressive Web App (PWA) for **Stride Mobility** Assistive Technology Professionals (ATPs) to capture patient signatures in the field, fill patient and Stride office addresses across all forms, and email or save flattened signed PDFs ready for **Brightree** upload.

---

## Supported Official Forms (All 12 Embedded Offline)

### Release Form (1)
1. **Medical Release Form - Initial & Repair (ROI)** (`roi_template.pdf`)
   - General initial wheelchair documentation, delivery, and repair ROI with dynamic Stride receiving & revocation addresses.

### AOR / Representative Forms (5)
All AOR forms keep **Patient / Covered Person / Applicant** fields strictly separated from **Stride / Representative** fields, and leave Representative signature boxes blank for Stride employee signing:
2. **CareSource Marketplace AOR** (`Rep Form Caresource Marketplace.pdf`, 2 pages)
3. **CareSource Ohio Medicaid AOR — ODM 06723 Rev. 5/2017** (`Rep Form Caresource Medicaid.pdf`, 2 pages including Section 2 PHI Authorization)
4. **Medicare & CareSource MyCare AOR — CMS-1696 Exp. 12/31/2028** (`Rep Form Caresource MyCare.pdf`, 2 pages)
5. **Ohio Medicaid AOR — ODM 06723 Rev. 7/2025** (`Rep Form Medicaid.pdf`, 3 pages)
6. **Medical Mutual AOR — X9148-PRV** (`Rep Form Medical Mutual.pdf`, 3 pages)

### Wheelchair ABNs (6)
All ABNs dynamically populate Patient Name, editable Payor Name (default `United Medicare`), dynamic top-right **Stride Office Name, Address & Phone**, Item/Reason/Cost table, Signature, Date, and POA/Rep note:
7. **ABN - K0862 HD Power Wheelchair** (`$20,000` Est.)
8. **ABN - K0861 Power Wheelchair** (`$20,000` Est.)
9. **ABN - K0863 Ultra-HD Power Wheelchair** (`$20,000` Est.)
10. **ABN - K0005 Ultralight Manual Wheelchair** (`$10,000` Est.)
11. **ABN - K0007 Heavy Duty Manual Wheelchair** (`$10,000` Est.)
12. **ABN - E1161 Tilt-In-Space Wheelchair** (`$15,000` Est.)

---

## Deploy to GitHub Pages

1. Go to https://github.com/new, create a **Public** repository (e.g. `stride-sign`).
2. Upload **everything inside** this folder (`index.html`, `manifest.json`, `sw.js`, `css/`, `js/`, `assets/`) to the repository root.
3. Open your repository's **Settings -> Pages** tab.
4. Set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
5. Open `https://<your-username>.github.io/<repo-name>/` on your phone or tablet and tap **Add to Home Screen**.
