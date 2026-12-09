# Parmeshwar Kumar Mahto — Portfolio

A responsive personal portfolio for **Parmeshwar Kumar Mahto**, an MCA candidate and aspiring software engineer. It presents his background, interests, skills, selected projects, education, and contact links in a single-page experience.

## Highlights

- Responsive layout with a collapsible navigation panel, section search, theme selector, and back-to-top control.
- Multilingual welcome screen with a skippable 20-second introduction.
- Portfolio assistant that answers questions from curated project and profile information. It runs locally in the browser and does not use a generative AI service or require an API key.
- Three.js-powered assistant character using the included GLB model, with a 2D fallback if the 3D libraries cannot load.
- Live page-view counter provided by VisitorBadge. It counts page views, not unique people.
- Resume, social profile, project demo, and source-code links.

## Featured projects

- **Locally** — Privacy-focused browser utilities.
- **Kinetone** — Interactive audio-visual music playground.
- **InvoiceForge** — Client-side invoice creation and export.
- **Smart File Toolkit Pro** — PDF, image, and OCR toolkit.
- **Clinica** — Educational machine-learning comparison project; not for medical diagnosis.
- **Photo QR Studio** — Customizable QR-code generator.

## Built with

- HTML, CSS, and vanilla JavaScript
- Three.js and GLTFLoader, loaded from jsDelivr
- VisitorBadge for the live page-view counter

There is no build step or package installation. An internet connection is needed for the externally hosted Three.js modules and visitor counter.

## Run locally

From the project directory, start a local static server:

```powershell
py -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). If the `py` command is unavailable, try `python -m http.server 8000` or use the VS Code Live Server extension.

## Project structure

```text
.
├── assets/
│   └── cozy-villager-blacksmith.glb
├── favicon.svg
├── index.html
├── README.md
├── Resume_Parmeshwar16.pdf
├── script.js
└── styles.css
```

## Deploy with GitHub Pages

1. Push the project files to the root of a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the default branch and the `/(root)` folder, then save.
4. Open the published URL shown in the Pages settings.

The site uses relative paths for its local files, so keep `index.html`, `styles.css`, `script.js`, `favicon.svg`, the resume, and the `assets/` directory together at the published root.

## Updating the site

- Update portfolio text, project details, and links in `index.html`.
- Adjust layout and visual styling in `styles.css`.
- Update welcome, assistant, navigation, and visitor-counter behavior in `script.js`.
- Replace `Resume_Parmeshwar16.pdf` with the updated resume using the same filename, or update its link in `index.html` if the filename changes.
- To use a different VisitorBadge counter, update both its `data-counter-path` and status-link path in `index.html`.
