# Creating fictional customers and orders

The customer and order lists expose new-record actions through the public AUR list action contract. The existing editor definitions, validation plans, feedback, collections and save simulations are reused.

| Operation | Administrator | User |
| --- | --- | --- |
| New customer | Yes | No |
| New order | Yes | Yes |
| Edit order status, remove lines, execute administrative order actions | Yes | No |

A new customer starts with an allocated code, active status, zero credit and empty name and contact fields. An order starts with an allocated number, the existing example customer, draft status and one example line. Dates are fixed fictional demo values. Application identities are independent of editable codes and order numbers; the simulation does not enforce uniqueness of those editable business labels.

There is one outstanding new draft of each kind per signed-in demonstration session. Returning to the list preserves that draft, and selecting the new-record action again resumes it. Required and contact validation, exact decimal validation, rejected simulated submissions and save locks work as in the original editors. No list entry is added until AUR applies an accepted submission. New customers then become eligible order choices. Accepted records can be reopened by their stable list identity; their own sessions, view state and row keys are retained independently of the original examples. Orders do not inherit deliveries or invoices from PED-001.

Confirming discard of an unsaved new record retires its identity without appending anything. Cancelling leaves the draft unchanged. A later new record receives a new identity, even after a discard. Discarding changes to an already accepted record instead restores its own committed state. Save completion is correlated with the session that submitted rather than whichever editor is currently open. Logout/reload destroys this entire fictional business workspace, including committed demo additions and unsaved or pending work.

The simulation is not an authentication backend, production authorization model or persistent database. There are no changes to AUR, package pins or official themes.
