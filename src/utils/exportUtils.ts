import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Invoice, Contact, Employee, BookkeepingEntry, CateringEvent, PortionMonitor, InvoiceStatus } from '../types';
import { useDataStore } from '../store/useDataStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { NAIRA_SYMBOL } from './finance';
import { getIndustryConfig } from '../config/industryProfiles';

// Helper to convert URL to Base64
const getBase64FromUrl = async (url: string): Promise<string> => {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                resolve(reader.result as string);
            };
        });
    } catch (e) {
        console.error("Failed to load image", url, e);
        return "";
    }
};

/**
 * Calculate standard & effective totals for an invoice (subtotal, SC, VAT, total, balance due)
 */
export const calculateInvoiceTotals = (invoice: Invoice, settings: any = {}) => {
    const activeSettings = (settings && Object.keys(settings).length > 0)
        ? settings
        : (useSettingsStore.getState().settings || {});

    const industryConfig = getIndustryConfig(activeSettings.type);
    const taxFeatures = industryConfig?.features?.taxConfig || { serviceChargeRate: 0.15, vatRate: 0.075 };
    const cat = (invoice.category || '').toLowerCase();
    const isCuisine = cat === 'cuisine' || 
                      cat.includes('standard') || 
                      cat.includes('package') || 
                      cat.includes('retail');

    const isExcludedFromTax = (desc: string) => {
        if (!desc) return false;
        const ldesc = desc.toLowerCase();
        return ldesc.includes('transport') ||
            ldesc.includes('logistic') ||
            ldesc.includes('delivery') ||
            ldesc.includes('menu card') ||
            ldesc.includes('truck') ||
            ldesc.includes('rental');
    };

    const hasSections = invoice.lines?.some(l => l.description?.startsWith('[SECTION] ')) || false;

    const getLineEffectiveAmountCents = (l: any) => {
        const gross = (l.quantity || 0) * (l.unitPriceCents || 0);
        if (l.manualPriceCents !== undefined && l.manualPriceCents !== null) {
            return (l.quantity || 0) * l.manualPriceCents;
        }
        if (l.discountCents && l.discountCents > 0) {
            return Math.max(0, gross - l.discountCents);
        }
        return gross;
    };

    // Standard (Pre-Discount) Subtotal
    const standardSubtotalCents = (invoice.lines || []).reduce((acc, l) => {
        if (hasSections && !l.description?.startsWith('[SECTION] ')) return acc;
        return acc + ((l.quantity || 0) * (l.unitPriceCents || 0));
    }, 0);

    const standardTaxableSubtotalCents = (invoice.lines || []).reduce((acc, l) => {
        if (hasSections && !l.description?.startsWith('[SECTION] ')) return acc;
        if (isExcludedFromTax(l.description)) return acc;
        return acc + ((l.quantity || 0) * (l.unitPriceCents || 0));
    }, 0);

    const standardSC = isCuisine ? 0 : Math.round(standardTaxableSubtotalCents * taxFeatures.serviceChargeRate);
    const standardVAT = isCuisine ? 0 : Math.round((standardTaxableSubtotalCents + standardSC) * taxFeatures.vatRate);
    const standardTotalCents = invoice.standardTotalCents && invoice.standardTotalCents > 0
        ? invoice.standardTotalCents
        : (standardSubtotalCents + standardSC + standardVAT);

    // Effective Subtotal (after line-level discounts & optional order-level discount)
    const rawEffectiveSubtotalCents = (invoice.lines || []).reduce((acc, l) => {
        if (hasSections && !l.description?.startsWith('[SECTION] ')) return acc;
        return acc + getLineEffectiveAmountCents(l);
    }, 0);

    const orderDiscountCents = Math.max(0, invoice.orderDiscountCents || 0);
    const effectiveSubtotalCents = Math.max(0, rawEffectiveSubtotalCents - orderDiscountCents);

    const hasLineLevelDiscount = (invoice.lines || []).some(
        l => (l.manualPriceCents !== undefined && l.manualPriceCents !== null && l.manualPriceCents !== l.unitPriceCents) || ((l.discountCents || 0) > 0)
    );

    const subtotalCents = (invoice.lines && invoice.lines.length > 0 && (hasLineLevelDiscount || orderDiscountCents > 0))
        ? effectiveSubtotalCents
        : (invoice.subtotalCents !== undefined ? invoice.subtotalCents : effectiveSubtotalCents);

    // Effective Taxable Subtotal
    const rawEffectiveTaxableCents = (invoice.lines || []).reduce((acc, l) => {
        if (hasSections && !l.description?.startsWith('[SECTION] ')) return acc;
        if (isExcludedFromTax(l.description)) return acc;
        return acc + getLineEffectiveAmountCents(l);
    }, 0);
    const effectiveTaxableSubtotalCents = (invoice.lines && invoice.lines.length > 0 && (hasLineLevelDiscount || orderDiscountCents > 0))
        ? Math.max(0, rawEffectiveTaxableCents - orderDiscountCents)
        : (invoice.taxableSubtotalCents !== undefined ? invoice.taxableSubtotalCents : Math.max(0, rawEffectiveTaxableCents - orderDiscountCents));

    // Service Charge Cents
    let serviceChargeCents: number;
    if (invoice.manualServiceChargeCents !== undefined) {
        serviceChargeCents = invoice.manualServiceChargeCents;
    } else if (invoice.serviceChargeCents !== undefined && (invoice.serviceChargeCents > 0 || isCuisine) && !hasLineLevelDiscount && orderDiscountCents === 0) {
        serviceChargeCents = invoice.serviceChargeCents;
    } else if (isCuisine) {
        serviceChargeCents = 0;
    } else {
        serviceChargeCents = Math.round(effectiveTaxableSubtotalCents * taxFeatures.serviceChargeRate);
    }

    // VAT Cents
    let vatCents: number;
    if (invoice.manualVatCents !== undefined) {
        vatCents = invoice.manualVatCents;
    } else if (invoice.vatCents !== undefined && (invoice.vatCents > 0 || isCuisine) && !hasLineLevelDiscount && orderDiscountCents === 0) {
        vatCents = invoice.vatCents;
    } else if (isCuisine) {
        vatCents = 0;
    } else {
        vatCents = Math.round((effectiveTaxableSubtotalCents + serviceChargeCents) * taxFeatures.vatRate);
    }

    // Delivery Cents
    const lineDeliveryCents = (invoice.lines || []).reduce((acc, l) => {
        if (isExcludedFromTax(l.description)) {
            return acc + getLineEffectiveAmountCents(l);
        }
        return acc;
    }, 0);
    const deliveryCents = invoice.manualDeliveryCents !== undefined
        ? invoice.manualDeliveryCents
        : (invoice.fulfillmentType === 'pickup' ? 0 : lineDeliveryCents);

    // Total Cents
    const subtotalNonDelivery = Math.max(0, subtotalCents - lineDeliveryCents);
    const computedTotalCents = subtotalNonDelivery + deliveryCents + serviceChargeCents + vatCents;

    let totalCents: number;
    if (invoice.manualSetPriceCents !== undefined && invoice.manualSetPriceCents !== null) {
        totalCents = invoice.manualSetPriceCents;
    } else if (hasLineLevelDiscount || orderDiscountCents > 0) {
        totalCents = computedTotalCents;
    } else if (invoice.totalCents !== undefined && invoice.totalCents > 0 && (invoice.totalCents >= subtotalCents || isCuisine || (invoice.discountCents || 0) > 0)) {
        totalCents = invoice.totalCents;
    } else {
        totalCents = computedTotalCents;
    }

    const computedDiscountCents = Math.max(0, standardTotalCents - totalCents);
    const discountCents = (invoice.discountCents !== undefined && invoice.discountCents > 0 && computedDiscountCents === 0)
        ? invoice.discountCents
        : computedDiscountCents;

    const paidAmountCents = invoice.paidAmountCents || 0;
    const balanceDueCents = totalCents - paidAmountCents;

    return {
        subtotalCents,
        standardSubtotalCents,
        standardTotalCents,
        discountCents,
        deliveryCents,
        taxableSubtotalCents: effectiveTaxableSubtotalCents,
        serviceChargeCents,
        vatCents,
        totalCents,
        paidAmountCents,
        balanceDueCents,
        serviceChargeRate: taxFeatures.serviceChargeRate,
        vatRate: taxFeatures.vatRate,
        isCuisine
    };
};

