# Mobile App & Partner Database Foundation

## Business decisions
- Account identity is shared: one Supabase Auth user can be a customer, a jamaah, and an approved partner without creating duplicate accounts.
- Partner enrollment requires admin approval.
- Referral attribution is direct/single-level. A partner can be recorded as the direct sponsor of an acquired member or customer; there is no recursive upline commission.
- Commission is tiered. Tier thresholds and rates are intentionally not seeded until the company confirms the actual targets and values.

## Current database foundation
| Table | Purpose |
| --- | --- |
| `profiles` | User profile data linked 1:1 to `auth.users`. |
| `partner_applications` | Partner application, referred-by code, review status, reviewer and notes. |
| `partners` | Approved partner account, unique referral code, direct sponsor, and account status. |
| `partner_tiers` | Admin-configurable sales thresholds and percentage/fixed commission settings. |
| `customer_orders` | Package order, customer, partner attribution, immutable package snapshot, and payment/order status. |
| `partner_commission_ledger` | Commission snapshots by partner and order, including tier, calculation basis, amount, and payout state. |

## Access rules
- Anonymous users have no grants on the new tables.
- Every new table has RLS enabled.
- Users can create/read/update only their own profile.
- Users can submit and read their own partner application. Admin review is required before a row is provisioned in `partners`.
- Active partners can read active tier configuration and their own partner record.
- Customers can read their own orders; the attributed partner can read orders attributed to that partner.
- Partners can read only their own commission ledger.
- Admin operations are guarded by the existing admin role helper.
- Order creation, payment updates, commission calculation, approval, and payout must be performed by trusted server-side workflows, not by a public/mobile client.

## Commission lifecycle
1. A customer order is created with an optional direct partner attribution.
2. Payment and order completion are verified by the trusted backend.
3. The backend selects the applicable active tier for the partner and calculates commission.
4. The ledger stores a snapshot of the tier type/value and calculation basis so later tier changes do not rewrite historical commissions.
5. Admin/Finance reviews the ledger and moves it through approved, payable, and paid states. Refunds/cancellations must reverse or adjust the ledger with an auditable record.

The current schema provides the ledger foundation; the calculation and payout workflow is not yet enabled.

## Next implementation phases
1. Connect Expo to Supabase Auth using secure session storage and add sign-up, sign-in, and recovery screens.
2. Add profile onboarding and partner application submission.
3. Add an admin-only partner approval workflow that provisions the partner row and resolves a valid referral code to one direct sponsor.
4. Add authenticated server-side order APIs, payment verification, and immutable partner attribution.
5. Add tier evaluation, commission ledger generation, finance review, and payout.
6. Add the separate jamaah entitlement and departure/group access model. Jamaah records remain private and must never be exposed to anonymous users.
7. Add partner missions, challenges, achievements, learning content, training progress, leaderboard, and support tickets as separate modules.

## Important implementation constraints
- Do not use editable user metadata as an authorization source.
- Never put a Supabase service-role/secret key in Expo or browser code.
- Do not grant direct client write access to order, commission, payment, or approval tables.
- Do not calculate indirect/upline commission under the selected single-level model.
- Do not seed example commission rates or targets as if they were company-approved values.
