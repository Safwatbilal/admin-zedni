حط# Prices, discounts, ads and exam date: scenarios for the backend

**For:** the Zedni backend team. **Status:** the admin console and the student app are built against the contracts below; none of these endpoints exist yet. Please read the scenarios, then answer the **open questions** at the end. Where you see a better way, say so: the contracts are proposals, not final.

Detailed contracts:

| file | what |
|---|---|
| `backend-prices.md` | subject and bundle prices (**needed first, 9th grade**) |
| `backend-discounts.md` | discounts, and the student endpoint `GET /subjects/` |
| `backend-ads.md` | home-screen ads, normal and discount, card or HTML design |
| `backend-exam-dates.md` | the exam countdown date |

## 1. The four things the admin manages

1. **Prices.** A price for each subject of a grade, and a bundle price (all subjects of the grade at once). Whole SYP.
2. **Discounts.** A discount lowers prices for a while. The admin chooses:
   - **on what:** some subjects, or all subjects of the grade;
   - **how much:** a **percent** (same % on every covered subject), or an **amount** in SYP typed per subject (never more than that subject's price);
   - **until when:** a **date**, or a **number of students** (e.g. the first 100 subscriptions). One or the other, never both;
   - optionally a start date, and an on/off switch.
3. **Ads.** The carousel at the top of the student home screen. Two types:
   - **normal ad** (news, offer, new, event): has an end date (required);
   - **discount ad:** linked to one discount, shows its numbers, lives exactly as long as the discount.

   The **look** is separate from the type: **any** ad, normal or discount, is shown either as the app's ready card (the default) or as **HTML + Tailwind** written by the admin (see scenario 11). The editor shows a phone-size preview of the ad next to the form either way. A tap on an ad does one thing, its **target**: open the subscribe sheet, a subject, a lesson, an in-app page, or an outside link.
4. **Exam date.** Per grade, the date the home countdown counts to, flagged *approximate* until the ministry announces it.

Nothing here needs a new app release: the app reads everything at runtime.

## 2. What the student app calls

| endpoint | when | used for |
|---|---|---|
| `GET /subjects/?grade=` | home, subject page, subscribe sheet; refreshed every 5 min | price of each subject + running discount |
| `GET /ads/?grade=` | home; refreshed every 5 min | the carousel |
| `GET /exam-dates/` | home, account; refreshed every 30 min | the countdown |

The app keeps the last answer of each on the device, so it shows something at once and offline. If a call fails and nothing is saved, it falls back to the old fixed values (25,000 a subject, 150,000 the bundle, 1 June 08:00, no discount, no ads).

## 3. Scenarios

Each scenario: what the admin does → what the student sees → what the backend does.

### Prices

**S1. No discount.** Math 25,000.
→ The student sees «25,000 ل.س».
→ `GET /subjects/` returns `"discount": null` for every subject.

**S2. The admin changes a price.** Math 25,000 → 30,000.
→ Within 5 minutes every student sees 30,000, including in the subscribe sheet and the WhatsApp message it prepares.
→ Running discounts are worked out again from the new price (S8).

### Discounts

**S3. Percent, one subject, until a date.** 30% off math until 31 Dec 23:59.
→ Math shows «17,500» next to ~~25,000~~ and a «−30%» chip. The subscribe sheet totals with 17,500.
→ `finalPrice = floor(25,000 × 0.7 / 500) × 500 = 17,500` (always rounded **down** to 500). After 23:59 the discount is gone: `discount: null`. The app also stops showing it at `endsAt` by itself, even before the next refresh.

**S4. Amount, several subjects, first 100 students.** Math −7,500, science −5,000.
→ Math «17,500» ~~25,000~~ «−7,500»; science «20,000» ~~25,000~~ «−5,000».
→ `remaining = 100 − used`. Each subscription sold at this discount adds 1 to `used` (when exactly, at code creation or at activation: Q3). At 100 the discount stops **at once** for everyone.

**S5. All subjects.**
- **Percent** on all subjects also lowers the **bundle** by the same percent.
- **Amount** on all subjects lowers each subject; the bundle stays as it is (an amount is per subject, there is no single amount for the bundle).

**S6. Two discounts on the same subject at the same time.** E.g. 20% on all subjects and −7,500 on math.
→ The student sees **one** price: the lower one.
→ For each subject, pick the running discount with the lowest `finalPrice`. Discounts never add up.

**S7. Scheduled discount.** Starts 20 Dec.
→ Before 20 Dec nothing changes; from 20 Dec it applies.
→ A discount is **running** when: `active`, now ≥ `startsAt` (if set), and not ended (now < `endsAt`, or `used < maxUses`).

**S8. A price changes while a discount runs.**
- **Percent:** worked out again from the new price.
- **Amount:** stays the same. If the new price is **below** the amount, the subject costs **0**, never a negative price. The admin form refuses an amount above the price when saving, and the backend should too (`fields.amounts = "discounts.errors.overPrice"`).

**S9. The admin switches a discount off, or deletes it.**
→ Prices go back to normal, and its discount ads disappear, within 5 minutes.

### Ads

**S10. Normal ad.** «امتحان تجريبي السبت», for 9th grade, from 18 Dec to 21 Dec, tap opens /exams.
→ 9th graders see it in the carousel between those dates, in the admin's order.
→ `GET /ads/?grade=ninth` returns only published ads whose window contains now, for that grade or for all grades, sorted by `order`.

**S11. Custom look (HTML), for any ad.** Not a third type of ad: a normal or a discount ad can have it instead of the default card. The admin writes the ad's look in HTML with Tailwind classes, watching the preview beside the code. The console turns the classes into CSS at save time and sends `html` + `css`.
→ The app paints it in an isolated box. Scripts, forms and event handlers are stripped. **Buttons and links inside are visual only:** a tap anywhere, the button included, does the ad's one target.
→ For the backend, `html` and `css` are **opaque strings**: store and return them as they are, with no escaping or cleaning. Limits: `html` ≤ 20,000 chars, `css` ≤ 200,000.

**S12. Discount ad.**
- Linked to the discount of S3 (30% on math, until a date): the card shows «30%» and «بقيت 3 أيام».
- Linked to the discount of S4 (amounts, first 100): the card shows the discount and «بقي 63 مكاناً».

→ The ad shows only while the discount runs and disappears when it ends (by date, by count, switched off, or deleted).
→ The backend returns a discount ad only while its discount runs, with the discount's live numbers in it (see Q1).

**S13. A student who already owns what a discount covers.** They bought math and science at full price last week, and now a discount on math + science starts.
→ They **don't** see that discount ad. Showing it would only remind them they paid more. If they own only some of the covered subjects, they still see it, because it helps with the rest.
→ The app does this itself. It needs the discount's subjects in the ad (`allSubjects` / `subjects`, see Q1).
Same rule already applies to any ad that opens the subscribe sheet: hidden if the student owns everything it offers.

### Buying under a discount

**S14. Paying during a discount.**
1. The student opens the subscribe sheet: math at 17,500.
2. «اشترك عبر واتساب» sends us a ready message: subject, grade, price 17,500, their phone.
3. They pay; the team sends a code; they type it in the app (`POST /subscriptions/activate`).
4. The backend records the price paid and the discount it was at. The discount's `used` goes up by 1, either here or when the code was created in step 3 (Q3).

Weak spots: see Q2 and Q3.

### Exam date

**S15.** The admin sets 9th grade → 2 June 2027 08:00, approximate.
→ The countdown counts to it, and the note under it says «الموعد تقريبي (2 حزيران …) حتى تعلن الوزارة…». When the admin unticks *approximate*, it says «موعد أول مادة: …».
→ `GET /exam-dates/` returns only grades that have a date; the app uses its own fallback for the rest.

## 4. Open questions: please answer

**Q1. Shape of the discount inside a discount ad (proposal).** Today `backend-ads.md` has flat numbers (`discount: { percent, price, oldPrice, remaining, subjects }`), and `price`/`oldPrice` only make sense for a single subject. We propose the backend embeds the **whole running discount**: the same fields as a subject's `discount` in `GET /subjects/`, plus the subjects it covers with their prices:

```jsonc
"discount": {
  "id": "d1",
  "type": "percent",            // percent | amount
  "percent": 30,                // percent only
  "allSubjects": false,         // true = every subject of the grade (and the bundle, for percent)
  "subjects": [
    { "id": "math",    "price": 25000, "finalPrice": 17500 },
    { "id": "science", "price": 25000, "finalPrice": 17500 }
  ],
  "endsAt": null,               // date discount
  "remaining": 63               // count discount
}
```
- **One source of truth:** the ad shows the same numbers as the subject list.
- **Every case fits:** percent or amount, one subject or many.
- **The end lives in the discount:** the ad carries no `endsAt` of its own.
- **S13 becomes simple:** the app can hide the ad from students who own its subjects.
- **Room for coupons:** a future coupon is one more field.

The admin sends only `discountId`; the backend ignores any `discount` it sends. **OK with this?** If yes, we switch the app and `backend-ads.md` to it.

**Q2. How does an activation code know its discount and price?** The student pays over WhatsApp *before* getting a code. Our suggestion: when the team creates a code for a sale, it is created with the subjects, the price charged, and the discount id (if any). Activation then records them and adds 1 to that discount's `used`. Do you already have a model for codes? What fits it?

**Q3. The last places of a count discount.** Two students pay for the last place at the same time; or the discount fills up between «sent the WhatsApp message» and «got the code». Which do you prefer:
- (a) count at **activation**, honour any code created while the discount ran, even past the limit; or
- (b) count when the **code is created** (the team's action), so the limit is exact.

We lean to (b). Either way the counter update must be atomic.

**Q4. Caching.** The app refreshes `/subjects/` and `/ads/` every 5 minutes, so a count discount may still show for up to 5 minutes after it fills. Is that acceptable to you, given Q3? Or should the app refresh when the subscribe sheet opens? That is cheap for us to add.

**Q5. Coupons (later, not now).** The product may want discounts that apply only with a code (e.g. `WINTER30`), shown in an ad with a «استعمل الكود» button. Nothing to build now; just keep the discount model open to an optional `code`.

**Q6. Anything in the scenarios you would do differently,** e.g. rounding to 500, «lowest price wins» instead of stacking, percent-on-all also covering the bundle.
