# External list presentations (CONFORMANCE-001G3B4B1)

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

Showcase Custom supplies the `listQuery`, `listPagination` and `listGridBody`
ports. Its query panel projects the runtime-owned controls once, and its
pagination displays only the effective labels, summary and availability from
AUR. The table owns its native markup and rendering of the supplied display
model. It never interprets canonical values, computes pages, sorts records,
keeps a second selection store or issues application commands directly.

The body forwards the four public intent kinds and reconciles native checkbox
state using the controlled selection reader. Opaque keys are matched as data;
the consumer-owned `data-row-key` marker deliberately maintains the existing
QA adapter without establishing a dependency on another theme's DOM. Native
row, checkbox, activation and scroll-region focus are represented through the
public focus contract. The tests exercise selection, range and keyboard step,
query changes, paging, empty results and focus across actual theme replacement.

The three detail grid ports remain fallback implementations until G3B4B2.
Manual visual review and full acceptance are not part of this unit.