/**
 * Get unified bank details for invoices across screen and PDF
 */
export const getInvoiceBankDetails = (bankAccountsList: any[] = [], settings: any = {}, invoiceOrCategory?: any) => {
    const isCuisine = (typeof invoiceOrCategory === 'boolean' && invoiceOrCategory) ||
        (typeof invoiceOrCategory === 'string' && ['Cuisine', 'Standard', 'Standard Orders'].includes(invoiceOrCategory)) ||
        (!!invoiceOrCategory && typeof invoiceOrCategory === 'object' && ['Cuisine', 'Standard', 'Standard Orders'].includes(invoiceOrCategory.category));

    const activeSettings = (settings && Object.keys(settings).length > 0)
        ? settings
        : (useSettingsStore.getState().settings || {});
    const orgName = 'Xquisite Cuisine';

    const rawList = (bankAccountsList.length > 0 ? bankAccountsList : (useDataStore.getState().bankAccounts || [])).map((b: any) => ({
        name: b.accountName || b.name || orgName,
        bank: b.bankName || b.institutionName || 'Bank',
        acc: b.accountNumber
    }));

    const defaults = [
        { name: "Xquisite Cuisine", bank: "GTBank", acc: "0210736266" },
        { name: "Xquisite Cuisine", bank: "First Bank", acc: "2022655945" }
    ];

    const combined = rawList.length > 0 ? rawList : defaults;
    
    // Deduplicate by account number
    const uniqueBanks: any[] = [];
    const seenAccs = new Set<string>();
    for (const item of combined) {
        const key = `${item.bank}-${item.acc}`.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (item.acc && !seenAccs.has(key)) {
            seenAccs.add(key);
            uniqueBanks.push(item);
        }
    }

    return uniqueBanks.length > 0 ? uniqueBanks : defaults;
};

