# AUR-API-002 — Consumer syntax constraints beyond the public local plan

Status: public extension limitation remains; showcase email behavior corrected
in AUR-SHOWCASE-001B. No AUR modification or new runtime type is included.

The portable-ascii-v1 validator intentionally supports bounded whole-input
programs with a restricted repeat instruction. A conventional multi-part email
expression exceeds that grammar. The public ObjectValidationPlan has no
application validator callback for a pair of field-specific syntax checks.
Representing these constraints as successful deferred checks would be misleading.

AUR-SHOWCASE-001B explicitly authorizes stricter consumer contact syntax. The
showcase now adds two bounded predicates for ordinary ASCII email addresses with
a dotted domain and optional international-neutral phone syntax. It projects
their immutable results through public EditorFeedback and existing field contexts,
merges presentation in layout order, and gates submission before the simulated
adapter. The AUR validation result is kept intact; diagnostics show the original
result and the contact feedback separately. No generic validator framework, new
EMAIL/PHONE type, alternate form renderer or transport is introduced.

The previous ability for `pepe` to pass email validation is corrected. The policy
accepts dot/plus local parts and rejects missing @, missing domain dot, invalid
label edges, whitespace and trailing punctuation. This is not a full RFC parser,
mailbox-existence check or telephone-number allocation check; exact supported
syntax and examples are documented in both READMEs.

A future AUR extension hook would need a separate authorized contract, validation
and accessibility review. This consumer does not alter the runtime to supply it.
