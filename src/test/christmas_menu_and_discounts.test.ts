import { describe, it, expect, beforeEach } from 'vitest';
import { XQUISITE_CHRISTMAS_MENU, CHRISTMAS_CUISINE_PRODUCTS } from '../data/christmasMenu';
import { PREDEFINED_CUISINE_PRODUCTS } from '../data/cuisineProducts';
import { calculateInvoiceTotals, generateInvoicePDF } from '../utils/exportUtils';
import { Invoice, InvoiceStatus } from '../types';
import { useDataStore } from '../store/useDataStore';
import { useAuthStore } from '../store/useAuthStore';

describe('Xquisite Christmas Menu, Invoice Discounts & Full Editability', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: {
        id: 'user-test',
        name: 'Obafunke Braithwaite',
        email: 'obafunke@xquisite.test',
        role: 'Finance & Business Development Manager' as any,
        avatar: '',
        companyId: '10959119-72e4-4e57-ba54-923e36bba6a6'
      }
    });
  });

  it('includes all key Xquisite Christmas Menu items with exact PDF prices', () => {
    expect(XQUISITE_CHRISTMAS_MENU.length).toBeGreaterThanOrEqual(50);
    expect(CHRISTMAS_CUISINE_PRODUCTS.length).toBe(56);

    const findItem = (namePart: string) =>
      PREDEFINED_CUISINE_PRODUCTS.find((p) => p.name.toLowerCase().includes(namePart.toLowerCase()));

    expect(findItem('Dinde de Noël')?.price).toBe(650000);
    expect(findItem('Adìẹ Ọdún')?.price).toBe(600000);
    expect(findItem('Slow-Roasted Leg of Lamb')?.price).toBe(600000);
    expect(findItem('Lamb n Jumbo Prawns')?.price).toBe(350000);
    expect(findItem('Peppered Jumbo Snails (Jumbo)')?.price).toBe(120000);
    expect(findItem('Peppered Jumbo Snails (Medium)')?.price).toBe(95000);
    expect(findItem('Peppered Jumbo Snails (Small)')?.price).toBe(65000);
    expect(findItem('Festive Jollof Rice')?.price).toBe(45000);
    expect(findItem('Xquisite Special Fried Rice')?.price).toBe(85000);
    expect(findItem('Strawberry Gateau')?.price).toBe(120000);
    expect(findItem('Chocolate Indulgence Cake')?.price).toBe(95000);
  });

  it('computes per-line discountCents and orderDiscountCents accurately on Cuisine invoices', () => {
    const invoice: Invoice = {
      id: 'inv-xmas-disc-1',
      number: 'XQ-TEST-001',
      companyId: '10959119-72e4-4e57-ba54-923e36bba6a6',
      date: '2026-12-16',
      dueDate: '2026-12-20',
      status: InvoiceStatus.PROFORMA,
      type: 'Sales',
      category: 'Cuisine',
      lines: [
        {
          id: 'l1',
          description: 'Dinde de Noël [Christmas Menu]',
          quantity: 1,
          unitPriceCents: 65000000, // ₦650,000
          discountCents: 5000000 // -₦50,000 line discount
        },
        {
          id: 'l2',
          description: 'Festive Jollof Rice [Christmas Menu]',
          quantity: 2,
          unitPriceCents: 4500000 // ₦90,000
        }
      ],
      orderDiscountCents: 2000000, // -₦20,000 order discount
      totalCents: 67000000,
      paidAmountCents: 0
    };

    const totals = calculateInvoiceTotals(invoice, { name: 'Xquisite Celebrations Limited', type: 'Catering' });

    // Standard: 650k + 90k = 740k (74,000,000 cents)
    expect(totals.standardSubtotalCents).toBe(74000000);
    // Effective: (650k - 50k) + 90k - 20k = 670k (67,000,000 cents)
    expect(totals.subtotalCents).toBe(67000000);
    expect(totals.serviceChargeCents).toBe(0);
    expect(totals.vatCents).toBe(0);
    expect(totals.totalCents).toBe(67000000);
    expect(totals.discountCents).toBe(7000000); // ₦70,000 total discount
  });

  it('renders DISCOUNT line on generated PDF when an invoice has a discount', async () => {
    const invoice: Invoice = {
      id: 'inv-xmas-pdf-1',
      number: 'XQ-PDF-001',
      companyId: '10959119-72e4-4e57-ba54-923e36bba6a6',
      customerName: 'Mrs. Alero',
      date: '2026-12-16',
      dueDate: '2026-12-22',
      status: InvoiceStatus.PROFORMA,
      type: 'Sales',
      category: 'Cuisine',
      lines: [
        {
          id: 'l1',
          description: 'Dinde de Noël [Christmas Menu]',
          quantity: 1,
          unitPriceCents: 65000000,
          discountCents: 5000000
        }
      ],
      totalCents: 60000000,
      paidAmountCents: 0
    };

    const doc = (await generateInvoicePDF(
      invoice,
      { id: 'c1', name: 'Mrs. Alero', type: 'Individual', category: 'Customer', email: '', phone: '', companyId: '10959119-72e4-4e57-ba54-923e36bba6a6', sentimentScore: 1 },
      { name: 'Xquisite Celebrations Limited', type: 'Catering', brandColor: '#F47C20' },
      { save: false, returnDoc: true }
    )) as any;

    expect(doc.getNumberOfPages()).toBe(1);
    const content = (doc.internal.pages[1] || []).join('\n');
    expect(content).toContain('DISCOUNT');
    expect(content).toContain('TOTAL AMOUNT DUE');
    expect(content).toContain('Bank Details:');
  });

  it('createCateringOrder persists line & order discounts and updateInvoiceLines edits dates, menu items, and prices', async () => {
    const store = useDataStore.getState();
    const { event, invoice } = await store.createCateringOrder({
      customerName: 'Christmas VIP Client',
      eventDate: '2026-12-24',
      invoiceDate: '2026-12-16',
      orderType: 'Standard',
      guestCount: 2,
      orderDiscountCents: 1000000, // -₦10,000 order discount
      items: [
        {
          inventoryItemId: 'xmas-dinde',
          name: 'Dinde de Noël [Christmas Menu]',
          quantity: 1,
          priceCents: 65000000,
          discountCents: 5000000, // -₦50,000 line discount
          costCents: 26000000
        }
      ]
    });

    // Standard = ₦650,000; Discounts = ₦50,000 + ₦10,000 = ₦60,000; Total = ₦590,000
    expect(invoice.standardTotalCents).toBe(65000000);
    expect(invoice.discountCents).toBe(6000000);
    expect(invoice.totalCents).toBe(59000000);
    expect(event.financials.revenueCents).toBe(59000000);

    // Edit EVERY field on the invoice (date, dueDate, eventDate, customerName, lines, prices, orderDiscountCents)
    await useDataStore.getState().updateInvoiceLines(
      invoice.id,
      [
        {
          id: 'line-0',
          description: 'Slow-Roasted Leg of Lamb [Christmas Menu]',
          quantity: 1,
          unitPriceCents: 60000000
        },
        {
          id: 'line-1',
          description: 'Strawberry Gateau (8") [Christmas Menu]',
          quantity: 1,
          unitPriceCents: 12000000
        }
      ],
      undefined,
      true,
      event.id,
      'Christmas VIP Client (Updated)',
      1500000, // ₦15,000 delivery
      undefined,
      undefined,
      'delivery',
      {
        date: '2026-12-18',
        dueDate: '2026-12-23',
        eventDate: '2026-12-25',
        deliveryLocation: '14 Bourdillon Road, Ikoyi',
        orderDiscountCents: 2000000 // -₦20,000
      }
    );

    const updatedInv = useDataStore.getState().invoices.find((i) => i.id === invoice.id)!;
    const updatedEv = useDataStore.getState().cateringEvents.find((e) => e.id === event.id)!;

    expect(updatedInv.date).toBe('2026-12-18');
    expect(updatedInv.dueDate).toBe('2026-12-23');
    expect(updatedInv.customerName).toBe('Christmas VIP Client (Updated)');
    expect(updatedInv.lines).toHaveLength(2);
    // 600k + 120k - 20k discount + 15k delivery = 715k (71,500,000 cents)
    expect(updatedInv.totalCents).toBe(71500000);
    expect(updatedEv.eventDate).toBe('2026-12-25');
    expect(updatedEv.location).toBe('14 Bourdillon Road, Ikoyi');
    expect(updatedEv.items).toHaveLength(2);
    expect(updatedEv.financials.revenueCents).toBe(71500000);
  });
});
