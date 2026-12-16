import React, { useEffect, useState } from 'react';
import { Printer, Download, ArrowLeft, Loader2, Share2, CreditCard, ShoppingBag, Truck, ExternalLink, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDataStore } from '../store/useDataStore';
import { getIndustryConfig } from '../config/industryProfiles';
import { useSettingsStore } from '../store/useSettingsStore';
import { Invoice, Contact, InvoiceStatus } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { generateInvoicePDF, calculateInvoiceTotals, getInvoiceBankDetails } from '../utils/exportUtils';
import { NAIRA_SYMBOL } from '../utils/finance';
import { ReceivePaymentModal } from './FulfillmentHub';


// Brand Colors
const BRAND_COLOR = '#4F46E5'; // Default Indigo
const ACCENT_COLOR = '#EEF2FF'; // Light Indigo

export interface InvoicePrototypeProps {
    invoiceId?: string;
    onClose?: () => void;
    isModal?: boolean;
}

export const InvoicePrototype: React.FC<InvoicePrototypeProps> = ({ invoiceId, onClose, isModal }) => {
    const navigate = useNavigate();
    const params = useParams<{ id: string }>();
    const id = invoiceId || params.id;
    const { invoices, contacts, bankAccounts, cateringEvents } = useDataStore();
    const { settings } = useSettingsStore();

    const [invoice, setInvoice] = useState<Invoice | null>(null);
    const [customer, setCustomer] = useState<Contact | null>(null);
    const [loading, setLoading] = useState(true);
    const [isReceivePaymentOpen, setIsReceivePaymentOpen] = useState(false);
    const [fulfillmentType, setFulfillmentType] = useState<'pickup' | 'delivery'>('delivery');

    useEffect(() => {
        if (id) {
            const foundInvoice = invoices.find(inv => inv.id === id);
            if (foundInvoice) {
                setInvoice(foundInvoice);
                setFulfillmentType(foundInvoice.fulfillmentType ?? 'delivery');
                const foundCustomer = contacts.find(c => c.id === foundInvoice.contactId);
                setCustomer(foundCustomer || null);
            }
            setLoading(false);
        }
    }, [id, invoices, contacts]);

    const handleFulfillmentChange = async (newType: 'pickup' | 'delivery') => {
        setFulfillmentType(newType);
        if (invoice) {
            const updated = { ...invoice, fulfillmentType: newType };
            setInvoice(updated);
            await useDataStore.getState().addInvoice(updated);
        }
    };

    if (loading) {
        return (
            <div className={isModal ? "fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" : "min-h-screen flex items-center justify-center bg-slate-100"}>
                <div className={isModal ? "bg-white p-6 rounded-2xl shadow-xl flex items-center gap-3 text-slate-700" : ""}>
                    <Loader2 className="animate-spin text-indigo-600" size={28} />
                    {isModal && <span className="font-bold text-sm">Loading invoice...</span>}
                </div>
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className={isModal ? "fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in" : "min-h-screen p-8 bg-slate-100 flex flex-col items-center justify-center text-center"}>
                <div className={isModal ? "bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl" : "flex flex-col items-center"}>
                    <h2 className="text-2xl font-black text-slate-800 mb-2">Invoice Not Found</h2>
                    <p className="text-slate-500 mb-6">The requested invoice ID could not be located.</p>
                    {isModal ? (
                        <button
                            onClick={onClose}
                            className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-slate-800 transition-all cursor-pointer"
                        >
                            Close
                        </button>
                    ) : useAuthStore.getState().user && (
                        <button
                            onClick={() => navigate('/finance')}
                            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-slate-800 transition-all"
                        >
                            <ArrowLeft size={16} /> Return to Finance
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // Calculations using unified helper
    const totals = calculateInvoiceTotals(invoice, settings);

    const standardSubtotal = invoice.lines.reduce((acc, l) => acc + (l.quantity * l.unitPriceCents), 0) / 100;
    const subtotal = totals.subtotalCents / 100;
    const serviceCharge = totals.serviceChargeCents / 100;
    const vat = totals.vatCents / 100;
    const totalAmount = totals.totalCents / 100;
    const paidAmount = totals.paidAmountCents / 100;
    const balanceDue = totals.balanceDueCents / 100;
    const isCuisine = totals.isCuisine;
    const taxFeatures = { serviceChargeRate: totals.serviceChargeRate, vatRate: totals.vatRate };

    // Calculate discount from unified helper (respecting Cuisine 0% SC/VAT & line/order discounts)
    const impliedStandardTotal = totals.standardTotalCents / 100;
    const discountAmount = totals.discountCents / 100;
    const hasDiscount = discountAmount > 0.01;

    // Fallback Customer Data
    const customerName = customer?.name || 'Valued Customer';
    const customerEmail = customer?.email || '';

    // Organization Data
    const inferredCategory = invoice.category;
    const isBanquet = invoice.category === 'Banquet' || invoice.category === 'Banquet Orders';
    const orgName = (isCuisine || !isBanquet) ? 'Xquisite Cuisine' : (settings.name || 'Organization');
    const orgAddress = settings.address || '';
    const orgPhone = settings.contactPhone || '';
    const orgTin = settings.firs_tin;
    const orgLogo = settings.logo || "https://raw.githubusercontent.com/lucide-react/lucide/main/icons/shopping-bag.svg";
    const activeBrandColor = settings.brandColor || BRAND_COLOR;

    const currentUser = useAuthStore.getState().user;
    const isInternalStaff = !!currentUser && currentUser.role?.toLowerCase() !== 'customer';

    const banks = getInvoiceBankDetails(bankAccounts, settings, isCuisine || invoice);

    const linkedEvent = cateringEvents.find(e => e.financials?.invoiceId === invoice.id);
    const resolvedFulfillmentDate = (invoice as any).fulfillmentDate || (invoice as any).eventDate || linkedEvent?.eventDate || invoice.date;
    const formatDisplayDate = (val?: string, fallback?: string) => {
        const raw = val || fallback;
        if (!raw) return '-';
        const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw.trim());
        const d = iso ? new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])) : new Date(raw);
        return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const handleDownloadPDF = async () => {
        if (!invoice) return;
        const pdfInvoice = { ...invoice, category: inferredCategory, fulfillmentType, fulfillmentDate: resolvedFulfillmentDate };
        await generateInvoicePDF(pdfInvoice, customer || undefined, settings, { save: true });
    };

    const handleSharePDF = async () => {
        if (!invoice) return;
        try {
            const pdfInvoice = { ...invoice, category: inferredCategory, fulfillmentType, fulfillmentDate: resolvedFulfillmentDate };
            const doc = await generateInvoicePDF(pdfInvoice, customer || undefined, settings, { save: false, returnDoc: true }) as any;
            const pdfBlob = doc.output('blob');
            const file = new File([pdfBlob], `Invoice-${invoice.number}.pdf`, { type: 'application/pdf' });

            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: `Invoice ${invoice.number}`,
                    text: `Please find attached invoice ${invoice.number}.`
                });
            } else {
                doc.save(`Invoice-${invoice.number}.pdf`);
                alert("Direct PDF sharing not supported on this browser. PDF downloaded instead.");
            }
        } catch (err) {
            console.error("PDF Share failed", err);
            if ((err as Error).name !== 'AbortError') {
                handleDownloadPDF();
            }
        }
    };

    const handleCopyShareText = async () => {
        if (!invoice) return;
        const summary = `
*INVOICE SUMMARY: ${invoice.number}*
Customer: ${customerName}
Fulfillment: ${fulfillmentType === 'pickup' ? 'Store Pick Up' : 'Standard Delivery'}
Date: ${new Date(invoice.date).toLocaleDateString('en-GB')}
Due: ${new Date(invoice.dueDate || invoice.date).toLocaleDateString('en-GB')}

*FEES:*
Subtotal: ₦${subtotal.toLocaleString()}${hasDiscount ? `\nDiscount: -₦${discountAmount.toLocaleString()}` : ''}
Service Charge: ₦${serviceCharge.toLocaleString()}
VAT: ₦${vat.toLocaleString()}
*TOTAL DUE: ₦${totalAmount.toLocaleString()}*

*BANK DETAILS:*
${banks.map(a => `${a.bank} (${orgName}): ${a.acc}`).join('\n')}

Link: ${window.location.href}
        `.trim();

        await navigator.clipboard.writeText(summary);
        alert("Invoice summary copied to clipboard!");
    };

    const content = (
        <div className={`font-sans print:p-0 print:bg-white text-slate-900 ${isModal ? 'bg-slate-50 rounded-3xl shadow-2xl overflow-hidden max-w-4xl w-full max-h-[92vh] flex flex-col my-auto border border-slate-200' : 'min-h-screen bg-slate-100 p-8'}`}>
            {/* Control Bar */}
            <div className={`max-w-4xl w-full mx-auto ${isModal ? 'p-4 border-b border-slate-200 bg-white/95 sticky top-0 z-20 backdrop-blur-md shadow-sm' : 'mb-8'} flex justify-between items-center print:hidden`}>
                <div>
                    {isModal ? (
                        <button
                            onClick={onClose}
                            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors font-bold text-sm bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl cursor-pointer"
                        >
                            <ArrowLeft size={18} />
                            <span>Back</span>
                        </button>
                    ) : useAuthStore.getState().user && (
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors font-bold"
                        >
                            <ArrowLeft size={20} />
                            <span className="font-bold">Back</span>
                        </button>
                    )}
                </div>
                <div className="flex gap-2.5 items-center flex-wrap justify-end">
                    {isModal && (
                        <button
                            onClick={() => window.open(`#/invoice/${id}`, '_blank')}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-full shadow-sm text-slate-700 font-bold hover:shadow-md hover:bg-slate-50 transition-all text-xs cursor-pointer"
                            title="Open in standalone tab"
                        >
                            <ExternalLink size={14} /> Open in Tab
                        </button>
                    )}
                    {balanceDue > 0 && isInternalStaff && (
                        <button
                            onClick={() => setIsReceivePaymentOpen(true)}
                            className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 text-white rounded-full shadow-md font-bold hover:bg-emerald-700 hover:shadow-lg transition-all text-xs cursor-pointer"
                        >
                            <CreditCard size={15} /> Receive Payment ({NAIRA_SYMBOL}{balanceDue.toLocaleString('en-NG', { minimumFractionDigits: 2 })})
                        </button>
                    )}
                    <button onClick={() => window.print()} className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full shadow-sm text-slate-700 font-bold hover:shadow-md transition-all text-xs border border-slate-200 cursor-pointer">
                        <Printer size={15} /> Print
                    </button>
                    <button
                        onClick={handleDownloadPDF}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full shadow-sm text-slate-700 font-bold hover:shadow-md transition-all text-xs border border-slate-200 cursor-pointer"
                    >
                        <Download size={15} /> PDF
                    </button>
                    <button
                        onClick={handleSharePDF}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-full shadow-md font-bold hover:shadow-lg transition-all text-xs cursor-pointer"
                    >
                        <Share2 size={15} /> Share PDF
                    </button>
                    <button
                        onClick={handleCopyShareText}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-full shadow-md font-bold hover:shadow-lg transition-all text-xs cursor-pointer"
                    >
                        <Share2 size={15} /> Copy Summary
                    </button>
                    {isModal && (
                        <button
                            onClick={onClose}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all ml-1 cursor-pointer"
                            title="Close"
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            {/* Scrollable invoice wrapper */}
            <div className={isModal ? 'overflow-y-auto flex-1 p-6' : ''}>
                {/* Invoice Container */}
                <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl overflow-hidden print:shadow-none print:max-w-none print:w-full border border-slate-100">

                {/* Header */}
                <div className="p-10 pb-6 print:p-5 print:pb-3">
                    <div className="flex justify-between items-start">
                        {/* Logo / Brand Area */}
                        <div>
                            <img src={orgLogo} alt={orgName} className="h-20 print:h-12 object-contain mb-2 print:mb-1" />
                        </div>

                        {/* Company Address */}
                        <div className="text-right text-xs print:text-[10px] text-slate-600 leading-relaxed font-medium">
                            <p className="font-bold text-slate-800">{orgName}</p>
                            {/* Simple address formatting - split by comma if desired or just display */}
                            <p className="whitespace-pre-wrap">{orgAddress}</p>
                            {orgPhone && <p className="mt-2 print:mt-1 text-slate-900 font-bold">Tel: {orgPhone}</p>}
                            {orgTin && <p>TIN: {orgTin}</p>}
                        </div>
                    </div>
                </div>

                <div className="px-10 print:px-5">
                    <div className="w-full h-0.5" style={{ backgroundColor: ACCENT_COLOR }}></div>
                    <div className="w-full h-px" style={{ backgroundColor: ACCENT_COLOR }}></div>
                </div>

                {/* Bill To & Invoice Details */}
                <div className="p-10 print:p-5 grid grid-cols-2 gap-10 print:gap-6">
                    <div>
                        <h3 className="text-xs print:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 print:mb-1.5">Bill To</h3>
                        <p className="font-bold text-slate-800 text-lg print:text-base">{customerName}</p>

                        <p className="text-slate-500 text-sm print:text-xs mt-1">{customerEmail}</p>
                        {customer?.address && <p className="text-slate-500 text-sm print:text-xs mt-1">{customer.address}</p>}

                        {/* Fulfillment Option Selector & Badge */}
                        <div className="mt-5 print:mt-2 pt-3 print:pt-1 border-t border-slate-100 print:border-none">
                            <div className="flex items-center gap-2 mb-2 print:mb-0">
                                <span className="text-xs print:text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fulfillment Option:</span>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 print:px-2 print:py-0.5 rounded-full text-xs print:text-[10px] font-bold ${fulfillmentType === 'pickup' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-blue-100 text-blue-900 border border-blue-300'}`}>
                                    {fulfillmentType === 'pickup' ? <ShoppingBag size={14} /> : <Truck size={14} />}
                                    {fulfillmentType === 'pickup' ? 'Store Pick Up' : 'Standard Delivery'}
                                </span>
                            </div>
                            <div className="flex gap-2 print:hidden">
                                <button
                                    onClick={() => handleFulfillmentChange('pickup')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${fulfillmentType === 'pickup' ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    <ShoppingBag size={14} /> Store Pick Up
                                </button>
                                <button
                                    onClick={() => handleFulfillmentChange('delivery')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${fulfillmentType === 'delivery' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    <Truck size={14} /> Standard Delivery
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-end">
                        <div className="border-2 px-6 py-1.5 print:px-4 print:py-1 rounded-lg mb-5 print:mb-2 transform rotate-[-2deg]" style={{ borderColor: activeBrandColor }}>
                            <h2 className="text-2xl print:text-lg font-serif uppercase tracking-widest" style={{ color: activeBrandColor }}>
                                {invoice.status === InvoiceStatus.PROFORMA ? 'Pro-forma Invoice' : 'Invoice'}
                            </h2>
                        </div>

                        <div className="w-full max-w-xs space-y-1.5 print:space-y-1">
                            <div className="flex justify-between text-sm print:text-xs">
                                <span className="font-bold text-slate-600">Invoice Number:</span>
                                <span className="font-medium text-slate-900">{invoice.number}</span>
                            </div>
                            <div className="flex justify-between text-sm print:text-xs">
                                <span className="font-bold text-slate-600">Invoice Date:</span>
                                <span className="font-medium text-slate-900">{formatDisplayDate(invoice.date)}</span>
                            </div>
                            <div className="flex justify-between text-sm print:text-xs">
                                <span className="font-bold text-slate-600">Fulfillment Date:</span>
                                <span className="font-medium text-slate-900">{formatDisplayDate(resolvedFulfillmentDate, invoice.date)}</span>
                            </div>
                            <div className="flex justify-between text-sm print:text-xs">
                                <span className="font-bold text-slate-600">Payment Due:</span>
                                <span className="font-medium text-slate-900">{formatDisplayDate(invoice.dueDate, invoice.date)}</span>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Line Items */}
                <div className="px-10 pb-8 print:px-5 print:pb-4 pt-0 w-full overflow-hidden">
                    <table className="w-full table-fixed">
                        <thead>
                            <tr className="border-b-2 border-slate-100">
                                <th className="text-left py-3 print:py-2 text-xs print:text-[10px] font-bold text-slate-600 uppercase w-3/5">Items</th>
                                <th className="text-center py-3 print:py-2 text-xs print:text-[10px] font-bold text-slate-600 uppercase w-[10%] whitespace-nowrap">Qty</th>
                                <th className="text-right py-3 print:py-2 text-xs print:text-[10px] font-bold text-slate-600 uppercase w-[15%]">Price</th>
                                <th className="text-right py-3 print:py-2 text-xs print:text-[10px] font-bold text-slate-600 uppercase w-[15%]">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {invoice.lines.map((item, index) => {
                                const originalPrice = item.unitPriceCents / 100;
                                const grossLine = item.quantity * item.unitPriceCents;
                                const effectiveLineCents = (item.manualPriceCents !== undefined && item.manualPriceCents !== null)
                                    ? (item.quantity * item.manualPriceCents)
                                    : Math.max(0, grossLine - (item.discountCents || 0));
                                const effectivePrice = item.quantity > 0 ? (effectiveLineCents / item.quantity) / 100 : originalPrice;
                                const isDiscounted = effectiveLineCents < grossLine;
                                const lineTotal = effectiveLineCents / 100;

                                return (
                                    <tr key={item.id} className="group hover:bg-slate-50/50 print:break-inside-avoid">
                                        <td className="py-3.5 print:py-2 pr-6 align-top break-words">
                                            <p className="text-xs print:text-[11px] font-medium text-slate-800 leading-snug whitespace-pre-wrap">{item.description}</p>
                                        </td>
                                        <td className="py-3.5 print:py-2 text-center align-top text-xs print:text-[11px] font-medium text-slate-600">{item.quantity}</td>
                                        <td className="py-3.5 print:py-2 text-right align-top text-xs print:text-[11px] font-medium text-slate-600">
                                            {isDiscounted ? (
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[10px] text-slate-400 line-through decoration-slate-300">{NAIRA_SYMBOL}{originalPrice.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                                                    <span className="text-orange-500 font-bold">{NAIRA_SYMBOL}{effectivePrice.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                                                </div>
                                            ) : (
                                                `${NAIRA_SYMBOL}${originalPrice.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
                                            )}
                                        </td>
                                        <td className="py-3.5 print:py-2 text-right align-top text-xs print:text-[11px] font-bold text-slate-800">
                                            {NAIRA_SYMBOL}{lineTotal.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>

                    </table>
                </div>

                {/* Summary Section - Rendered FIRST before Payment Info & Bank Details */}
                <div className="px-10 pb-6 print:px-5 print:pb-4 flex flex-col items-end print:break-inside-avoid">
                    <div className="w-1/2 max-w-sm space-y-2 print:space-y-1">
                        <div className="flex justify-between items-center text-xs print:text-[11px]">
                            <span className="font-bold text-slate-600 uppercase">Subtotal:</span>
                            <span className="font-medium text-slate-900">{NAIRA_SYMBOL}{subtotal.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                        </div>
                        {!isCuisine && (
                            <div className="flex justify-between items-center text-xs print:text-[11px]">
                                <span className="font-bold text-slate-600 uppercase">Service Charge ({Math.round(taxFeatures.serviceChargeRate * 100)}%):</span>
                                <span className="font-medium text-slate-900">{NAIRA_SYMBOL}{serviceCharge.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                            </div>
                        )}
                        {!isCuisine && (
                            <div className="flex justify-between items-center text-xs print:text-[11px]">
                                <span className="font-bold text-slate-600 uppercase">VAT ({(taxFeatures.vatRate * 100).toFixed(1)}%):</span>
                                <span className="font-medium text-slate-900">{NAIRA_SYMBOL}{vat.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                            </div>
                        )}
                        {isCuisine && (
                            <>
                                <div className="flex justify-between items-center text-xs print:text-[11px]">
                                    <span className="font-bold text-slate-400 uppercase">Service Charge (0%):</span>
                                    <span className="font-medium text-slate-400">{NAIRA_SYMBOL}0.00</span>
                                </div>
                                <div className="flex justify-between items-center text-xs print:text-[11px]">
                                    <span className="font-bold text-slate-400 uppercase">VAT (0%):</span>
                                    <span className="font-medium text-slate-400">{NAIRA_SYMBOL}0.00</span>
                                </div>
                            </>
                        )}
                        <div className="w-full h-px bg-slate-200 my-1.5"></div>

                        {hasDiscount && (
                            <div className="flex justify-between items-center text-xs print:text-[11px]">
                                <span className="font-bold text-slate-400 uppercase">Standard Total:</span>
                                <span className="font-medium text-slate-400 line-through decoration-slate-300">{NAIRA_SYMBOL}{impliedStandardTotal.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                            </div>
                        )}

                        <div className="flex justify-between items-center text-xs print:text-[11px]">
                            <span className="font-bold text-slate-600 uppercase">Total Amount:</span>
                            <span className="font-bold text-slate-900 text-base print:text-sm">{NAIRA_SYMBOL}{totalAmount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                        </div>

                        {hasDiscount && (
                            <div className="flex justify-between items-center text-xs bg-green-50 p-2 rounded text-green-700">
                                <span className="font-bold uppercase">You Save:</span>
                                <span className="font-bold">{NAIRA_SYMBOL}{discountAmount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-xs print:text-[11px]">
                            <span className="font-medium text-slate-500">Amount Paid:</span>
                            <span className="font-medium text-slate-800">{NAIRA_SYMBOL}{paidAmount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="pt-3 print:pt-2 border-t border-slate-200 flex justify-between items-end">
                            <div className="px-3 py-1 bg-slate-100 rounded text-[10px] font-bold text-slate-500 uppercase tracking-wider">Balance Due</div>
                            <div className="text-2xl print:text-xl font-black text-slate-900 border-b-2 border-slate-900 pb-0.5">
                                {NAIRA_SYMBOL}{balanceDue.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                            </div>
                        </div>

                        {balanceDue > 0 && isInternalStaff && (
                            <div className="pt-2 print:hidden w-full">
                                <button
                                    onClick={() => setIsReceivePaymentOpen(true)}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-sm"
                                >
                                    <CreditCard size={18} /> Receive Payment ({NAIRA_SYMBOL}{balanceDue.toLocaleString('en-NG', { minimumFractionDigits: 2 })})
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Section: Payment Info & Bank Details (STRICTLY AFTER Total Sum) */}
                <div className="px-10 pb-8 pt-4 print:px-5 print:pb-4 print:pt-3 border-t border-slate-100 grid grid-cols-1 gap-6 print:gap-3 print:break-inside-avoid">
                    <div>
                        <h4 className="font-bold text-slate-800 mb-1.5 text-sm print:text-xs">Payment Information</h4>
                        <div className="text-xs print:text-[10px] text-slate-600 leading-relaxed">
                            <p className="mb-3 print:mb-2">Thank you for your patronage. Please make all payment transfers to: <span className="font-bold text-slate-800 uppercase">{orgName}</span></p>

                            <p className="font-bold underline mb-2 print:mb-1.5">Bank Details:</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 print:gap-2 mb-4 print:mb-3">
                                {banks.map((acc, idx) => (
                                    <div key={idx} className="p-2.5 print:p-2 bg-slate-50 border border-slate-200 rounded-lg">
                                        <span className="font-bold block text-slate-800 text-[10px] print:text-[9px] uppercase mb-0.5">{acc.name}</span>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-600 text-[10px] font-medium">{acc.bank}</span>
                                            <span className="font-mono font-bold text-slate-900 text-xs print:text-[11px]">{acc.acc}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <p className="mb-2 print:mb-1">All goods remain the property of the vendor until full payment is received. Payment is required within the stated due date.</p>

                            <p>Thank you for your business. For any inquiries, please contact our support team.</p>
                        </div>
                    </div>
                </div>

                <div className="p-4 text-white text-center print:hidden" style={{ backgroundColor: activeBrandColor }}>
                    <p className="font-sans font-bold uppercase tracking-widest text-sm">Thank You For Your Patronage</p>
                </div>
                {/* Print-only footer to ensure color bar appears if background graphics enabled */}
                <div className="hidden print:block p-2 text-white text-center text-[10px] font-bold mt-2 print:break-inside-avoid" style={{ backgroundColor: activeBrandColor }}>
                    {orgName}
                </div>

            </div>
            </div>

            {/* Receive Payment Modal */}
            {isReceivePaymentOpen && (
                <ReceivePaymentModal
                    invoice={invoice}
                    totalCents={totals.totalCents}
                    onClose={() => setIsReceivePaymentOpen(false)}
                    onSuccess={() => setIsReceivePaymentOpen(false)}
                />
            )}
        </div>
    );

    if (isModal) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
                {content}
            </div>
        );
    }

    return content;
};
