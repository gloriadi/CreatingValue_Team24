# Requirements

What the site must do, written so that someone else can check it. Each requirement expresses a need of
your users, and has a check that passes or fails on the live site. Fill in the results at the end of
the project, on the live site.

| Id | Requirement | Serves | Check | Result |
| --- | --- | --- | --- | --- |
| R1 | A user can reserve a product in an available size for a collection day, and gets a confirmation. | Reserve a product (primary task) | On a product page, choose a size, a day, a made-up name and e-mail, and press **Reserve**: a confirmation shows the product, size and day. | Not yet |
| R2 | If a size is out of stock, it cannot be reserved. | Reserve a product (primary task) | Try to reserve an out-of-stock size: the page says it is not available and no reservation is saved. | Not yet |
| R3 | If the form is incomplete, nothing is saved and the user sees what to fix. | Reserve a product (primary task) | Press **Reserve** with the name empty: a message asks for the name and no reservation is saved. | Not yet |
| R4 | Staff can see every reservation on the editing screen. | Reserve a product (the store's need) | Make a reservation, then open the reservations in `/admin`: it is listed with product, size, day and name. | Not yet |
| R5 | A user can filter products by category, size and price. | Find and explore products (secondary task) | On the catalogue page, choose a category, a size and a maximum price: only matching products are shown. | Not yet |
| R6 | Each product page shows its price and available sizes. | Find and explore products (secondary task) | Open any product: its page shows the price and which sizes are in stock. | Not yet |

How to write a good check: name the page, the action and the exact result. For example:
"On `/workshops`, choose the topic Brakes and gears and the level Beginner, then **Apply filters**:
exactly one workshop is listed."

A result is never just "done". "Not yet: the list is right, but the shared link loses the level
filter" tells the next reader exactly what to fix. Which requirement matters most goes into the ranking
of the two tasks in `docs/brief.md`, not here.
