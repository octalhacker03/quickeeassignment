# Thought process

## Design direction
Neo-brutalist, with a joke: a store that sells salvaged space junk. Thick black borders, hard offset shadows, acid-lime and hot-orange on warm cream, Space Grotesk. Products are emoji on flat colour blocks, so there are no image licences, no broken links and no layout shift. The loud look is deliberate on browse and bag, and checkout stays calm: white panels, plain labels, a "mock, nothing charged" note.

## Key decisions
- **No framework.** One hour, five screens. A hash router plus template-string renderers is about 300 lines and deploys with zero config. State, data and view are separate modules, which is the structure the brief asks for.
- **Single source of truth for money.** `totals()` in `state.js` is the only place prices are computed, and every screen calls it. That is how the totals stay identical everywhere.
- **Coupon revalidation.** The coupon is re-checked on every `totals()` call. If the bag drops below the minimum, the coupon is removed and the bag shows a message, so a stale discount can't reach checkout.
- **Delivery fee** is judged on the item subtotal before the coupon, so a coupon never causes a delivery charge to appear at checkout. Free above ₹999 means strictly more than ₹999.
- **Payment validation** is pure (`validate()`), so the Pay button state and the inline errors come from one function. Errors show after blur. Inputs update in place without re-rendering so focus is never lost while typing.
- **Persistence:** bag, coupon and order in localStorage. Card details are held in memory only.
- **Accessibility:** real buttons and labels, visible focus ring, 40-44px tap targets, `aria-pressed` on chips, `role=alert` for errors, dialog role and Esc on the variant sheet, reduced-motion support.

## Trade-offs
- Template strings with a full re-render are simple but don't scale. A real app would use components.
- Emoji art instead of photos: fast and consistent, less realistic.
- The variant sheet doesn't trap focus.
- Only the Pay flow has a failure path.
- No automated tests.

## With more time
Tests for `totals()` and coupon edge cases, focus trap in the sheet, search and wishlist, undo after remove, saved cards, real product images with skeletons, and a Playwright run of the full flow.