/**
 * Generate PDF for a single invoice
 */
export const generateInvoicePDF = async (
    invoice: Invoice,
    contact?: Contact,
    settings: any = {},
    options: { save?: boolean, returnDoc?: boolean } = { save: true }
) => {
    const doc = new jsPDF();

    // Use brand color from settings, fallback to standard orange if missing
    let brandColor = settings.brandColor || '#F47C20';

    // Determine organization name from settings or fallback
    const isCuisineInvoice = invoice.category === 'Cuisine' || invoice.category === 'Standard' || invoice.category === 'Standard Orders';
    const rawOrgName = settings.name || 'Organization';
    const orgName = (isCuisineInvoice && rawOrgName.toLowerCase().includes('xquisite'))
        ? 'Xquisite Cuisine'
        : rawOrgName;

    const isProforma = invoice.status === InvoiceStatus.PROFORMA;
    const PAGE_WIDTH = 210;
    const MARGIN_X = 15;
    const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN_X * 2); // 180mm
    const RIGHT_X = PAGE_WIDTH - MARGIN_X; // 195mm
    const FOOTER_Y = 285;
    const FOOTER_HEIGHT = 12;
    const SAFE_BOTTOM_Y = FOOTER_Y - 7; // 278mm - guaranteed clearance above footer

    // ---------------------------------------------------------
    // 1. Header & Brand Bar (Compact for clean single-page fit)
    // ---------------------------------------------------------

    // Logo Logic: Try settings.logo first
    let logoData = settings.logo;

    // Logo (Left)
    if (logoData) {
        try {
            const imgProps = doc.getImageProperties(logoData);
            const maxWidth = 42;
            const maxHeight = 18;
            let imgWidth = maxWidth;
            let imgHeight = (imgProps.height * imgWidth) / imgProps.width;

            if (imgHeight > maxHeight) {
                imgHeight = maxHeight;
                imgWidth = (imgProps.width * imgHeight) / imgProps.height;
            }

            doc.addImage(logoData, 'PNG', MARGIN_X, 11, imgWidth, imgHeight);
        } catch (e) {
            console.error("Error adding logo to PDF", e);
            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(brandColor);
            doc.text(orgName.split(' ')[0], MARGIN_X, 23);
        }
    } else {
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandColor);
        doc.text(orgName.split(' ')[0], MARGIN_X, 23);
    }

    // Company Name (Right)
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(40, 40, 40);
    doc.text(orgName, RIGHT_X, 17, { align: 'right' });

    // Brand Line Separator
    doc.setDrawColor(brandColor);
    doc.setLineWidth(1.2);
    doc.line(MARGIN_X, 32, RIGHT_X, 32);

    // ---------------------------------------------------------
    // 2. Bill To & Invoice Info (Row under separator)
    // ---------------------------------------------------------
    const infoY = 40;

    // Left Side: Bill To
    doc.setFontSize(7.5);
    doc.setTextColor(140, 140, 140);
    doc.setFont('helvetica', 'bold');
    doc.text('BILL TO', MARGIN_X, infoY);

    const customerDisplayName = (invoice.customerName && invoice.customerName !== 'Valued Customer')
        ? invoice.customerName
        : (contact?.name || 'Valued Customer');

    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text(customerDisplayName, MARGIN_X, infoY + 6);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    const addrY = infoY + 11;
    const custAddrLines = doc.splitTextToSize(contact?.address || 'Address on file', 85);
    doc.text(custAddrLines, MARGIN_X, addrY);
    const leftInfoBottomY = addrY + (custAddrLines.length * 4);

    // Right Side: Invoice Stamp & Details
    doc.setDrawColor(brandColor);
    doc.setLineWidth(0.7);
    doc.roundedRect(150, infoY - 6, 45, 11, 1.5, 1.5, 'S');

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandColor);
    doc.text(isProforma ? 'PRO-FORMA' : 'INVOICE', 172.5, infoY + 1.2, { align: 'center' });

    // Details Grid (Aligned Right)
    const labelX = 160;
    const valueX = RIGHT_X;
    let detailY = infoY + 11;

    const addDetail = (label: string, value: string) => {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(100, 116, 139);
        doc.text(label, labelX, detailY, { align: 'right' });

        doc.setTextColor(15, 23, 42);
        doc.text(value, valueX, detailY, { align: 'right' });
        detailY += 4.8;
    };

    const parseLocalDate = (val?: string): Date | null => {
        if (!val || typeof val !== 'string') return null;
        const trimmed = val.trim();
        if (!trimmed) return null;
        const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
        if (isoMatch) {
            const d = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
            return isNaN(d.getTime()) ? null : d;
        }
        const parsed = new Date(trimmed);
        return isNaN(parsed.getTime()) ? null : parsed;
    };

    const formatDisplayDate = (val?: string, fallback?: string): string => {
        const d = parseLocalDate(val) || parseLocalDate(fallback);
        return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
    };

    const linkedEvent = (useDataStore.getState().cateringEvents || []).find(
        e => e.financials?.invoiceId === invoice.id
    );
    const fulfillmentDate = (invoice as any).fulfillmentDate || (invoice as any).eventDate || linkedEvent?.eventDate || invoice.date;
    const effectiveDueDate = parseLocalDate(invoice.dueDate) ? invoice.dueDate : invoice.date;
    const fulfillmentMode = invoice.fulfillmentType === 'pickup' ? 'Customer Pick-Up' : 'Standard Delivery';

    addDetail('Invoice Number:', invoice.number);
    addDetail('Invoice Date:', formatDisplayDate(invoice.date));
    addDetail('Fulfillment Date:', formatDisplayDate(fulfillmentDate, invoice.date));
    addDetail('Fulfillment Mode:', fulfillmentMode);
    addDetail('Payment Due:', formatDisplayDate(effectiveDueDate, invoice.date));

    // ---------------------------------------------------------
    // 3. Line Items Table (Compact typography & padding)
    // ---------------------------------------------------------
    const tableStartY = Math.max(leftInfoBottomY, detailY) + 4;

    const tableData = (invoice.lines || []).map(line => {
        const gross = line.quantity * line.unitPriceCents;
        const effectiveTotal = (line.manualPriceCents !== undefined && line.manualPriceCents !== null)
            ? line.quantity * line.manualPriceCents
            : Math.max(0, gross - (line.discountCents || 0));
        const effectiveUnit = line.quantity > 0 ? Math.round(effectiveTotal / line.quantity) : line.unitPriceCents;
        const lineDiscount = Math.max(0, gross - effectiveTotal);
        const descText = lineDiscount > 0
            ? `${line.description} (Disc: -N${(lineDiscount / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })})`
            : line.description;
        return [
            descText,
            line.quantity.toString(),
            `N${(effectiveUnit / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`,
            `N${(effectiveTotal / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
        ];
    });

    autoTable(doc, {
        startY: tableStartY,
        margin: { left: MARGIN_X, right: MARGIN_X, top: 15, bottom: 20 },
        tableWidth: CONTENT_WIDTH,
        head: [['Items', 'Qty', 'Price', 'Amount']],
        body: tableData,
        theme: 'plain',
        headStyles: {
            fillColor: [248, 250, 252],
            textColor: [71, 85, 105],
            fontStyle: 'bold',
            fontSize: 8,
            cellPadding: { top: 2.6, right: 3, bottom: 2.6, left: 3 },
        },
        bodyStyles: {
            cellPadding: { top: 2.3, right: 3, bottom: 2.3, left: 3 },
            textColor: [30, 41, 59],
            fontSize: 8,
            lineColor: [235, 238, 242],
            lineWidth: 0.1,
        },
        columnStyles: {
            0: { cellWidth: 96 },
            1: { cellWidth: 18, halign: 'center' },
            2: { cellWidth: 32, halign: 'right' },
            3: { cellWidth: 34, halign: 'right' }
        },
        didParseCell: (data) => {
            if (data.section === 'head') {
                if (data.column.index === 1) data.cell.styles.halign = 'center';
                if (data.column.index === 2 || data.column.index === 3) data.cell.styles.halign = 'right';
            }
        }
    });

    // Helper to guarantee no section or value is ever cut off at the page bottom
    let currentY = (doc as any).lastAutoTable.finalY + 6;
    const ensureSpace = (neededHeight: number) => {
        if (currentY + neededHeight > SAFE_BOTTOM_Y) {
            doc.addPage();
            currentY = 18;
        }
    };

    // ---------------------------------------------------------
    // 4. Calculations & Summary (Rendered FIRST before Bank Details)
    // ---------------------------------------------------------
    const totals = calculateInvoiceTotals(invoice, settings);

    const subtotalRef = totals.subtotalCents / 100;
    const standardSubtotalRef = totals.standardSubtotalCents / 100;
    const discountRef = totals.discountCents / 100;
    const hasDiscount = discountRef > 0.01;
    const deliveryRef = invoice.manualDeliveryCents !== undefined ? (invoice.manualDeliveryCents / 100) : 0;
    const showDeliveryRow = deliveryRef > 0 || invoice.fulfillmentType === 'pickup';
    const scRef = totals.serviceChargeCents / 100;
    const vatRef = totals.vatCents / 100;
    const totalRef = totals.totalCents / 100;

    const summaryRowCount = 3 + (showDeliveryRow ? 1 : 0) + (hasDiscount ? 1 : 0);
    const summaryBlockHeight = (summaryRowCount * 5) + 2 + 16 + 4;
    ensureSpace(summaryBlockHeight);

    const summaryLeftX = 126;
    const addSummaryRow = (label: string, value: string, valueColor: [number, number, number] = [30, 41, 59]) => {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(100, 116, 139);
        doc.text(label, summaryLeftX, currentY);

        doc.setFontSize(8.5);
        doc.setTextColor(valueColor[0], valueColor[1], valueColor[2]);
        doc.text(value, RIGHT_X, currentY, { align: 'right' });
        currentY += 5;
    };

    addSummaryRow('SUBTOTAL', `N${(hasDiscount ? standardSubtotalRef : subtotalRef).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);

    if (hasDiscount) {
        addSummaryRow('DISCOUNT', `-N${discountRef.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`, [22, 163, 74]);
    }

    if (showDeliveryRow) {
        addSummaryRow('DELIVERY / LOGISTICS', deliveryRef > 0 ? `N${deliveryRef.toLocaleString('en-NG', { minimumFractionDigits: 2 })}` : 'N0.00 (Pickup)');
    }

    const scLabel = totals.isCuisine ? 'SERVICE CHARGE (0%)' : `SERVICE CHARGE (${Math.round(totals.serviceChargeRate * 100)}%)`;
    addSummaryRow(scLabel, `N${scRef.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);

    const vatLabel = totals.isCuisine ? 'VAT (0%)' : `VAT (${(totals.vatRate * 100).toFixed(1)}%)`;
    addSummaryRow(vatLabel, `N${vatRef.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`);

    currentY += 2;

    // Total Box (Right-aligned, compact, guaranteed within page bounds)
    const totalBoxW = RIGHT_X - summaryLeftX; // 69mm
    const totalBoxH = 15.5;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(summaryLeftX, currentY, totalBoxW, totalBoxH, 2, 2, 'FD');

    const totalBoxCenterX = summaryLeftX + (totalBoxW / 2);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('TOTAL AMOUNT DUE', totalBoxCenterX, currentY + 5, { align: 'center' });

    doc.setFontSize(12.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`N${totalRef.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`, totalBoxCenterX, currentY + 12, { align: 'center' });

    currentY += totalBoxH + 5;

    // ---------------------------------------------------------
    // 5. Payment Information & Bank Details (STRICTLY AFTER Total Sum)
    // ---------------------------------------------------------
    const banks = getInvoiceBankDetails(useDataStore.getState().bankAccounts || [], settings, invoice);
    const bankCols = banks.length <= 2 ? 2 : 3;
    const bankGap = bankCols === 2 ? 4 : 3;
    const bankBoxW = (CONTENT_WIDTH - (bankGap * (bankCols - 1))) / bankCols;
    const bankBoxH = 12.5;
    const bankRows = Math.ceil(banks.length / bankCols);
    const paymentBlockHeight = 4 + 5 + 9 + 5 + (bankRows * (bankBoxH + bankGap)) + 4;

    ensureSpace(paymentBlockHeight);

    // Subtle divider between Totals and Payment Information
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_X, currentY, RIGHT_X, currentY);
    currentY += 5.5;

    // Payment Information Header
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Payment Information', MARGIN_X, currentY);
    currentY += 4.5;

    doc.setFontSize(7.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`Thank you for your patronage. Please make all payment transfers to: ${orgName.toUpperCase()}`, MARGIN_X, currentY);
    currentY += 5.5;

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Bank Details:', MARGIN_X, currentY);
    currentY += 4;

    banks.forEach((b, i) => {
        const col = i % bankCols;
        const row = Math.floor(i / bankCols);

        const x = MARGIN_X + (col * (bankBoxW + bankGap));
        const y = currentY + (row * (bankBoxH + bankGap));

        doc.setDrawColor(226, 232, 240);
        doc.setFillColor(248, 250, 252);
        doc.setLineWidth(0.25);
        doc.roundedRect(x, y, bankBoxW, bankBoxH, 1.5, 1.5, 'FD');

        doc.setFontSize(6.8);
        doc.setTextColor(51, 65, 85);
        doc.setFont('helvetica', 'bold');
        doc.text(b.name.toUpperCase(), x + 3, y + 4.2);

        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(b.bank, x + 3, y + 9.5);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(b.acc, x + bankBoxW - 3, y + 9.5, { align: 'right' });
    });

    currentY += (bankRows * (bankBoxH + bankGap)) + 4;

    // ---------------------------------------------------------
    // 6. Terms & Conditions and Disclaimer
    // ---------------------------------------------------------
    const terms = 'Initial deposit of 70% is to be paid before the event and balance payable immediately after the event. Cancellation of order will result to only a 70% refund of initial deposit made.';
    const disclaimer = 'In the event of cancellation of order, it should be communicated to our contact person 48 hours before the event. Failure to do so will mean that initial deposit made has been forfeited.';

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    const termsLines = doc.splitTextToSize(terms, CONTENT_WIDTH);
    const disLines = doc.splitTextToSize(disclaimer, CONTENT_WIDTH);
    const termsBlockHeight = 4 + (termsLines.length * 3.5) + 3 + 4 + (disLines.length * 3.5) + 2;

    ensureSpace(termsBlockHeight);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Terms and Conditions:', MARGIN_X, currentY);
    currentY += 4;

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(termsLines, MARGIN_X, currentY);
    currentY += (termsLines.length * 3.5) + 3;

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Disclaimer:', MARGIN_X, currentY);
    currentY += 4;

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(disLines, MARGIN_X, currentY);

    // Brand Footer Bar
    doc.setFillColor(brandColor);
    doc.rect(0, FOOTER_Y, PAGE_WIDTH, FOOTER_HEIGHT, 'F');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bolditalic');
    doc.setTextColor(255, 255, 255);
    doc.text('Thank you for choosing us. We look forward to serving you again soon.', PAGE_WIDTH / 2, FOOTER_Y + 7.5, { align: 'center' });

    if (options.save) {
        doc.save(`Invoice-${invoice.number}.pdf`);
    }

    // Return promise if doc requested (though jsPDF is sync, we are async wrapper now)
    return options.returnDoc ? doc : null;
};

/**
 * Export financial data to Excel
 */
export const exportFinancialDataToExcel = (
    invoices: Invoice[],
    bookkeeping: BookkeepingEntry[],
    filename: string = 'financial-report.xlsx'
) => {
    const wb = XLSX.utils.book_new();

    // Invoices sheet
    const invoicesData = invoices.map(inv => ({
        'Invoice #': inv.number,
        'Date': inv.date,
        'Due Date': inv.dueDate,
        'Type': inv.type,
        'Status': inv.status,
        [`Total (${NAIRA_SYMBOL})`]: inv.totalCents / 100,
        [`Paid (${NAIRA_SYMBOL})`]: inv.paidAmountCents / 100,
        [`Balance (${NAIRA_SYMBOL})`]: (inv.totalCents - inv.paidAmountCents) / 100,
    }));
    const invoicesWS = XLSX.utils.json_to_sheet(invoicesData);
    XLSX.utils.book_append_sheet(wb, invoicesWS, 'Invoices');

    // Bookkeeping sheet
    const bookkeepingData = bookkeeping.map(entry => ({
        'Date': entry.date,
        'Type': entry.type,
        'Category': entry.category,
        'Description': entry.description,
        [`Amount (${NAIRA_SYMBOL})`]: entry.amountCents / 100,
        'Reference': entry.referenceId || '',
    }));
    const bookkeepingWS = XLSX.utils.json_to_sheet(bookkeepingData);
    XLSX.utils.book_append_sheet(wb, bookkeepingWS, 'Bookkeeping');

    // Generate file
    XLSX.writeFile(wb, filename);
};

/**
 * Export employee data to Excel
 */
export const exportEmployeesToExcel = (employees: Employee[], filename: string = 'employees.xlsx') => {
    const data = employees.map(emp => ({
        'ID': emp.id,
        'First Name': emp.firstName,
        'Last Name': emp.lastName,
        'Email': emp.email,
        'Phone': emp.phoneNumber || '',
        'Role': emp.role,
        'Status': emp.status,
        'Date of Employment': emp.dateOfEmployment,
        [`Salary (${NAIRA_SYMBOL})`]: emp.salaryCents / 100,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employees');
    XLSX.writeFile(wb, filename);
};

/**
 * Export contacts to Excel
 */
export const exportContactsToExcel = (contacts: Contact[], filename: string = 'contacts.xlsx') => {
    const data = contacts.map(contact => ({
        'Name': contact.name,
        'Type': contact.type,
        'Email': contact.email || '',
        'Phone': contact.phone || '',
        'Industry': contact.industry || '',
        'Sentiment Score': contact.sentimentScore,
        'Job Title': contact.jobTitle || '',
        'Address': contact.address || '',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
    XLSX.writeFile(wb, filename);
};

/**
 * Export comprehensive report with multiple sheets
 */
export const exportComprehensiveReport = (data: {
    invoices: Invoice[];
    bookkeeping: BookkeepingEntry[];
    employees: Employee[];
    contacts: Contact[];
}) => {
    const wb = XLSX.utils.book_new();

    // Summary sheet
    const orgName = useSettingsStore.getState().settings.name || 'Platform';
    const summaryData = [
        [`${orgName} System Report`],
        ['Generated:', new Date().toLocaleString()],
        [''],
        ['Metric', 'Value'],
        ['Total Invoices', data.invoices.length],
        [`Total Revenue (${NAIRA_SYMBOL})`, data.invoices.reduce((sum, inv) => sum + inv.totalCents, 0) / 100],
        ['Total Employees', data.employees.length],
        ['Total Contacts', data.contacts.length],
        ['Bookkeeping Entries', data.bookkeeping.length],
    ];
    const summaryWS = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWS, 'Summary');

    // Add other sheets
    const invoicesWS = XLSX.utils.json_to_sheet(data.invoices.map(inv => ({
        'Invoice #': inv.number,
        'Date': inv.date,
        'Type': inv.type,
        'Status': inv.status,
        [`Total (${NAIRA_SYMBOL})`]: inv.totalCents / 100,
    })));
    XLSX.utils.book_append_sheet(wb, invoicesWS, 'Invoices');

    const employeesWS = XLSX.utils.json_to_sheet(data.employees.map(emp => ({
        'Name': `${emp.firstName} ${emp.lastName}`,
        'Role': emp.role,
        'Status': emp.status,
        [`Salary (${NAIRA_SYMBOL})`]: emp.salaryCents / 100,
    })));
    XLSX.utils.book_append_sheet(wb, employeesWS, 'Employees');

    const contactsWS = XLSX.utils.json_to_sheet(data.contacts.map(c => ({
        'Name': c.name,
        'Type': c.type,
        'Email': c.email,
        'Phone': c.phone,
    })));
    XLSX.utils.book_append_sheet(wb, contactsWS, 'Contacts');

    XLSX.writeFile(wb, `${orgName.replace(/\s/g, '-')}-Report-${new Date().toISOString().split('T')[0]}.xlsx`);
};

/**
 * Generate PDF Handover Report for Catering Event
 */
export const generateHandoverReport = (event: CateringEvent, monitor: PortionMonitor) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // --- HEADER ---
    doc.setFillColor(63, 81, 181); // Indigo
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Service Handover Report', 14, 18);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Event: ${event.customerName} | Date: ${event.eventDate}`, 14, 28);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);

    // --- METRICS ---
    doc.setTextColor(0, 0, 0);
    const totalGuests = monitor.tables.reduce((sum, t) => sum + t.assignedGuests, 0);
    const servedGuests = monitor.tables.reduce((sum, t) => {
        const tableServedCount = t.seats?.filter((s: any) => s.servingCount > 0).length || 0;
        return sum + tableServedCount;
    }, 0);
    const serviceRate = totalGuests > 0 ? Math.round((servedGuests / totalGuests) * 100) : 0;

    autoTable(doc, {
        startY: 50,
        head: [['Total Guests Expected', 'Guests Served', 'Service Completion Rate', 'Total Tables']],
        body: [[
            event.guestCount.toString(),
            servedGuests.toString(),
            `${serviceRate}%`,
            monitor.tables.length.toString()
        ]],
        theme: 'plain',
        headStyles: { fontSize: 10, textColor: 100 },
        bodyStyles: { fontSize: 14, fontStyle: 'bold' }
    });

    // --- RECONCILIATION & VARIANCE ---
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Reconciliation Summary', 14, finalY);

    // Calculate Variance
    const varianceData = event.items.map(initialItem => {
        const servedCount = monitor.tables.reduce((acc, t) => {
            return acc + (t.servedItems?.find(i => i.itemId === initialItem.inventoryItemId)?.quantity || 0);
        }, 0);
        // Correctly sum seat-level servings for accuracy
        const seatServedCount = monitor.tables.reduce((acc, t) => {
            return acc + (t.seats?.reduce((sAcc: number, s: any) => {
                const seatItemQty = s.servedItems?.filter((si: any) => si.itemId === initialItem.inventoryItemId).reduce((q: number, i: any) => q + i.quantity, 0) || 0;
                return sAcc + seatItemQty;
            }, 0) || 0);
        }, 0);

        const leftoverCount = monitor.leftovers.filter(l => l.itemId === initialItem.inventoryItemId).reduce((sum, l) => sum + l.quantity, 0);
        const variance = initialItem.quantity - seatServedCount - leftoverCount;

        return {
            name: initialItem.name,
            stocked: initialItem.quantity,
            served: seatServedCount,
            leftover: leftoverCount,
            variance: variance,
            status: variance === 0 ? 'Balanced' : variance > 0 ? 'Missing / Unaccounted' : 'Surplus / Data Error'
        };
    });

    autoTable(doc, {
        startY: finalY + 5,
        head: [['Item Name', 'Stock Loaded', 'Served (Consumed)', 'Logged Leftover', 'Variance', 'Status']],
        body: varianceData.map(v => [
            v.name,
            v.stocked,
            v.served,
            v.leftover,
            v.variance > 0 ? `-${v.variance}` : `+${Math.abs(v.variance)}`,
            v.status
        ]),
        theme: 'grid',
        headStyles: { fillColor: [63, 81, 181], textColor: 255 },
        columnStyles: {
            4: { fontStyle: 'bold', textColor: [220, 38, 38] }, // Red for variance column usually
            5: { fontStyle: 'italic' }
        },
        didParseCell: (data) => {
            if (data.section === 'body' && data.column.index === 4) {
                const varianceVal = parseInt(data.cell.raw as string);
                if (varianceVal === 0) data.cell.styles.textColor = [22, 163, 74]; // Green
                else data.cell.styles.textColor = [220, 38, 38]; // Red
            }
        }
    });

    // --- LEFTOVER LOG ---
    const leftoverY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Leftover / Handover Log', 14, leftoverY);

    const leftoverData = monitor.leftovers.length > 0 ? monitor.leftovers.map(l => [
        l.name,
        l.quantity.toString(),
        l.reason,
        new Date(l.loggedAt).toLocaleTimeString()
    ]) : [['No leftovers recorded', '-', '-', '-']];

    autoTable(doc, {
        startY: leftoverY + 5,
        head: [['Item Name', 'Quantity', 'Reason / Note', 'Time Logged']],
        body: leftoverData,
        theme: 'striped',
        headStyles: { fillColor: [234, 179, 8], textColor: 0 }, // Yellow/Orange header
    });

    // --- TABLE SERVICE DETAILS ---
    let currentY = (doc as any).lastAutoTable.finalY + 15;
    doc.text('Table Service Details', 14, currentY);

    // Get waiter names map
    const store = useDataStore.getState();
    const getWaiterName = (id?: string) => {
        if (!id) return 'Unassigned';
        const w = store.employees.find(e => e.id === id);
        return w ? `${w.firstName} ${w.lastName}` : id;
    };

    const tableData = monitor.tables.map(t => {
        const totalServings = t.seats?.reduce((sum: number, s: any) => sum + s.servingCount, 0) || 0;

        // Detailed Seat Summary embedded in row
        // Format: "Seat 1: 2x Item A, 1x Item B"
        const seatDetails = t.seats
            ?.filter((s: any) => s.servingCount > 0)
            .sort((a: any, b: any) => a.number - b.number)
            .map((s: any) => {
                // Get item details
                const items = s.servedItems?.map((i: any) => `${i.quantity}x ${i.name}`).join(', ');
                return `Seat ${s.number}: ${items || (s.servingCount + ' servings')}`;
            })
            .join('\n');

        const detailsStr = [
            t.servedItems.length > 0 ? `${t.servedItems.length} unique items` : '',
            seatDetails ? `\n[Seat Breakdown]\n${seatDetails}` : ''
        ].filter(Boolean).join('\n');

        return [
            t.name,
            t.assignedGuests.toString(),
            totalServings.toString(),
            getWaiterName(t.assignedWaiterId),
            detailsStr || '-'
        ];
    });

    autoTable(doc, {
        startY: currentY + 5,
        head: [['Table Name', 'Guests', 'Total Servings', 'Served By', 'Details (Seat Activity)']],
        body: tableData,
    });



    // --- EVIDENCE PHOTOS ---
    currentY = (doc as any).lastAutoTable.finalY + 15;
    if (monitor.handoverEvidence.length > 0) {
        // Create a new page if not enough space
        if (currentY > 200) {
            doc.addPage();
            currentY = 20;
        }

        doc.text('Handover Evidence', 14, currentY);
        currentY += 10;

        monitor.handoverEvidence.forEach((ev, idx) => {
            if (currentY + 60 > 280) {
                doc.addPage();
            }
            try {
                // Add image (assuming standard aspect ratio for simplicity, scaling to width 80)
                doc.addImage(ev.url, 'JPEG', 14, currentY, 80, 60);
                doc.setFontSize(10);
                doc.text(`Note: ${ev.note}`, 100, currentY + 10);
                doc.text(`Time: ${new Date(ev.timestamp).toLocaleString()}`, 100, currentY + 18);
                currentY += 70;
            } catch (e) {
                doc.text(`[Error loading image ${idx + 1}]`, 14, currentY);
                currentY += 10;
            }
        });
    }

    // --- SIGNATURES ---
    if (currentY + 50 > 280) { // Check for space for signatures
        doc.addPage();
        currentY = 20;
    } else {
        currentY += 20;
    }

    doc.setDrawColor(0);
    doc.setLineWidth(0.5);

    // Host Signature Line
    doc.line(20, currentY + 30, 90, currentY + 30);
    doc.setFontSize(11);
    doc.text('Host Representative Signature', 20, currentY + 40);
    doc.text('Date: ________________', 20, currentY + 50);

    // Supervisor Signature Line
    doc.line(120, currentY + 30, 190, currentY + 30);
    doc.text('Event Supervisor Signature', 120, currentY + 40);
    doc.text('Date: ________________', 120, currentY + 50);

    // Output as Blob URL and Open in New Window (Preview)
    // Only if returnDoc is not true (handle separately), this function is for Handover only
    // It seems generateHandoverReport hasn't been modified to accept returnDoc, so leaving it.
    // However, the original code had `doc.output('blob')` and `window.open`.
    // We should keep it.

    // Note: generateHandoverReport is not async here, it uses the doc.output('blob') directly. 
    // This function doesn't seem to be used in the current context of failure, but included in file.

    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    window.open(blobUrl, '_blank');

    // cleanup
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
};
