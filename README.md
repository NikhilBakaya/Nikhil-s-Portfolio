# Nikhil Bakaya — Vintage Field Notes Portfolio

A responsive, self-contained portfolio with an antique-paper and compass aesthetic. No packages, servers or build step are required.

## Open in VS Code
1. Extract the ZIP and open the `nikhil-portfolio-vintage` folder in VS Code.
2. Open `index.html` in a browser (or use the Live Server VS Code extension).
3. Edit the files, save, and refresh the browser. The site also works from a static hosting provider such as GitHub Pages.

## Atlas, the flying guide
Use the **Atlas / Your Guide** button in the lower-right corner and choose a destination. Atlas flies as the page scrolls. Regular in-page navigation links show the flight too. Atlas is a navigation helper, not an AI chatbot. The system cursor is used: there is no custom circular cursor. The flight is skipped when animations are paused or your device requests reduced motion. On narrow screens the guide sits in the corner; close its menu to dismiss the menu.

Other features include the moving status text, color-theme and motion switches, a small interactive demo terminal (not a real shell), project filters and project-details dialogs, and quick navigation (Ctrl/Cmd + K).

## Customize
- `index.html`: Update the biography, projects, contact address, and certificate details. Search for `TODO` comments for places to add missing details, project repository URLs, social links and education/experience information. Review the existing GitHub URL and project links before publishing. The project artwork is conceptual, not screenshots.
- `script.js`: Edit the `phrases` list for moving text, and `commands` for terminal responses. Keep them in sync with the content in the HTML.
- `style.css`: The vintage theme overrides are near the bottom under `VINTAGE FIELD NOTES`.
- The email links open the visitor's email application; they do not send messages directly.

Tested with mobile and desktop layouts. JavaScript enables the optional interactions; the content remains accessible without it.
