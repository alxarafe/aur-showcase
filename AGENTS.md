# Working agreement

## Scope and workflow

- Work on small tasks authorized in advance. Preserve the agreed scope and all existing functionality. Do not implement speculative features or generic frameworks ahead of demonstrated need.
- Develop, install dependencies, build and execute tests exclusively through the repository's Docker workflows. Do not require host Node.js, npm or Angular CLI. Do not remove containers, images or volumes belonging to other projects.
- Prefer focused checks during development. Run `./bin/container check`, full `./bin/check` and `./bin/audit` according to the authorized milestone and affected scope. Reuse valid evidence only after checking its source snapshot and coverage. Report failures, skipped checks and remaining limitations; do not silently weaken tests or launch repeated full acceptance cycles.
- Review the complete diff, including new files, and run `git diff --check` before committing. Keep independent corrections separately traceable. Make local commits only for the authorized task after its required checks pass.
- Obtain separate explicit authorization for push, pull request creation, merge, publication and deployment. Do not change dependency declarations, lockfiles, versions, package provenance or AUR pins without separate explicit authorization.
- Keep public and code documentation in English. Preserve fictional fixtures and repository publication hygiene; never include private workstation paths, credentials or real customer data.

## Consumer and runtime boundary

- Showcase is an independent consumer of AUR's installed APF packages. Import only public exports; do not depend on AUR source paths or private implementation details. Do not modify the AUR repository as a side effect of consumer work.
- The application owns data, business rules, authorization, effective permissions, query policy, navigation, persistence, logical layout and independent document lifecycles. AUR owns reusable semantic UI behavior; themes own the representation made available by implemented ports.
- Prefer existing public AUR contracts for standard functionality: forms, field contexts, document editing, lists, detail grids, slots, actions, feedback and formatting. Do not recreate an equivalent standard capability in the consumer without a documented reason. Application-specific HTML, components, CSS and slot content remain legitimate when they serve a genuinely application-owned concern.
- Use read-only forms and contexts for record consultation without creating an editing session solely for display. Keep permitted relation navigation independent of edit permissions. Use declarative actions where the public contract permits; keep action guards, confirmations, routing, save/discard behavior and authorization in the application.
- Preserve stable row and record identities, independent sessions, drafts, view state, focus, feedback and locale/language settings. Keep committed data separate from drafts. Do not replace sessions or reset state merely because the user navigates or changes theme.
- Preserve exact canonical values, including large integers and decimals. Use public formatting APIs for display only. Do not convert exact values to JavaScript Number or use localized text for arithmetic, validation, sorting or persistence.

## Theme and CSS boundaries

- Use documented public presentation ports and tokens; do not add consumer selectors targeting AUR's private DOM, internal classes, or another theme's presentation. Consumer-owned layout, responsive sizing and styles of consumer-owned components are legitimate.
- Register installed official themes unchanged. Consumer presentation and layout must not branch on official theme identifiers, override their renderers or target their specific CSS. Theme selection, registration and verification may refer to theme identities. Fix missing official presentations upstream; isolate consumer presentation extensions in Showcase Custom. Existing documented exceptions are migration debt, not precedents.
- Keep the external Showcase Custom theme as evidence of independent consumer extension. Its own markup and styles may implement public ports; it must not become a dependency of official AUR themes or a replacement for missing runtime contracts.
- Do not treat projecting frames or tokens as proof that every internal visual structure is replaceable. Missing ports are explicit architectural debt, not permission to invent private interfaces. Do not remove an existing workaround that protects usability before an equivalent supported alternative is validated.
- Existing temporary private-selector workarounds and intentional instrumentation must be identified in the task or audit record. Any new exception requires explicit authorization, a narrow scope, reason, limitations, validation and a removal path. Do not extend an existing exception implicitly.

## Testing and review

- Preserve existing functional, unit, browser, exactness, state, focus, error, viewport, accessibility and theme coverage. Adapt tests to public behavior and stable identities instead of requiring a particular private DOM shape; retain dedicated presentation checks for markup, scrolling, responsive layout and visual behavior. Never substitute a weaker assertion merely to pass a refactor.
- Read-only means that editing and mutation are prevented, not that every input element disappears. Test allowed navigation and actions independently of edit restrictions. Check that committed data, drafts and session identity survive related-document navigation.
- Verify language/locale independence, canonical precision, theme fallback and allowed theme configurations. Do not claim full visual or accessibility approval from compilation or automated tests alone.
- At acceptance, inspect source changes, evidence provenance, new files, dependency isolation and publication hygiene. Explicitly identify unresolved architectural findings, temporary exceptions and checks not executed. Keep manual visual review separate from automated acceptance.
