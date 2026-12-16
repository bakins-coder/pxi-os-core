# Delivery Summary: Xquisite Christmas Menu, Invoice Fixes & Shoppable Menu

**Date**: 2026-12-16  
**Source**: Obafunke Braithwaite's WhatsApp message (`Family group chat2`, `11:41 UTC`, `Xquisite-Christmas-Menu__1_.pdf`) + Akin's Shoppable Menu directive

---

## 1. WhatsApp Bridge Recovery (`167.233.158.125`)
- Cleared 5.8 GB of Docker stdout log bloat that had filled the VPS disk to 100%, rebuilt `whatsapp-bridge` with read-only recent attachment download, re-linked `+2348032009441`, and restored `whatsapp-bridge.service` (`active`).
- Retrieved Obafunke's exact message and `Xquisite-Christmas-Menu__1_.pdf`.

## 2. Obafunke's Requested Features Delivered
1. **Xquisite Christmas Menu Loaded Across System & Live Supabase**:
   - Added all **56 dishes & size variants** from `Xquisite-Christmas-Menu__1_.pdf` (*Every dish serves 10*) with exact prices (`Dinde de Noël` ₦650k, `Adìẹ Ọdún` ₦600k, `Slow-Roasted Leg of Lamb` ₦600k, `Peppered Jumbo Snails` ₦120k/₦95k/₦65k, Desserts, Vegetarian, Staff Menu, Kids' Menu, etc.).
   - Seeded all 56 products into live Supabase `public.products` under the `Christmas Menu` category for Xquisite Celebrations Limited (`10959119-72e4-4e57-ba54-923e36bba6a6`).
   - Wired directly into `StandardOrderModal` quick search, `ManualInvoiceModal` datalist, and `WaveInvoiceModal` line-item menu picker.
2. **Discount Field Computation Fixed End-to-End**:
   - Fixed `StandardOrderModal.handleCreate()` (which previously dropped `discountCents` before creating the order/invoice) and added an **Overall Order Discount (₦)** input.
   - Fixed `ManualInvoiceModal` (`Finance.tsx`) so the `Discount` input deducts the entered ₦ amount off the line and added an **Order Discount (₦)** input.
   - Fixed `createCateringOrder`, `updateInvoiceLines`, `finalizeInvoice`, `calculateInvoiceTotals`, `generateInvoicePDF`, `InvoicePrototype`, and `supabase.ts` (`discount_cents`, `subtotal_cents`, `service_charge_cents`, `vat_cents`, `standard_total_cents`, `manual_set_price_cents`, `fulfillment_type` mappings + DB columns) so discounts calculate, display, export on PDF, copy to WhatsApp text, and persist to Supabase accurately.
3. **Full Invoice Editability Until Order Completion**:
   - Unlocked `WaveInvoiceModal` so **every field** (Customer Name, Email, Delivery Address, Fulfillment Mode, Invoice Date, Fulfillment Date, Payment Due Date, Line Items with Christmas/Cuisine menu picker, Quantities, Unit Prices, Per-Line Discounts, Order Discount, Delivery, Service Charge, VAT, and Override Total) remains fully editable on Pro-forma, Unpaid, and active orders until the order is marked `Completed`.
   - Synced all edits back to both `invoices` and linked `cateringEvents` (`eventDate`, `location`, `items`, `revenueCents`) and `contacts`.

## 3. Shoppable Xquisite Christmas Menu (`#/christmas-menu`)
- Built standalone, zero-login public storefront **`src/components/ChristmasShopMenu.tsx`** mounted at `#/christmas-menu` and `#/menu/christmas` (with a one-click **Christmas Shop Menu** share button added in `FulfillmentHub`).
- Features:
  - All 10 menu sections with search, category pills, size selector (`Peppered Jumbo Snails`), and Price-on-Request quote handling.
  - Slide-out **Shopping Basket** with live totals and delivery/self-collection checkout form.
  - **Bank Transfer Checkout** displaying Xquisite's live NGN bank accounts (`GTBank — 0210736266 (Xquisite Cuisine Ltd)` and `First Bank — 2022655945 (Xquisite Cuisine)`) via secure public RPC `get_public_org_bank_accounts`, one-tap account number copy, order logging to Supabase via `submit_christmas_menu_order`, and one-tap **Send Order & Transfer Proof via WhatsApp**.

## 4. Verification
- `npx vitest run`: **17/17 tests passed** across 5 test suites (including new `src/test/christmas_menu_and_discounts.test.ts`).
- `npx tsc --noEmit`: 0 errors.
- `npm run build`: Production bundle compiled cleanly.
