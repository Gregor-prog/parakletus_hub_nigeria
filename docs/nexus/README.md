# Nexus and Data Room

Two separate surfaces in one app. Keep confidential figures out of this repository: it is public.

| | Nexus | Data Room |
|---|---|---|
| For | Management | Invited investors |
| Address | `admin.<domain>/nexus` | `dataroom.<domain>` |
| Access | Admin session **and** a `NEXUS_ACCESS` grant | Personal link, 24 hours by default |
| Shows | Milestones, reconciled finance, source health | One approved snapshot |
| Code | `app/admin/(console)/nexus`, `lib/nexus` | `app/dataroom`, `lib/dataroom` |

The Data Room never reads Nexus data. Executives create links at `admin.<domain>/dataroom-access`.

## Architecture

The existing Next.js app, console design and session are reused. There is no new database or worker.
Nexus reads two CSV exports on each visit, validates and de-duplicates them, and applies the rules in
`lib/nexus/rules.ts`. If a read fails, it keeps the last good copy held in that server's memory and
marks it stale or failed. That copy is lost on restart; Phase 2 needs durable storage.

## Milestones CSV

`source_id, brand, product, title, owner, target_date, stage, blocker, completed_on, evidence_url, issue_ref, deploy_ref, updated_at, verification`

- `brand`: `paralearn`, `penpal-etta`, `publishing`, `trca`, `gsi` or `ijsds`
- `stage`: `planned`, `in_progress`, `blocked`, `done` or `cancelled`
- `done` without `evidence_url` is shown as "Done (no evidence)" and is not counted as done

## Finance CSV

`source_id, entity, brand, kind, amount_minor, currency, reference, occurred_on, gateway_status, fees_minor, refund_minor, refund_state, payout_ref, bank_matched, bank_amount_minor, settled_on, owner, updated_at, verification, evidence_url`

- `kind`: `receipt`, `expense`, `opening`, `receivable` or `forecast`
- Amounts are whole numbers in minor units: ₦1,500.00 is `150000`
- No payer names or contact details

Rules:

1. A receipt is settled only when its payout is matched to a bank credit of the expected net amount. A match with no `bank_amount_minor` goes to review.
2. Failed and abandoned payments never count as cash.
3. The same `source_id` counts once; the latest `updated_at` wins.
4. Currencies are never added together.
5. IJSDS is left out of company totals unless `NEXUS_IJSDS_APPROVED=1`.

Dates are `YYYY-MM-DD`. Rows that fail validation are rejected and counted in Sources & Sync.
A file with missing columns or no rows is refused, and the last good import stays.
A register nobody has edited for 7 days, or a finance file for 14, is marked stale even if it was read today.

## Roles

| Role | Overview | Milestones | Finance | Sources | Data Room links |
|---|---|---|---|---|---|
| Admin with no grant | No | No | No | No | No |
| Viewer | No cash figures | Own brands | No | Yes | No |
| Finance | Yes | Own brands | Own brands | Yes | No |
| Executive | Yes | Own brands | Own brands | Yes | Yes |

## The Data Room page

One canvas draws every student as a dot and rearranges them as the page scrolls (`app/dataroom/_components/dots.tsx`).
Scenes are the `[data-s]` sections in `page.tsx`, in the same order as the lists in `dots.tsx`.
The counts come from the snapshot, so three figures need a `key`: `schools`, `students` and `teachers`.
Report cards in `public/dataroom` are specimens with invented pupils. Never use a real one.

## Company papers

Certificates, letters, reports and registration numbers live in a private content folder, never in this repository:

```
content.json   the approved snapshot
files/         the papers: small letters, numbers and dashes, ending in .pdf, .jpg or .png
```

`DATAROOM_SNAPSHOT_URL` points at `content.json`; papers are read from `files/` beside it with the same token.
A change to `content.json` reaches investors within about five minutes, with no redeploy.

- Each paper opens at `/papers/<name>`, which checks the investor's link on every request and logs `dataroom.paper`.
- **Locked is the default.** A paper or registration number opens for every link only with `"access": "everyone"`. The rest need a link made with "Can open company papers".
- `"featured": true` with a `preview` picture puts a paper in the Recognition section.
- `updates` is a dated list shown under Progress. The page shows the newest four.
- An opened PDF can be saved, and carries no watermark. Ending a link stops new openings, not saved copies.
- If the private store can't be reached, a server keeps the last approved copy for up to a day. If the snapshot is removed, investors stop seeing it.

Check a folder with `node scripts/dataroom-check.mjs <folder>`. Preview it with `DATAROOM_LOCAL_DIR=<folder> pnpm dev`.

## Runbook

- **Settings:** see `.env.example`. A change takes effect after a redeploy.
- **Remove someone from Nexus:** delete their entry from `NEXUS_ACCESS`.
- **End one investor link:** add its ID to `DATAROOM_REVOKED`.
- **End every link:** set `DATAROOM_NOT_BEFORE` to the current time, or change `DATAROOM_INVITE_SECRET`.
- **Change what investors see:** update the approved snapshot. Its shape is the `Snapshot` type in `lib/dataroom/snapshot.ts`. It needs `approvedBy`. Without a valid one, the live site shows investors no content and no links can be created.
- **Check the page yourself:** at `admin.<domain>/dataroom-access`, an executive can create a test link. It opens the public sample when no approved snapshot is loaded, says "Test copy" on the page and lasts 24 hours at most. Investor links stay blocked until a snapshot is approved.
- **Tests:** `pnpm test`
