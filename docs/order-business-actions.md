# Non-CRUD business actions — independent consumer integration

The order workspace demonstrates a header credit lookup and a keyed line catalogue-price lookup through installed public AUR packages. Both operations resolve only declared parameters from the current `DocumentSession`; the row action combines an absolute header binding and a row-relative article binding. The local simulated backend reads fictional catalogue data. It does not execute HTTP or save a document.

The credit response is presented using `AurFormattedValue`. The price response is validated and applied through `applyDocumentCollectionIntent` to the originating stable row, preserving exact values, the original document, other rows and the normal save lifecycle. Pending requests prevent duplicate dispatch. Edits, row removal, session locks and replacement of the originating route invalidate a late response. A blocked request does not dispatch. No official theme is modified and no application-specific behavior is added to AUR.

The header and line examples passed the independent installed APF review (44 unit tests and 18 browser cases across desktop and mobile). The subsequent increment demonstrates a list-wide clear-selection action, a multiple-selection total over committed orders including keys on other pages, and keyed row actions for related-record navigation. The selected total uses the committed store and exact arithmetic, not displayed cells or the open draft. A changed or incomplete selection is rejected without a partial result. Related navigation is permitted from read-only records, rechecks relation membership, and retains the original editing session and view. Ordinary record activation remains available.

## Focalized acceptance (13 December 2026)

The corrected consumer candidate passed 47 unit tests and 22 browser cases (11 desktop and 11 mobile), with seven installed APF archives and no private source imports. The initial browser run passed 20 cases; both failures were in the same related-navigation locator. A test-only correction passed both remaining cases. The final JSON browser report covers only those two cases; the earlier log records the other 20. The verified AUR source fingerprint was `ab3a10de3c28ebb5e8de19187ee740d4d83478339111c135d64c64cab55de9c1`. The clean integration commit and its package inventory are isolated test provenance, not a published release or a permanent Showcase pin.

The cumulative integration checkout also contained independent FINAL-001A changes. Keep those changes separately traceable; the evidence is for the combined checkout and does not establish standalone acceptance of FINAL-001A or of the action changes on another source snapshot.

## Remaining acceptance and scope

Complete Showcase regression checks, explicit new-action scenarios in each official theme and Showcase Custom, and manual visual/accessibility review remain separate gates. List row actions currently appear in labelled groups outside the list body; inline placement remains an AUR capability gap, not an invitation to override official themes. Automatic, mixed and manual pages, including login, simulated logout, About and safe password entry, remain tracked in AUR's manual-page composition register. These are not added as part of this action example.

The simulated operations do not implement a general backend response protocol, production authorization or the future ARP adapter. Actual persistence remains with the existing save lifecycle.
