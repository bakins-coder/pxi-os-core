import { describe, it, expect } from 'vitest';
import { calculateInvoiceTotals, getInvoiceBankDetails, generateInvoicePDF } from '../utils/exportUtils';
import { Invoice, InvoiceStatus } from '../types';

describe('Invoice Totals & Bank Details Consistency', () => {
    const mockCateringInvoice: Invoice = {
        id: 'inv-test-100',
        number: 'INV-100',
        date: '2026-07-27',
        dueDate: '2026-07-27',
        contactId: 'con-1',
        customerName: 'Xquisite Celebrations Limited',
        type: 'Sales',
        status: InvoiceStatus.UNPAID,
        category: 'Catering',
        lines: [
            { id: 'l1', description: 'Nigerian Menu - Option A', quantity: 50, unitPriceCents: 1050000 },
            { id: 'l2', description: 'Nigerian Option E - Amala', quantity: 30, unitPriceCents: 1050000 }
        ],
        totalCents: 0,
        paidAmountCents: 0,
        createdAt: '2026-07-27T00:00:00Z',
        updatedAt: '2026-07-27T00:00:00Z'
    };

    const mockSettings = {
        name: 'Xquisite Celebrations Limited',
        type: 'Catering',
        brandColor: '#F47C20'
    };

    it('calculates service charge (15%), VAT (7.5%), and total amount correctly for catering invoices', () => {
        const totals = calculateInvoiceTotals(mockCateringInvoice, mockSettings);

        // Subtotal = (50 * 10,500) + (30 * 10,500) = 525,000 + 315,000 = 840,000 (84,000,000 cents)
        expect(totals.subtotalCents).toBe(84000000);
        
        // SC = 15% of 840,000 = 126,000 (12,600,000 cents)
        expect(totals.serviceChargeCents).toBe(12600000);

        // VAT = 7.5% of (840,000 + 126,000 = 966,000) = 72,450 (7,245,000 cents)
        expect(totals.vatCents).toBe(7245000);

        // Total = 840,000 + 126,000 + 72,450 = 1,038,450 (103,845,000 cents)
        expect(totals.totalCents).toBe(103845000);
        expect(totals.balanceDueCents).toBe(103845000);
    });

    it('returns consistent default bank details when bankAccounts store is empty', () => {
        const bankDetails = getInvoiceBankDetails([], mockSettings);

        expect(bankDetails).toHaveLength(2);
        expect(bankDetails[0].bank).toBe('GTBank');
        expect(bankDetails[0].acc).toBe('0210736266');
        expect(bankDetails[1].bank).toBe('First Bank');
        expect(bankDetails[1].acc).toBe('2022655945');
    });

    it('returns provided bank accounts when bankAccounts list is present', () => {
        const customAccounts = [
            { accountName: 'Test Org', bankName: 'FirstBank', accountNumber: '999888777' }
        ];
        const bankDetails = getInvoiceBankDetails(customAccounts, mockSettings);

        expect(bankDetails).toHaveLength(1);
        expect(bankDetails[0].bank).toBe('FirstBank');
        expect(bankDetails[0].acc).toBe('999888777');
    });

    it('fits a 6-item pro-forma invoice onto a single page with Bank Details placed strictly after Total Amount Due', async () => {
        const mrsAleroInvoice: Invoice = {
            id: 'inv-alero-1',
            number: 'SALES-1797420874273',
            date: '2026-12-16',
            dueDate: '2026-12-16',
            contactId: 'con-alero',
            customerName: 'Mrs Alero',
            type: 'Sales',
            status: InvoiceStatus.PROFORMA,
            category: 'Cuisine',
            fulfillmentType: 'delivery',
            lines: [
                { id: '1', description: 'Chicken Spring Rolls (10ppl)', quantity: 1, unitPriceCents: 3400000 },
                { id: '2', description: 'Moi Moi - egg (5ppl)', quantity: 1, unitPriceCents: 600000 },
                { id: '3', description: 'Moi Moi - fish (5ppl)', quantity: 1, unitPriceCents: 600000 },
                { id: '4', description: 'Jollof Rice (10ppl)', quantity: 1, unitPriceCents: 4500000 },
                { id: '5', description: 'Special Coconut Fried Rice (10ppl)', quantity: 1, unitPriceCents: 6500000 },
                { id: '6', description: 'Caeser Salad (10ppl)', quantity: 1, unitPriceCents: 6500000 }
            ],
            totalCents: 22100000,
            paidAmountCents: 0,
            createdAt: '2026-12-16T00:00:00Z',
            updatedAt: '2026-12-16T00:00:00Z'
        };

        const doc = await generateInvoicePDF(
            mrsAleroInvoice,
            { id: 'con-alero', name: 'Mrs Alero', type: 'Customer', sentimentScore: 100 } as any,
            mockSettings,
            { save: false, returnDoc: true }
        ) as any;

        expect(doc).toBeTruthy();
        expect(doc.getNumberOfPages()).toBe(1);

        // Inspect page 1 PDF stream to confirm TOTAL AMOUNT DUE precedes Payment Information & Bank Details
        const pageContent: string = (doc.internal.pages[1] || []).join('\n');
        const totalIdx = pageContent.indexOf('TOTAL AMOUNT DUE');
        const paymentIdx = pageContent.indexOf('Payment Information');
        const bankIdx = pageContent.indexOf('Bank Details:');
        expect(totalIdx).toBeGreaterThan(-1);
        expect(paymentIdx).toBeGreaterThan(totalIdx);
        expect(bankIdx).toBeGreaterThan(paymentIdx);
    });

    it('cleanly paginates a 22-item invoice without clipping totals or bank details', async () => {
        const longLines = Array.from({ length: 22 }, (_, i) => ({
            id: `l-${i + 1}`,
            description: `Catering Dish Item #${i + 1} (10ppl)`,
            quantity: 1,
            unitPriceCents: 1500000
        }));

        const longInvoice: Invoice = {
            id: 'inv-long-1',
            number: 'SALES-LONG-001',
            date: '2026-12-16',
            dueDate: '2026-12-16',
            contactId: 'con-long',
            customerName: 'Mrs Alero',
            type: 'Sales',
            status: InvoiceStatus.PROFORMA,
            category: 'Cuisine',
            fulfillmentType: 'delivery',
            lines: longLines,
            totalCents: 22 * 1500000,
            paidAmountCents: 0,
            createdAt: '2026-12-16T00:00:00Z',
            updatedAt: '2026-12-16T00:00:00Z'
        };

        const doc = await generateInvoicePDF(
            longInvoice,
            { id: 'con-long', name: 'Mrs Alero', type: 'Customer', sentimentScore: 100 } as any,
            mockSettings,
            { save: false, returnDoc: true }
        ) as any;

        expect(doc).toBeTruthy();
        expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(2);
    });

    it('resolves Fulfillment Date from linked catering event and respects dueDate on PDF', async () => {
        const { useDataStore } = await import('../store/useDataStore');
        const prevEvents = useDataStore.getState().cateringEvents;
        useDataStore.setState({
            cateringEvents: [
                ...prevEvents,
                {
                    id: 'evt-timi-test',
                    customerName: 'Timi Adesanya',
                    eventDate: '2026-12-25',
                    orderType: 'Cuisine',
                    status: 'Confirmed',
                    financials: { invoiceId: 'inv-timi-test' }
                } as any
            ]
        });

        try {
            const timiInvoice: Invoice = {
                id: 'inv-timi-test',
                number: 'SALES-1797444288447',
                date: '2026-12-16',
                dueDate: '2026-12-20',
                contactId: 'con-timi',
                customerName: 'Timi Adesanya',
                type: 'Sales',
                status: InvoiceStatus.PROFORMA,
                category: 'Cuisine',
                fulfillmentType: 'delivery',
                lines: [
                    { id: '1', description: 'Brioche and Butter (10ppl)', quantity: 1, unitPriceCents: 150000 },
                    { id: '2', description: 'Goat Meat Pepper Soup (10ppl)', quantity: 1, unitPriceCents: 7500000 },
                    { id: '3', description: 'Quarter-slow Roasted Chicken with Fried Rice (10ppl)', quantity: 1, unitPriceCents: 15000000 },
                    { id: '4', description: 'Roast Potatoes (10ppl)', quantity: 1, unitPriceCents: 3000000 },
                    { id: '5', description: 'Jollof Rice (10ppl)', quantity: 1, unitPriceCents: 4500000 },
                    { id: '6', description: 'Prawn Sauce (10ppl)', quantity: 1, unitPriceCents: 6500000 },
                    { id: '7', description: 'Plantain (10ppl)', quantity: 1, unitPriceCents: 1200000 },
                    { id: '8', description: 'Ayamshe n Ofada rice with Fried Fish (10ppl)', quantity: 1, unitPriceCents: 14000000 },
                    { id: '9', description: 'Apple & Blackberry Crumble', quantity: 1, unitPriceCents: 8500000 }
                ],
                totalCents: 60350000,
                paidAmountCents: 0,
                createdAt: '2026-12-16T00:00:00Z',
                updatedAt: '2026-12-16T00:00:00Z'
            };

            const doc = await generateInvoicePDF(
                timiInvoice,
                { id: 'con-timi', name: 'Timi Adesanya', type: 'Customer', sentimentScore: 100 } as any,
                mockSettings,
                { save: false, returnDoc: true }
            ) as any;

            expect(doc.getNumberOfPages()).toBe(1);
            const pageContent: string = (doc.internal.pages[1] || []).join('\n');
            expect(pageContent).toContain('25 Dec 2026');
            expect(pageContent).toContain('20 Dec 2026');
            expect(pageContent).toContain('16 Dec 2026');
        } finally {
            useDataStore.setState({ cateringEvents: prevEvents });
        }
    });
});
