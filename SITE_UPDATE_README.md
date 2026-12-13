# BSLH website interface update — Revision 2

## Deploy to GitHub Pages
1. Download and extract the ZIP. Back up your existing repository or create a Git branch.
2. Copy the contents of the extracted `courses/` folder into your repository's existing `courses/` folder and replace matching files. Do not create `courses/courses/`.
3. Ensure `courses/assets/learning/learning.css`, `learning.js`, and `catalogue.js` are uploaded with the HTML pages.
4. Commit and push to the GitHub Pages branch. Open https://rahatgebt.github.io/courses/ and hard-refresh (Ctrl+Shift+R or Cmd+Shift+R).
5. Check a module, visit the remaining learning sections, and pass its quiz. On the first new graded-module completion the student sees a congratulatory popup with progress, a next-module link, and a review button. A module already completed before this update does not trigger a duplicate celebration.

The `tools/` folder and this README are optional maintenance resources; they do not need to be uploaded to the public website.

## Revision 2 changes
- Removed personal-homepage links on all catalogue and subject pages, and replaced arrow breadcrumbs with a simple All courses / subject hierarchy. Removed decorative link arrows; scientific notation and diagrams are retained.
- Removed certificate promises and the certificate step from the learning path. No certificates are offered. Existing capstone learning activities remain.
- Removed the global Bangla control and motion control from the visible header. Bangla meanings are still available from original glossary controls or a left-aligned glossary button where applicable. Device reduced-motion preferences remain respected by the new animation.
- Added a one-time module completion dialog with short confetti animation, current module title, completed/remaining released-module counts, course progress and next-module or course progress link. The dialog is a learning milestone, not a certificate. A module completes when all tracked learning sections are visited and its original quiz is passed. Orientation is ungraded and does not trigger the celebration.
- Added authorship, independent volunteer-led educational-use terms, rights notice for original material, third-party rights caveat, and feedback email to all 13 catalogue/subject pages and the introduction of all 77 modules. The repeated ONCO attribution footer was removed. The notice does not claim copyright registration or institutional endorsement.
- The original science content and original module scripts are unchanged; the only edited lesson section is the MBIO 101 orientation administrative statement previously promising a course certificate. Other edits are catalogue/subject navigation, administrative copy, and the ONCO footer.

## Progress and limitations
The dashboard shows graded-module completion counts, remaining released modules, and average module progress. Planned Cancer Biology modules are excluded from released-module totals. Existing quiz and progress storage keys are unchanged. Additional completion celebration state uses a separate browser-local key. No login, backend, server-side gradebook or cross-device synchronization is provided. Clearing browser data may reset progress. Visiting a lesson is not evidence of mastery.

## Publishing future modules
1. Place the new module in its existing course subfolder (e.g. `courses/cancer-biology/onco101/onco101-module-04.html`). Update the existing syllabus entry to link to the released file.
2. On a computer with Python 3, install Beautiful Soup once if needed: `python3 -m pip install beautifulsoup4`.
3. From the extracted package's parent folder run `python3 tools/update_learning_index.py courses`. It regenerates `courses/assets/learning/catalogue.js` and adds shared interface references to newly added HTML pages; existing patched files are skipped. The shared script automatically adds the module-introduction notice and completion interface for recognized module formats. Do not add certificate promises or duplicate attribution footers to new pages.
4. Upload the new module, updated subject index and regenerated catalogue asset. A substantially different module template may need an adapter.

## Verification
90 HTML pages were checked against the supplied Revision 1 ZIP; all original module scripts match exactly and all original lesson sections match except the administrative certificate sentence in MBIO 101 orientation. The shared JavaScript passes syntax checking. In-memory Chromium tests verified the catalogue, Molecular Biology, Cell Biology, Cancer Biology and a planned subject landing page, and verified a simulated incomplete-to-complete transition, dismissal and no repeat for ONCO 101 Module 101.01. Other full interactive tests were limited by browser navigation restrictions/timeouts; external resources and live GitHub Pages deployment were not verified. The included preview is an actual screenshot of the in-memory completion test, with simulated saved progress.
