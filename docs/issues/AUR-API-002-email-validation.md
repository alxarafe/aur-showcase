# AUR-API-002 — Full email syntax is outside the current local pattern subset

Status: observed boundary; separate follow-up only, not a release blocker here.

The portable-ascii-v1 public validator intentionally supports bounded whole-input
programs with a restricted repeat instruction. A conventional multi-part email
regular expression exceeds that grammar and is deferred; no authoritative checker
exists in this showcase. Treating a deferred check as successful local validation
would be misleading.

The Clientes definition therefore uses only the supported anchored ASCII
allowlist and length bounds. It rejects forbidden characters and empty/overlong
text, but strings without an @ can pass. The field help and both READMEs explicitly
state this limitation. No JavaScript email regex, Angular alternate validator or
server imitation is introduced. A future separately authorized AUR capability or
consumer-owned authoritative validation integration needs its own contract and
tests; a real mailbox/deliverability check remains outside local validation.
