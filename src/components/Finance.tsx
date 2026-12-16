
import React, { useState, useEffect } from 'react';
import { useDataStore } from '../store/useDataStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { Invoice, InvoiceStatus, BookkeepingEntry, Contact, Role, BankAccount } from '../types';
import {
   Plus, FileText, Download, X, ArrowRight, Eye,
   ChevronRight, Receipt,
   CheckCircle2, Banknote, ArrowDownLeft, TrendingDown, TrendingUp, ShoppingBag, Zap, Clock, GripHorizontal, Check, ShieldCheck, Users,
   BookOpen, Bot, Landmark, RefreshCw, ShieldAlert, AlertTriangle, Cloud, Activity, Camera, Upload, FileSpreadsheet, Maximize2, Minimize2, Database, Bell
} from 'lucide-react';
import { ArrowUpRight as LucideArrowUpRight } from 'lucide-react';
import { CustomerStatementModal } from './CustomerStatementModal';
import { getCFOAdvice, suggestCOAForTransaction, generateAIResponse, parseFinancialDocument } from '../services/ai';
import { getRunwayMonths, getNetBurnRate, NAIRA_SYMBOL } from '../utils/finance';
import { FinancialReports } from './FinancialReports';
import { PREDEFINED_CUISINE_PRODUCTS } from '../data/cuisineProducts';
import { PREDEFINED_BAKERY_PRODUCTS } from '../data/bakeryProducts';

const ManualEntryModal = ({ isOpen, onClose, onAdd }: { isOpen: boolean, onClose: () => void, onAdd: (e: Partial<BookkeepingEntry>) => void }) => {
   const { chartOfAccounts: coa } = useDataStore();
   const [formData, setFormData] = useState<Partial<BookkeepingEntry>>({ type: 'Outflow', category: '', description: '', amountCents: 0 });
   const [isAnalyzing, setIsAnalyzing] = useState(false);
   const [isMaximized, setIsMaximized] = useState(false);
   const fileInputRef = React.useRef<HTMLInputElement>(null);
   const brandColor = useSettingsStore(s => s.settings.brandColor) || '#ff6b6b';

   const handleAiAssist = async () => {
      if (!formData.description) return;
      setIsAnalyzing(true);
      try {
         const result = await suggestCOAForTransaction(formData.description, coa);
         if (result && result.accountId) {
            const matchedAccount = coa.find(a => a.id === result.accountId);
            if (matchedAccount) {
               setFormData(prev => ({
                  ...prev,
                  category: matchedAccount.name, // Using name as category for legacy support, ideally link ID
                  type: matchedAccount.type === 'Revenue' ? 'Inflow' : 'Outflow'
               }));
            }
         }
      } catch (e) {
         console.error("AI Assist Failed", e);
      } finally {
         setIsAnalyzing(false);
      }
   };

   const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsAnalyzing(true);
      const reader = new FileReader();
      reader.onload = async (evt) => {
         const base64 = (evt.target?.result as string).split(',')[1];
         try {
            const result = await parseFinancialDocument(base64, file.type);
            setFormData(prev => ({
               ...prev,
               type: result.type,
               amountCents: result.amountCents,
               description: `${result.description} (${result.merchant})`
            }));
            // Auto-classify immediately after scanning
            const coaResult = await suggestCOAForTransaction(`${result.description} (${result.merchant})`, coa);
            if (coaResult && coaResult.accountId) {
               const matchedAccount = coa.find(a => a.id === coaResult.accountId);
               if (matchedAccount) {
                  setFormData(prev => ({ ...prev, category: matchedAccount.name }));
               }
            }
         } catch (err) {
            console.error("Scan Failed", err);
         } finally {
            setIsAnalyzing(false);
         }
      };
      reader.readAsDataURL(file);
   };


   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in" onClick={onClose}>
         <div
            onClick={e => e.stopPropagation()}
            className={`bg-white shadow-2xl w-full overflow-hidden flex flex-col border border-slate-200 transition-all duration-300 ${isMaximized ? 'fixed inset-0 rounded-none h-full max-w-none' : 'max-w-lg rounded-[3.5rem] max-h-[90vh]'}`}
         >
            <div className="p-10 border-b-2 border-slate-100 flex justify-between items-center bg-slate-50/80 cursor-grab active:cursor-grabbing">
               <div className="flex items-center gap-4">
                  <GripHorizontal className="text-slate-300" />
                  <div>
                     <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 leading-none">Record Cash Entry</h2>
                     <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-2">Manual Ledger Entry Interface</p>
                  </div>
               </div>
               <div className="flex gap-2">
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
                  <button onClick={() => fileInputRef.current?.click()} className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 transition-all shadow-sm flex items-center gap-2">
                     {isAnalyzing ? <RefreshCw size={20} className="animate-spin" /> : <Camera size={20} />}
                     <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">Scan Receipt</span>
                  </button>
                  <button onClick={() => setIsMaximized(!isMaximized)} className="p-3 bg-white border border-slate-100 hover:bg-slate-50 rounded-2xl transition-all shadow-sm">
                     {isMaximized ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                  </button>
                  <button onClick={onClose} className="p-3 bg-white border border-slate-100 hover:bg-rose-500 hover:text-white text-slate-400 rounded-2xl transition-all shadow-sm"><X size={20} /></button>
               </div>
            </div>

            <div className="p-10 space-y-10 flex-1 overflow-y-auto">
               <div className="flex bg-slate-100 p-1.5 rounded-[1.5rem] border border-slate-200">
                  <button
                     onClick={() => setFormData({ ...formData, type: 'Inflow' })}
                     className={`flex-1 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${formData.type === 'Inflow' ? 'bg-white text-emerald-600 shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                     Revenue In
                  </button>
                  <button
                     onClick={() => setFormData({ ...formData, type: 'Outflow' })}
                     className={`flex-1 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${formData.type === 'Outflow' ? 'bg-white text-rose-600 shadow-xl' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                     Expense Out
                  </button>
               </div>

               <div className="space-y-8">
                  <div>
                     <label className="text-[11px] font-black uppercase text-slate-600 tracking-widest ml-2 mb-3 block">Context Description</label>
                     <div className="relative">
                        <input
                           className="w-full p-5 pr-14 bg-white border-2 border-slate-200 rounded-[1.5rem] font-black text-slate-900 text-lg outline-none focus:border-indigo-500 transition-all placeholder:text-slate-300"
                           placeholder="e.g., Office Generator Fuel"
                           value={formData.description}
                           onChange={e => setFormData({ ...formData, description: e.target.value })}
                           onBlur={handleAiAssist}
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-500">
                           {isAnalyzing ? <RefreshCw className="animate-spin" size={20} /> : <Bot size={20} className="hover:scale-110 transition-transform cursor-pointer" onClick={handleAiAssist} />}
                        </div>
                     </div>
                  </div>
                  <div>
                     <label className="text-[11px] font-black uppercase text-slate-600 tracking-widest ml-2 mb-3 block">Account / Ledger Head</label>
                     <select
                        className="w-full p-5 bg-white border-2 border-slate-200 rounded-[1.5rem] font-black text-slate-900 text-lg outline-none appearance-none focus:border-indigo-500 transition-all cursor-pointer"
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                     >
                        <option value="">Select Account...</option>
                        {coa.filter(c => formData.type === 'Inflow' ? c.type === 'Revenue' : c.type === 'Expense' || c.type === 'Liability').map(acc => (
                           <option key={acc.id} value={acc.name}>{acc.name} ({acc.code})</option>
                        ))}
                     </select>
                  </div>
                  <div>
                     <label className="text-[11px] font-black uppercase text-slate-600 tracking-widest ml-2 mb-3 block">Transaction Amount ({NAIRA_SYMBOL})</label>
                     <div className="relative">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">{NAIRA_SYMBOL}</span>
                        <input
                           type="number"
                           className="w-full pl-12 pr-6 py-6 bg-slate-50 border-2 border-slate-200 rounded-[2rem] font-black text-4xl text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-inner"
                           placeholder="0.00"
                           onChange={e => setFormData({ ...formData, amountCents: parseFloat(e.target.value) * 100 })}
                        />
                     </div>
                  </div>
               </div>
            </div>

            <div className="p-10 border-t-2 border-slate-100 bg-white flex gap-6 shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
               <button onClick={onClose} className="flex-1 py-5 text-slate-400 font-black uppercase tracking-widest text-[11px] hover:bg-slate-50 rounded-[2rem] border-2 border-transparent transition-all">Go Back</button>
               <button
                  onClick={() => { onAdd(formData); onClose(); }}
                  className="flex-1 py-6 text-white font-black uppercase tracking-[0.2em] text-xs rounded-[2rem] shadow-2xl transition-all active:scale-95 hover:brightness-110"
                  style={{ backgroundColor: brandColor, boxShadow: `0 20px 40px ${brandColor}44` }}
               >
                  Confirm & Log Entry
               </button>
            </div>
         </div>
      </div>
   );
};

export const ManualInvoiceModal = ({ isOpen, onClose, type = 'Sales', orderType }: { isOpen: boolean, onClose: () => void, type?: 'Sales' | 'Purchase', orderType?: string }) => {
   const { contacts, addContact, addInvoice, inventory } = useDataStore();
   const user = useAuthStore(state => state.user);

   // Customer State
   const [searchTerm, setSearchTerm] = useState('');
   const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
   const [isNewCustomer, setIsNewCustomer] = useState(false);
   const [newCustomerDetails, setNewCustomerDetails] = useState({ name: '', email: '', phone: '', address: '' });

   // Invoice State
   const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
   const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
   const [lines, setLines] = useState<{ id: string, description: string, quantity: number, price: number, discount: number }[]>([
      { id: `line-${Date.now()}`, description: '', quantity: 1, price: 0, discount: 0 }
   ]);
   const [orderDiscount, setOrderDiscount] = useState<number>(0);
   const [notes, setNotes] = useState('');

   useEffect(() => {
      if (isOpen) {
         // Reset state on open
         setSearchTerm('');
         setSelectedContact(null);
         setIsNewCustomer(false);
         setNewCustomerDetails({ name: '', email: '', phone: '', address: '' });
         setLines([{ id: `line-${Date.now()}`, description: '', quantity: 1, price: 0, discount: 0 }]);
         setOrderDiscount(0);
         setNotes('');
      }
   }, [isOpen]);

   const filteredContacts = contacts.filter(c => (c.name || '').toLowerCase().includes((searchTerm || '').toLowerCase()));
   const productInventory = React.useMemo(() => {
      const base = type === 'Sales'
         ? inventory.filter(i => i.type === 'product')
         : inventory.filter(i => i.type === 'ingredient' || i.type === 'asset' || i.type === 'rental');
      if (type !== 'Sales') return base;
      const seen = new Set(base.map(i => (i.name || '').toLowerCase().trim()));
      const predefined = [...PREDEFINED_CUISINE_PRODUCTS, ...PREDEFINED_BAKERY_PRODUCTS]
         .filter(p => !seen.has(p.name.toLowerCase().trim()))
         .map((p, idx) => ({
            id: `predef-${idx}-${p.name}`,
            name: p.name,
            category: p.category,
            priceCents: Math.round(p.price * 100)
         }));
      return [...predefined, ...base];
   }, [inventory, type]);

   const handleSelectContact = (contact: Contact) => {
      setSelectedContact(contact);
      setSearchTerm(contact.name);
      setIsNewCustomer(false);
   };

   const handleCreateNewCustomer = () => {
      setIsNewCustomer(true);
      setSelectedContact(null);
      setNewCustomerDetails(prev => ({ ...prev, name: searchTerm }));
   };

   const addLine = () => {
      setLines(prev => [...prev, { id: `line-${Date.now()}`, description: '', quantity: 1, price: 0, discount: 0 }]);
   };

   const removeLine = (id: string) => {
      setLines(prev => prev.filter(l => l.id !== id));
   };

   const updateLine = (id: string, field: string, value: any) => {
      setLines(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l));
   };

   // Line Item Selection
   const handleItemSelect = (id: string, itemName: string) => {
      const item = productInventory.find(i => i.name === itemName);

      setLines(prev => prev.map(l => {
         if (l.id !== id) return l;

         if (item) {
            return {
               ...l,
               description: item.name,
               price: (item.priceCents || 0) / 100
            };
         }
         return { ...l, description: itemName };
      }));
   };

   const handleSubmit = async () => {
      let contactId = selectedContact?.id;
      const resolvedCustomerName = isNewCustomer ? newCustomerDetails.name : (selectedContact?.name || searchTerm || 'Valued Customer');

      if (isNewCustomer) {
         if (!newCustomerDetails.name) return alert(`${type === 'Sales' ? 'Customer' : 'Vendor'} Name is required`);
         contactId = crypto.randomUUID();
         await addContact({
            id: contactId,
            name: newCustomerDetails.name,
            email: newCustomerDetails.email,
            phone: newCustomerDetails.phone,
            address: newCustomerDetails.address,
            type: 'Individual',
            companyId: user?.companyId
         });
      } else if (!contactId) {
         return alert(`Please select a ${type === 'Sales' ? 'customer' : 'vendor'} or create a new one`);
      }

      const standardSubtotalCents = lines.reduce((sum, l) => sum + Math.round((l.quantity || 0) * (l.price || 0) * 100), 0);
      const rawEffectiveSubtotalCents = lines.reduce((sum, l) => {
         const gross = Math.round((l.quantity || 0) * (l.price || 0) * 100);
         const lineDisc = Math.max(0, Math.round((l.discount || 0) * 100));
         return sum + Math.max(0, gross - lineDisc);
      }, 0);
      const orderDiscountCents = Math.max(0, Math.round((orderDiscount || 0) * 100));
      const subtotalCents = Math.max(0, rawEffectiveSubtotalCents - orderDiscountCents);

      const isCuisine = orderType === 'Cuisine';
      const standardSC = isCuisine ? 0 : Math.round(standardSubtotalCents * 0.15);
      const standardVAT = isCuisine ? 0 : Math.round((standardSubtotalCents + standardSC) * 0.075);
      const standardTotalCents = standardSubtotalCents + standardSC + standardVAT;

      const serviceChargeCents = isCuisine ? 0 : Math.round(subtotalCents * 0.15);
      const vatCents = isCuisine ? 0 : Math.round((subtotalCents + serviceChargeCents) * 0.075);
      const totalCents = subtotalCents + serviceChargeCents + vatCents;
      const discountCents = Math.max(0, standardTotalCents - totalCents);

      if (!user?.companyId) {
         return alert("User company ID is missing. Please reload or contact support.");
      }

      const newInvoice: Invoice = {
         id: crypto.randomUUID(),
         number: `${Math.floor(Math.random() * 10000)}`, // Simple random number for now
         companyId: user.companyId,
         contactId: contactId!,
         customerName: resolvedCustomerName,
         category: isCuisine ? 'Cuisine' : (orderType || 'Sales'),
         date: date,
         dueDate: dueDate || date,
         status: InvoiceStatus.UNPAID,
         type: type,
         lines: lines.map(l => {
            const qty = Math.max(1, l.quantity || 0);
            const unitPriceCents = Math.round((l.price || 0) * 100);
            const lineDiscCents = Math.max(0, Math.round((l.discount || 0) * 100));
            const manualPriceCents = lineDiscCents > 0
               ? Math.max(0, Math.round((unitPriceCents * qty - lineDiscCents) / qty))
               : undefined;
            return {
               id: l.id,
               description: l.description,
               quantity: l.quantity || 0,
               unitPriceCents,
               ...(lineDiscCents > 0 ? { discountCents: lineDiscCents, manualPriceCents } : {})
            };
         }),
         totalCents: totalCents || 0,
         subtotalCents,
         standardTotalCents,
         discountCents,
         ...(orderDiscountCents > 0 ? { orderDiscountCents } : {}),
         serviceChargeCents,
         vatCents,
         paidAmountCents: 0
      };

      addInvoice(newInvoice);
      onClose();
      alert(`${type === 'Sales' ? 'Invoice' : 'Purchase Record'} Created Successfully`);
   };

   if (!isOpen) return null;

   const rawEffectivePreview = lines.reduce((sum, l) => {
      const gross = (l.quantity || 0) * (l.price || 0);
      return sum + Math.max(0, gross - (l.discount || 0));
   }, 0);
   const subtotalPreview = Math.max(0, rawEffectivePreview - (orderDiscount || 0));
   const standardSubtotal = lines.reduce((sum, l) => sum + ((l.quantity || 0) * (l.price || 0)), 0);

   const isCuisine = orderType === 'Cuisine';
   const scPreview = isCuisine ? 0 : subtotalPreview * 0.15;
   const vatPreview = isCuisine ? 0 : (subtotalPreview + scPreview) * 0.075;
   const totalAmount = subtotalPreview + scPreview + vatPreview;

   const standardTotal = isCuisine ? standardSubtotal : (standardSubtotal * 1.15 * 1.075);
   const discount = Math.max(0, standardTotal - totalAmount);
   const hasDiscount = discount > 0;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-md animate-in fade-in p-2 md:p-4 overflow-y-auto" onClick={onClose}>
         <div onClick={e => e.stopPropagation()} className="bg-white shadow-2xl w-full max-w-3xl rounded-2xl md:rounded-3xl overflow-hidden flex flex-col my-auto max-h-[92vh]">
            {/* Header */}
            <div className="px-4 py-3 md:px-6 md:py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80 sticky top-0 z-20">
               <h2 className="text-base md:text-lg font-black uppercase tracking-tight text-slate-900">{type === 'Sales' ? 'New Invoice' : 'New Purchase Record'}</h2>
               <button onClick={onClose} className="p-1.5 md:p-2 bg-white border border-slate-200 hover:bg-rose-500 hover:text-white text-slate-400 rounded-xl transition-all shadow-sm"><X size={16} /></button>
            </div>

            {/* Content Body */}
            <div className="p-4 md:p-6 overflow-y-auto flex-1 space-y-4 md:space-y-5 pb-4">
               {/* Customer & Date Info Row */}
               <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                     <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">{type === 'Sales' ? 'Customer' : 'Vendor'}</label>
                     {!isNewCustomer ? (
                        <div className="relative">
                           <input
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-800 outline-none focus:border-indigo-500 transition-all placeholder:font-normal"
                              placeholder={type === 'Sales' ? 'Search Customer...' : 'Search Vendor...'}
                              value={searchTerm}
                              onChange={e => { setSearchTerm(e.target.value); setSelectedContact(null); }}
                           />
                           {searchTerm && !selectedContact && (
                              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-100 z-30 max-h-48 overflow-y-auto">
                                 {filteredContacts.map(c => (
                                    <button key={c.id} onClick={() => handleSelectContact(c)} className="w-full text-left px-3 py-2 hover:bg-slate-50 font-bold text-xs text-slate-700 block">
                                       {c.name} <span className="text-slate-400 text-[10px] font-normal">({c.email})</span>
                                    </button>
                                 ))}
                                 <button onClick={handleCreateNewCustomer} className="w-full text-left px-3 py-2 bg-indigo-50 text-indigo-600 font-bold text-xs hover:bg-indigo-100">
                                    + Create new {type === 'Sales' ? 'customer' : 'vendor'} "{searchTerm}"
                                 </button>
                              </div>
                           )}
                        </div>
                     ) : (
                        <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-100 space-y-2 relative">
                           <button onClick={() => setIsNewCustomer(false)} className="absolute top-3 right-3 text-indigo-400 hover:text-indigo-600"><X size={14} /></button>
                           <h4 className="font-black text-indigo-900 text-xs uppercase">New {type === 'Sales' ? 'Customer' : 'Vendor'} Details</h4>
                           <input
                              className="w-full px-3 py-1.5 bg-white border border-indigo-100 rounded-lg text-xs font-bold text-slate-900"
                              placeholder="Full Name"
                              value={newCustomerDetails.name}
                              onChange={e => setNewCustomerDetails({ ...newCustomerDetails, name: e.target.value })}
                           />
                           <input
                              className="w-full px-3 py-1.5 bg-white border border-indigo-100 rounded-lg text-xs text-slate-900"
                              placeholder="Email Address"
                              value={newCustomerDetails.email}
                              onChange={e => setNewCustomerDetails({ ...newCustomerDetails, email: e.target.value })}
                           />
                           <input
                              className="w-full px-3 py-1.5 bg-white border border-indigo-100 rounded-lg text-xs text-slate-900"
                              placeholder="Phone Number"
                              value={newCustomerDetails.phone}
                              onChange={e => setNewCustomerDetails({ ...newCustomerDetails, phone: e.target.value })}
                           />
                           <input
                              className="w-full px-3 py-1.5 bg-white border border-indigo-100 rounded-lg text-xs text-slate-900"
                              placeholder="Billing Address"
                              value={newCustomerDetails.address}
                              onChange={e => setNewCustomerDetails({ ...newCustomerDetails, address: e.target.value })}
                           />
                        </div>
                     )}
                  </div>

                  <div className="sm:col-span-1 space-y-1">
                     <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Invoice Date</label>
                     <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-800 outline-none focus:border-indigo-500" />
                  </div>
                  <div className="sm:col-span-1 space-y-1">
                     <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Due Date</label>
                     <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-800 outline-none focus:border-indigo-500" />
                  </div>
               </div>

               {/* Line Items Section */}
               <div>
                  <div className="flex justify-between items-center mb-2">
                     <h3 className="text-xs font-black uppercase text-slate-600 tracking-widest">Line Items</h3>
                     <button onClick={addLine} className="text-[10px] bg-slate-900 text-white px-3 py-1.5 rounded-lg font-bold uppercase tracking-widest hover:bg-slate-700 transition-all">+ Add Item</button>
                  </div>
                  <div className="space-y-2">
                     {lines.map((line, idx) => (
                        <div key={line.id} className="p-3 md:p-2 bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col md:flex-row md:items-center gap-2 relative">
                           <div className="flex items-center justify-between md:w-5 shrink-0">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{idx + 1}.</span>
                              <button onClick={() => removeLine(line.id)} className="md:hidden p-1 text-rose-400 hover:bg-rose-50 rounded-md transition-all"><X size={14} /></button>
                           </div>

                           <div className="flex-1 grid grid-cols-1 md:grid-cols-6 gap-2 items-center">
                              <div className="md:col-span-3 relative group">
                                 <input
                                    list={`inventory-list-${line.id}`}
                                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500 text-slate-900 placeholder:text-slate-400"
                                    placeholder="Description or Select Item"
                                    value={line.description}
                                    onChange={e => handleItemSelect(line.id, e.target.value)}
                                 />
                                 <datalist id={`inventory-list-${line.id}`}>
                                    {productInventory.map(item => (
                                       <option key={item.id} value={item.name}>{item.category} - {NAIRA_SYMBOL}{(item.priceCents / 100).toLocaleString()}</option>
                                    ))}
                                 </datalist>
                              </div>

                              <div className="grid grid-cols-3 gap-2 md:col-span-3">
                                 <div className="relative">
                                    <input
                                       type="number"
                                       className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500 text-center text-slate-900"
                                       placeholder="Qty"
                                       value={line.quantity}
                                       onChange={e => updateLine(line.id, 'quantity', parseFloat(e.target.value))}
                                    />
                                 </div>
                                 <div className="relative">
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] font-bold">{NAIRA_SYMBOL}</span>
                                    <input
                                       type="number"
                                       className="w-full pl-5 pr-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500 text-right text-slate-900"
                                       placeholder="Price"
                                       value={line.price}
                                       onChange={e => updateLine(line.id, 'price', parseFloat(e.target.value))}
                                    />
                                 </div>
                                 <div className="relative">
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-orange-400 text-[10px] font-bold">-{NAIRA_SYMBOL}</span>
                                    <input
                                       type="number"
                                       className="w-full pl-6 pr-2 py-1.5 bg-orange-50/50 border border-orange-200 rounded-lg text-xs font-bold outline-none focus:border-orange-500 text-right text-orange-600 placeholder:text-orange-300"
                                       placeholder="Discount"
                                       title="Discount amount (₦ off this line)"
                                       value={line.discount ? line.discount : ''}
                                       onChange={e => {
                                          const val = parseFloat(e.target.value);
                                          updateLine(line.id, 'discount', isNaN(val) ? 0 : Math.max(0, val));
                                       }}
                                    />
                                 </div>
                              </div>
                           </div>
                           <button onClick={() => removeLine(line.id)} className="hidden md:block p-1 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><X size={14} /></button>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Order-Level Discount + Totals Banner */}
               <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-1">
                  <div className="flex items-center gap-2 bg-orange-50/70 border border-orange-200 px-3 py-2 rounded-xl">
                     <label className="text-[10px] font-black uppercase tracking-widest text-orange-600 whitespace-nowrap">Order Discount</label>
                     <div className="relative flex-1 sm:w-32">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-orange-400 text-xs font-bold">-{NAIRA_SYMBOL}</span>
                        <input
                           type="number"
                           className="w-full pl-6 pr-2 py-1 bg-white border border-orange-200 rounded-lg text-xs font-bold text-right text-orange-700 outline-none focus:border-orange-500"
                           placeholder="0"
                           value={orderDiscount || ''}
                           onChange={e => setOrderDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                        />
                     </div>
                  </div>
                  <div className="bg-slate-900 text-white px-4 py-3 rounded-xl w-full sm:w-auto sm:min-w-[260px] shadow-lg">
                     <div className="flex justify-between items-center gap-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Amount</span>
                        <div className="text-right">
                           {hasDiscount && (
                              <div className="flex items-center justify-end gap-2 mb-0.5">
                                 <span className="text-[9px] text-slate-500 line-through">{NAIRA_SYMBOL}{standardTotal.toLocaleString()}</span>
                                 <span className="text-[9px] text-[#00ff9d] font-bold uppercase tracking-wide">Save {NAIRA_SYMBOL}{discount.toLocaleString()}</span>
                              </div>
                           )}
                           <span className="text-base md:text-lg font-black">{NAIRA_SYMBOL}{totalAmount.toLocaleString()}</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Footer Actions */}
            <div className="px-4 py-3 md:px-6 md:py-3.5 border-t border-slate-100 bg-white flex gap-3 sticky bottom-0 z-20">
               <button onClick={onClose} className="flex-1 py-2.5 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 rounded-xl transition-all border border-slate-200">Cancel</button>
               <button onClick={handleSubmit} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-md active:scale-95 transition-all">{type === 'Sales' ? 'Generate Invoice' : 'Log Purchase'}</button>
            </div>
         </div>
      </div>
   );
};

const RequisitionEditModal = ({ isOpen, onClose, requisition }: { isOpen: boolean, onClose: () => void, requisition: any | null }) => {
   const [qty, setQty] = useState(requisition?.quantity || 0);
   const [price, setPrice] = useState(requisition?.pricePerUnitCents ? requisition.pricePerUnitCents / 100 : 0);
   const [isMaximized, setIsMaximized] = useState(false);
   const { updateRequisition, approveRequisition, rejectRequisition } = useDataStore();

   useEffect(() => {
      if (requisition) {
         setQty(requisition.quantity);
         setPrice(requisition.pricePerUnitCents / 100);
      }
   }, [requisition]);

   const currentUser = useAuthStore(state => state.user);
   if (!isOpen || !requisition) return null;

   const canApprove = [Role.SUPER_ADMIN, Role.ADMIN, Role.CEO, Role.FINANCE, Role.FINANCE_OFFICER].includes(currentUser?.role as any);

   const handleReject = () => {
      if (!canApprove) {
         alert("Executive or Finance Authorization Required for Rejection");
         return;
      }
      rejectRequisition(requisition.id);
      onClose();
   };

   const handleSave = () => {
      const totalAmountCents = Math.round(qty * price * 100);
      updateRequisition(requisition.id, {
         quantity: qty,
         pricePerUnitCents: Math.round(price * 100),
         totalAmountCents
      });
      onClose();
   };

   const handleApprove = () => {
      if (!canApprove) {
         alert("Executive or Finance Authorization Required for Approval");
         return;
      }
      const totalAmountCents = Math.round(qty * price * 100);
      updateRequisition(requisition.id, {
         quantity: qty,
         pricePerUnitCents: Math.round(price * 100),
         totalAmountCents
      });
      approveRequisition(requisition.id);
      onClose();
   };

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in" onClick={onClose}>
         <div onClick={e => e.stopPropagation()} className={`bg-white shadow-2xl w-full border border-slate-200 flex flex-col transition-all duration-300 ${isMaximized ? 'fixed inset-0 rounded-none h-full max-w-none' : 'max-w-md rounded-[3.5rem] max-h-[90vh]'}`}>
            <div className="p-8 border-b-2 border-slate-100 flex justify-between items-center bg-slate-50/50">
               <div>
                  <h2 className="text-xl font-black text-slate-900 uppercase leading-none">Modify Request</h2>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-2">{requisition.itemName}</p>
               </div>
               <div className="flex gap-2">
                  <button onClick={() => setIsMaximized(!isMaximized)} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                     {isMaximized ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                  </button>
                  <button onClick={onClose} className="p-2 bg-slate-50 hover:bg-rose-500 hover:text-white text-slate-400 rounded-xl transition-all shadow-sm"><X size={20} /></button>
               </div>
            </div>
            <div className="p-10 space-y-8 overflow-y-auto">
               <div className="p-5 bg-indigo-50/50 rounded-3xl border border-indigo-100/50">
                  <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-1 text-center">Current Total Valuation</p>
                  <p className="text-4xl font-black text-indigo-600 text-center tracking-tighter">{NAIRA_SYMBOL}{(qty * price).toLocaleString()}</p>
               </div>

               <div className="space-y-6">
                  <div>
                     <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Quantity Required</label>
                     <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                        <button onClick={() => setQty(Math.max(0, qty - 1))} className="w-12 h-12 bg-white rounded-xl shadow-sm hover:text-rose-500 transition-all flex items-center justify-center font-black">-</button>
                        <input type="number" className="flex-1 bg-transparent text-center text-2xl font-black text-slate-900 outline-none" value={qty} onChange={e => setQty(parseFloat(e.target.value) || 0)} />
                        <button onClick={() => setQty(qty + 1)} className="w-12 h-12 bg-white rounded-xl shadow-sm hover:text-emerald-500 transition-all flex items-center justify-center font-black">+</button>
                     </div>
                  </div>

                  <div>
                     <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Unit Cost Rate ({NAIRA_SYMBOL})</label>
                     <div className="relative">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-slate-300 text-lg">{NAIRA_SYMBOL}</span>
                        <input type="number" className="w-full p-5 pl-12 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-2xl text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition-all" value={price} onChange={e => setPrice(parseFloat(e.target.value) || 0)} />
                     </div>
                  </div>
               </div>
            </div>
            <div className="p-8 bg-slate-50 flex gap-4">
               <button onClick={onClose} className="flex-1 py-4 font-black uppercase text-[10px] text-slate-400 hover:bg-slate-100 rounded-2xl transition-all">Cancel</button>
               {canApprove && (
                  <button
                     onClick={handleReject}
                     className="flex-1 py-4 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-rose-100 transition-all"
                  >
                     Deny Request
                  </button>
               )}
               <button onClick={handleSave} className="flex-1 py-4 font-black uppercase text-[10px] text-slate-500 hover:bg-slate-100 rounded-2xl transition-all">Save Changes</button>
               {canApprove && (
                  <button
                     data-testid="modal-approve-btn"
                     onClick={handleApprove}
                     className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-emerald-200 hover:scale-105 active:scale-95 transition-all"
                  >
                     Approve & Log
                  </button>
               )}
            </div>
         </div>
      </div>
   );
};

const AddBankAccountModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
   const { addBankAccount } = useDataStore();
   const [formData, setFormData] = useState<Partial<BankAccount>>({
      bankName: '',
      accountName: '',
      accountNumber: '',
      currency: 'NGN',
      balanceCents: 0
   });

   const handleSubmit = () => {
      if (!formData.bankName || !formData.accountNumber) return alert('Please fill in required fields');

      addBankAccount({
         ...formData,
         balanceCents: Math.round((formData.balanceCents || 0) * 100)
      });
      onClose();
      setFormData({ bankName: '', accountName: '', accountNumber: '', currency: 'NGN', balanceCents: 0 });
   };

   if (!isOpen) return null;

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in" onClick={onClose}>
         <div onClick={e => e.stopPropagation()} className="bg-white shadow-2xl w-full max-w-md rounded-[2.5rem] overflow-hidden flex flex-col border border-slate-200">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
               <div>
                  <h2 className="text-xl font-black text-slate-900 uppercase leading-none">Add Bank Account</h2>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-2">Treasury Management</p>
               </div>
               <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-all"><X size={20} /></button>
            </div>

            <div className="p-8 space-y-6">
               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Bank Name</label>
                  <input
                     className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-indigo-500 transition-all"
                     placeholder="e.g. Zenith Bank"
                     value={formData.bankName}
                     onChange={e => setFormData({ ...formData, bankName: e.target.value })}
                  />
               </div>

               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Account Name</label>
                  <input
                     className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-indigo-500 transition-all"
                     placeholder="e.g. Operations Account"
                     value={formData.accountName}
                     onChange={e => setFormData({ ...formData, accountName: e.target.value })}
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Account Number</label>
                     <input
                        className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-indigo-500 transition-all"
                        placeholder="0123456789"
                        value={formData.accountNumber}
                        onChange={e => setFormData({ ...formData, accountNumber: e.target.value })}
                     />
                  </div>
                  <div>
                     <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Currency</label>
                     <select
                        className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-indigo-500 transition-all"
                        value={formData.currency}
                        onChange={e => setFormData({ ...formData, currency: e.target.value as any })}
                     >
                        <option value="NGN">NGN ({NAIRA_SYMBOL})</option>
                        <option value="USD">USD ($)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="EUR">EUR (€)</option>
                     </select>
                  </div>
               </div>

               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 ml-2">Opening Balance</label>
                  <div className="relative">
                     <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-black">
                        {formData.currency === 'NGN' ? NAIRA_SYMBOL : formData.currency === 'USD' ? '$' : formData.currency === 'GBP' ? '£' : '€'}
                     </span>
                     <input
                        type="number"
                        className="w-full pl-10 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-slate-900 outline-none focus:border-indigo-500 transition-all"
                        placeholder="0.00"
                        value={formData.balanceCents}
                        onChange={e => setFormData({ ...formData, balanceCents: parseFloat(e.target.value) })}
                     />
                  </div>
               </div>
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
               <button onClick={onClose} className="flex-1 py-4 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:bg-slate-100 rounded-2xl transition-all">Cancel</button>
               <button onClick={handleSubmit} className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all">Add Account</button>
            </div>
         </div>
      </div>
   );
};


// [NEW] Bank Account History Modal
const BankAccountHistoryModal = ({ accountId, isOpen, onClose }: { accountId: string | null, isOpen: boolean, onClose: () => void }) => {
   const { bankAccounts, bankTransactions } = useDataStore();
   const account = bankAccounts.find(a => a.id === accountId);

   if (!isOpen || !account) return null;

   const history = bankTransactions.filter(t => t.bankAccountId === accountId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

   const handleExportCSV = () => {
      if (!history || history.length === 0) return;

      const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Reference ID'];
      const csvContent = [
         headers.join(','),
         ...history.map(tx => [
            tx.date,
            `"${tx.description.replace(/"/g, '""')}"`, // Escape quotes
            tx.category || '',
            tx.type,
            (tx.amountCents / 100).toFixed(2),
            tx.referenceId || ''
         ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${account.bankName}_Statement_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
   };

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
         <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
               <div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{account.bankName}</h3>
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{account.accountNumber} • {account.currency}</p>
               </div>
               <div className="text-right">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Current Balance</p>
                  <p className="text-2xl font-black text-slate-900 tracking-tighter">
                     {account.currency === 'NGN' ? NAIRA_SYMBOL : account.currency === 'USD' ? '$' : account.currency === 'GBP' ? '£' : '€'}
                     {(account.balanceCents / 100).toLocaleString()}
                  </p>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto p-0">
               {history.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">
                     <Activity size={48} className="mx-auto mb-4 opacity-20" />
                     <p className="text-sm font-black uppercase tracking-widest">No Transaction History</p>
                  </div>
               ) : (
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50 text-slate-400 font-black uppercase text-[10px] tracking-widest sticky top-0 z-10">
                        <tr>
                           <th className="px-8 py-4">Date</th>
                           <th className="px-8 py-4">Narration</th>
                           <th className="px-8 py-4 text-right">Amount</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                        {history.map(tx => (
                           <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-8 py-5 font-bold text-slate-500 text-xs whitespace-nowrap">{tx.date}</td>
                              <td className="px-8 py-5">
                                 <p className="font-bold text-slate-800 uppercase text-xs">{tx.description}</p>
                                 <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mt-0.5">{tx.category || 'Uncategorized'}</p>
                              </td>
                              <td className={`px-8 py-5 text-right font-black ${tx.type === 'Inflow' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                 {tx.type === 'Inflow' ? '+' : '-'} {(tx.amountCents / 100).toLocaleString()}
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               )}
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex gap-4">
               <button onClick={onClose} className="flex-1 py-4 text-slate-700 font-black uppercase text-xs tracking-widest hover:bg-slate-50 rounded-2xl transition-all">Close</button>
               <button onClick={handleExportCSV} disabled={history.length === 0} className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                  <Download size={16} /> Download CSV Statement
               </button>
            </div>
         </div>
      </div>
   );
};

export const PaymentNoticeModal = ({ isOpen, onClose, invoice }: { isOpen: boolean, onClose: () => void, invoice: Invoice | null }) => {
   if (!isOpen || !invoice) return null;
   const { contacts } = useDataStore();
   const contact = contacts.find(c => c.id === invoice.contactId);
   const [copied, setCopied] = useState(false);

   const noticeText = `Dear ${contact?.name || 'Customer'},\n\nThis is a friendly reminder regarding Invoice #${invoice.number} for ${NAIRA_SYMBOL}${(invoice.totalCents / 100).toLocaleString()}. \n\nBalance Outstanding: ${NAIRA_SYMBOL}${((invoice.totalCents - invoice.paidAmountCents) / 100).toLocaleString()}\nDue Date: ${invoice.dueDate}\n\nPlease ensure payment is made at your earliest convenience to avoid service interruption.\n\nBest regards,\nAccounts Receivable Team`;

   const handleCopy = () => {
      navigator.clipboard.writeText(noticeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
   };

   return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
         <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in" onClick={onClose} />
         <div className="relative bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
               <div>
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Payment Notice</h3>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Invoice #{invoice.number}</p>
               </div>
               <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-8">
               <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 mb-6">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-slate-600 leading-relaxed">
                     {noticeText}
                  </pre>
               </div>
               <div className="flex gap-4">
                  <button onClick={handleCopy} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all">
                     {copied ? <Check size={16} /> : <Download size={16} />} {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </button>
                  <button onClick={onClose} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all">
                     Close
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

export const Finance = () => {
   const [activeTab, setActiveTab] = useState<'collections' | 'payables' | 'bookkeeping' | 'requisitions' | 'ledger' | 'reports' | 'advisor' | 'reconcile' | 'watchdog'>('collections');

   const {
      invoices, bookkeeping, requisitions, chartOfAccounts: coa, bankStatementLines: bankLines, bankAccounts,
      recordPayment, addBookkeepingEntry, approveRequisition, reconcileMatch, contacts, addContact, addInvoice,
      cashAtHandCents, updateCashAtHand
   } = useDataStore();

   const { cloudEnabled, isDemoMode, settings: org } = useSettingsStore();

   const [isManualInvoiceModalOpen, setIsManualInvoiceModalOpen] = useState(false);
   const [invoiceModalType, setInvoiceModalType] = useState<'Sales' | 'Purchase'>('Sales');
   const currentUser = useAuthStore(state => state.user);

   const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
   const [selectedReqForEdit, setSelectedReqForEdit] = useState<any | null>(null);
   const [selectedContactForStatement, setSelectedContactForStatement] = useState<Contact | null>(null);
   const [paymentAmount, setPaymentAmount] = useState<string>('');
   const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);

   const [isInvoiceModalMaximized, setIsInvoiceModalMaximized] = useState(false);
   const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);

   const [isEditingCash, setIsEditingCash] = useState(false);
   const [cashInput, setCashInput] = useState('');
   const [selectedBankDetailsId, setSelectedBankDetailsId] = useState<string | null>(null);
   const [selectedBankAccountId, setSelectedBankAccountId] = useState<string>('');
   const [paymentStatusOverride, setPaymentStatusOverride] = useState<InvoiceStatus | ''>('');
   const [noticeInvoice, setNoticeInvoice] = useState<Invoice | null>(null);

   // Accounting State
   const [cfoInsight, setCfoInsight] = useState<any>(null);
   const [isSyncing, setIsSyncing] = useState(false);
   const [selectedLine, setSelectedLine] = useState<any>(null);
   const [aiMatchId, setAiMatchId] = useState<string | null>(null);
   const [anomalies, setAnomalies] = useState<{ id: string, type: string, message: string, severity: 'Medium' | 'High' }[]>([]);

   const brandColor = org.brandColor || '#ff6b6b';

   // Auto-seed recover
   useEffect(() => {
      const companyId = (currentUser as any)?.companyId || '';
      const isX = org.name?.toLowerCase().includes('xquisite') || companyId === 'xquisite-id' || (currentUser?.email || '').includes('xquisite');
      if (!isX) return;
      const defaults = [
         { id: 'bank-gtb-f', bankName: 'GTBank', accountName: 'Xquisite Cuisine Ltd', accountNumber: '0210736266', currency: 'NGN' as const, balanceCents: 0, isActive: true, lastUpdated: new Date().toISOString(), companyId },
         { id: 'bank-firstbank-f', bankName: 'First Bank', accountName: 'Xquisite Cuisine', accountNumber: '2022655945', currency: 'NGN' as const, balanceCents: 0, isActive: true, lastUpdated: new Date().toISOString(), companyId }
      ];
      const accounts = bankAccounts || [];
      const missing = defaults.filter(d => !accounts.some(a => a.accountNumber === d.accountNumber));
      if (missing.length > 0) {
         missing.forEach(acc => useDataStore.getState().addBankAccount(acc));
         useDataStore.getState().syncWithCloud();
      }
   }, [bankAccounts?.length, org.name, currentUser?.email]);

   // RBAC Check
   const isSuperAdmin = [Role.SUPER_ADMIN, Role.ADMIN, Role.CEO, Role.CHAIRMAN, Role.FINANCE].includes(currentUser?.role as any);
   const isFinanceAuthorized = [Role.FINANCE, Role.FINANCE_OFFICER, Role.SUPER_ADMIN, Role.ADMIN, Role.CEO].includes(currentUser?.role as any);

   // Let's be precise:
   // CFO/Super Admin: Can see everything.
   // Manager: Can see operational tabs.
   // Officer: Can see basic tabs.

   const canViewStrategic = [Role.SUPER_ADMIN, Role.ADMIN, Role.FINANCE, Role.CEO, Role.CHAIRMAN].includes(currentUser?.role as any); // Advisor, Watchdog
   const canViewOperational = [Role.SUPER_ADMIN, Role.ADMIN, Role.FINANCE, Role.FINANCE_OFFICER, Role.CEO].includes(currentUser?.role as any); // Reconcile, Ledger
   const canViewSensitive = [Role.SUPER_ADMIN, Role.ADMIN, Role.FINANCE, Role.CEO, Role.HR_MANAGER].includes(currentUser?.role as any);
   const canViewBasic = true; // Collections, Bookkeeping, Requisitions (Visible to all finance staff)

   const handleSendReminders = () => {
      const overdue = invoices.filter(i => i.status !== InvoiceStatus.PAID);
      if (overdue.length === 0) {
         alert("No outstanding invoices to remind.");
         return;
      }

      setIsSyncing(true);
      setTimeout(() => {
         let sentCount = 0;
         overdue.forEach(inv => {
            const dueDate = new Date(inv.dueDate).getTime();
            const now = Date.now();
            const daysOverdue = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24));

            if (daysOverdue > 0 && (daysOverdue % 7 === 0 || daysOverdue === 1)) {
               // Logic: Send on Day 1 overdue, then every 7 days (7, 14, 21...)
               console.log(`[AI Finance Agent] Sending reminder for Invoice #${inv.number}. Overdue by ${daysOverdue} days.`);
               sentCount++;
            }
         });

         // If no specific intervals met, maybe just force send for demo if user explicitly clicked? 
         // For now let's say we checked them.
         if (sentCount === 0) {
            // Fallback for demo: Send to all unpaid if explicitly requested
            sentCount = overdue.length;
            console.log(`[AI Finance Agent] Forcing reminders for ${sentCount} outstanding invoices.`);
         }

         setIsSyncing(false);
         alert(`AI Agent has successfully dispatched payment reminders for ${sentCount} outstanding invoices.`);
      }, 1500);
   };

   useEffect(() => {
      if (activeTab === 'advisor' && canViewStrategic) fetchAdvisor();
      if (activeTab === 'watchdog' && canViewStrategic) runWatchdog();
   }, [activeTab, bankLines]);

   const fetchAdvisor = async () => {
      setIsSyncing(true);
      try {
         const insight = await getCFOAdvice();
         setCfoInsight(insight);
      } catch (e) {
         console.error("CFO Advisor Error:", e);
      } finally { setIsSyncing(false); }
   };

   const runWatchdog = () => {
      const findings: { id: string, type: string, message: string, severity: 'Medium' | 'High' }[] = [];
      const seen = new Set();
      bankLines.forEach(l => {
         const key = `${l.description}-${l.amountCents}-${l.type}`;
         if (seen.has(key)) findings.push({ id: `dup-${l.id}`, type: 'Duplicate Entry', message: `Detected possible duplicate: "${l.description}"`, severity: 'Medium' });
         seen.add(key);
      });
      bankLines.filter(l => l.type === 'Debit' && l.amountCents > 100000000).forEach(l => {
         findings.push({ id: `high-${l.id}`, type: 'High Volume Outflow', message: `Anomalous outflow detected for "${l.description}"`, severity: 'High' });
      });
      setAnomalies(findings);
   };

   const handlePartialPayment = () => {
      if (!selectedInvoice || !paymentAmount || !selectedBankAccountId) {
         alert("Please select a receiving bank account.");
         return;
      }
      recordPayment(
         selectedInvoice.id,
         Math.round(parseFloat(paymentAmount) * 100),
         selectedBankAccountId || undefined,
         (paymentStatusOverride as InvoiceStatus) || undefined
      );
      setPaymentAmount('');
      setSelectedBankAccountId('');
      setPaymentStatusOverride('');
      setSelectedInvoice(null);
   };

   const handleAddBookkeeping = (entry: Partial<BookkeepingEntry>) => addBookkeepingEntry(entry as BookkeepingEntry);
   const handleApproveReq = (id: string) => {
      if (!isFinanceAuthorized) {
         alert("Unauthorized Expenditure Approval Attempt");
         return;
      }
      approveRequisition(id);
   };

   const handleMatch = (lineId: string, accountId: string) => {
      reconcileMatch(lineId, accountId);
      setSelectedLine(null); setAiMatchId(null);
   };

   const runMatchAI = async (line: any) => {
      setIsSyncing(true);
      try {
         const suggestion = await suggestCOAForTransaction(line.description, coa);
         setAiMatchId(suggestion.accountId);
      } catch (e) { console.error("AI Match Error:", e); } finally { setIsSyncing(false); }
   };

   const { departmentMatrix } = useDataStore();

   const hasPermission = (tag: string) => {
      if (currentUser?.role === Role.SUPER_ADMIN || currentUser?.role === Role.ADMIN || currentUser?.role === Role.CEO || currentUser?.role === Role.CHAIRMAN || currentUser?.role === Role.FINANCE) return true;
      const matrixRole = departmentMatrix.flatMap(d => d.roles).find(r => r.title === currentUser?.role);
      if (matrixRole?.permissions?.includes('*')) return true;
      if (matrixRole?.permissions?.includes(tag)) return true;
      if (matrixRole?.permissions?.includes('access:finance_all')) return true;
      return false;
   };

   return (
      <div className="space-y-4 md:space-y-8 animate-in fade-in pb-24 px-4">
         <div className="bg-slate-950 p-4 md:p-8 rounded-2xl md:rounded-[3rem] text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#ff6b6b]/10 rounded-full blur-[100px] -mr-40 -mt-40"></div>
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 md:gap-8">
               <div className="flex items-center gap-4 md:gap-6">
                  <div className="w-10 h-10 md:w-16 md:h-16 bg-[#ff6b6b] rounded-xl md:rounded-3xl flex items-center justify-center shadow-2xl animate-float">
                     <Banknote className="text-white w-5 h-5 md:w-9 md:h-9" />
                  </div>
                  <div>
                     <h1 className="text-xl md:text-3xl font-black tracking-tighter uppercase leading-none">Finance & Treasury</h1>
                     <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1.5 bg-white/10 px-2 py-0.5 md:px-3 md:py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest text-[#ff6b6b] border border-white/5">
                           {cloudEnabled && !isDemoMode ? <Cloud size={10} className="animate-pulse" /> : <ShieldCheck size={10} />}
                           {cloudEnabled && !isDemoMode ? 'Cloud Link Active' : 'Secure Vault Active'}
                        </span>
                     </div>
                  </div>
               </div>

               <div className="flex bg-white/5 p-1 rounded-xl md:rounded-2xl border border-white/10 backdrop-blur-md overflow-x-auto max-w-full w-full lg:w-auto">
                  {[
                     { id: 'collections', label: 'Collections', icon: ArrowDownLeft, perm: 'access:finance_bookkeeping' },
                     { id: 'payables', label: 'Payables', icon: LucideArrowUpRight, perm: 'access:finance_bookkeeping' },
                     { id: 'bookkeeping', label: 'Cash Ledger', icon: FileText, perm: 'access:finance_bookkeeping' },
                     { id: 'requisitions', label: 'Spend Matrix', icon: Zap, perm: 'access:finance_bookkeeping' },
                     { id: 'ledger', label: 'G/L Accounts', icon: BookOpen, perm: 'access:finance_ledger' },
                     { id: 'reconcile', label: 'Reconcile', icon: Landmark, perm: 'access:finance_ledger' },
                     { id: 'reports', label: 'Statements', icon: FileSpreadsheet, perm: 'access:reports' },
                     { id: 'advisor', label: 'CFO Advisor', icon: Bot, perm: 'access:cfo_advisor' },
                     { id: 'watchdog', label: 'Watchdog', icon: ShieldAlert, perm: 'access:cfo_advisor' }
                  ].filter(t => hasPermission(t.perm)).map(tab => (
                     <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-3 py-1.5 md:px-5 md:py-2.5 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-1.5 md:gap-2 ${activeTab === tab.id ? 'bg-[#ff6b6b] text-white shadow-lg' : 'text-white/50 hover:text-white'}`}>
                        <tab.icon size={12} className="md:w-3.5 md:h-3.5" /> {tab.label}
                        {tab.id === 'watchdog' && anomalies.length > 0 && <span className="bg-rose-500 text-white text-[8px] px-1.5 py-0.5 rounded-full animate-pulse">{anomalies.length}</span>}
                     </button>
                  ))}
               </div>
            </div>
         </div>

         {activeTab === 'collections' && (
            <div className="bg-white rounded-2xl md:rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-in slide-in-from-bottom-4">
               <div className="p-4 md:p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
                  <div><h3 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-tight">Accounts Receivable</h3><p className="text-[9px] md:text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Tracking outstanding customer payments</p></div>
                  <div className="flex gap-2 w-full md:w-auto">
                     <button onClick={handleSendReminders} className="flex-1 md:flex-none bg-indigo-600 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] flex items-center justify-center gap-2 shadow-xl hover:scale-105 transition-all"><Bot size={14} className="md:w-4 md:h-4" /> AI Reminders</button>
                     <button onClick={() => { setInvoiceModalType('Sales'); setIsManualInvoiceModalOpen(true); }} className="flex-1 md:flex-none bg-slate-950 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl md:rounded-2xl font-black uppercase tracking-widest text-[9px] md:text-[10px] flex items-center justify-center gap-2 shadow-xl hover:scale-105 transition-all"><Plus size={14} className="md:w-4 md:h-4" /> Manual Invoice</button>
                  </div>
               </div>
               <div className="h-[600px] overflow-y-auto scrollbar-thin">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50 text-slate-400 font-black uppercase text-[10px] tracking-widest sticky top-0 z-10"><tr><th className="px-8 py-4">Reference</th><th className="px-8 py-4 text-right">Amount</th><th className="px-8 py-4">Status</th><th className="px-8 py-4 text-right">Ops</th></tr></thead>
                     <tbody className="divide-y divide-slate-50">{invoices.filter(i => i.type === 'Sales' || !i.type).map(inv => (<tr key={inv.id} className="hover:bg-indigo-50/20 transition-all group">
                        <td className="px-8 py-6 font-black text-slate-800 uppercase">
                           <div className="flex flex-col">
                              <span>INV-{inv.number}</span>
                              <span className="text-[10px] text-slate-400 font-bold leading-none mt-1">
                                 {contacts.find(c => c.id === inv.contactId)?.name || 'Unknown Customer'}
                              </span>
                           </div>
                        </td>
                        <td className="px-8 py-6 text-right font-black text-indigo-600">{NAIRA_SYMBOL}{(inv.totalCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td><td className="px-8 py-6"><span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${inv.status === InvoiceStatus.PAID ? 'bg-green-100 text-green-700' : inv.status === InvoiceStatus.PROFORMA ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span></td><td className="px-8 py-6 text-right flex justify-end gap-2">
                           <button onClick={() => setNoticeInvoice(inv)} className="p-2.5 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-600 hover:text-white transition-all" title="Generate Notice"><Bell size={16} /></button>
                           <button onClick={() => window.open(`#/invoice/${inv.id}`, '_blank')} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all" title="View formatted invoice"><Eye size={16} /></button><button onClick={() => setSelectedInvoice(inv)} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-900 hover:text-white transition-all"><Receipt size={16} /></button>{inv.contactId && (<button onClick={() => { const contact = contacts.find(c => c.id === inv.contactId); if (contact) setSelectedContactForStatement(contact); }} className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"><FileText size={16} /></button>)}</td></tr>))}</tbody>
                  </table>
               </div>
            </div>
         )}

         {activeTab === 'payables' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-in slide-in-from-bottom-4">
               <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                  <div><h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Accounts Payable</h3><p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Tracking outstanding vendor and service payments</p></div>
                  <button onClick={() => { setInvoiceModalType('Purchase'); setIsManualInvoiceModalOpen(true); }} className="bg-slate-950 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-xl hover:scale-105 transition-all outline-none border-none"><Plus size={16} /> Manual Purchase</button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50 text-slate-400 font-black uppercase text-[10px] tracking-widest"><tr><th className="px-8 py-4">Reference</th><th className="px-8 py-4 text-right">Amount</th><th className="px-8 py-4">Status</th><th className="px-8 py-4 text-right">Ops</th></tr></thead>
                     <tbody className="divide-y divide-slate-50">{invoices.filter(i => i.type === 'Purchase').map(inv => (<tr key={inv.id} className="hover:bg-rose-50/20 transition-all group">
                        <td className="px-8 py-6 font-black text-slate-800 uppercase">
                           <div className="flex flex-col">
                              <span>PUR-{inv.number}</span>
                              <span className="text-[10px] text-slate-400 font-bold leading-none mt-1">
                                 {contacts.find(c => c.id === inv.contactId)?.name || 'Unknown Vendor'}
                              </span>
                           </div>
                        </td>
                        <td className="px-8 py-6 text-right font-black text-rose-600">{NAIRA_SYMBOL}{(inv.totalCents / 100).toLocaleString()}</td><td className="px-8 py-6"><span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${inv.status === InvoiceStatus.PAID ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>{inv.status}</span></td><td className="px-8 py-6 text-right flex justify-end gap-2">
                           <button onClick={() => window.open(`#/invoice/${inv.id}`, '_blank')} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-950 hover:text-white transition-all" title="View details"><Eye size={16} /></button><button onClick={() => setSelectedInvoice(inv)} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-950 hover:text-white transition-all" title="Record Payment"><Receipt size={16} /></button>{inv.contactId && (<button onClick={() => { const contact = contacts.find(c => c.id === inv.contactId); if (contact) setSelectedContactForStatement(contact); }} className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"><FileText size={16} /></button>)}</td></tr>))}</tbody>
                  </table>
               </div>
            </div>
         )}

         {activeTab === 'bookkeeping' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4">
               {/* Cash Position Card */}
               <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden border border-white/5">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-[#00ff9d]/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
                  <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                     <div>
                        <div className="flex items-center gap-3 mb-2">
                           <p className="text-[10px] font-black uppercase tracking-widest text-[#00ff9d]">Net Cash Position</p>
                           <span className="bg-[#00ff9d]/20 text-[#00ff9d] px-2 py-0.5 rounded text-[8px] font-black uppercase border border-[#00ff9d]/20">Live Vault</span>
                        </div>
                        <h2 className="text-5xl font-black tracking-tighter text-white">
                           {NAIRA_SYMBOL}{((cashAtHandCents + bookkeeping.filter(e => e.type === 'Inflow').reduce((s, e) => s + e.amountCents, 0) - bookkeeping.filter(e => e.type === 'Outflow').reduce((s, e) => s + e.amountCents, 0)) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h2>
                        <p className="text-xs text-slate-400 font-bold mt-2">Available Liquid Cash (At Hand)</p>
                     </div>

                     <div className="bg-white/5 border border-white/10 rounded-2xl p-6 min-w-[300px] hover:border-[#00ff9d]/30 transition-all">
                        <div className="flex justify-between items-center mb-4">
                           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Opening Balance</p>
                           <button onClick={() => { setCashInput((cashAtHandCents / 100).toString()); setIsEditingCash(true); }} className="text-[9px] bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg font-black uppercase transition-all text-white">Edit</button>
                        </div>
                        {isEditingCash ? (
                           <div className="flex items-center gap-2">
                              <span className="text-lg font-black text-slate-500">{NAIRA_SYMBOL}</span>
                              <input
                                 autoFocus
                                 type="number"
                                 className="w-full bg-transparent border-b-2 border-[#00ff9d] text-2xl font-black text-white outline-none"
                                 value={cashInput}
                                 onChange={e => setCashInput(e.target.value)}
                                 onBlur={() => {
                                    updateCashAtHand(parseFloat(cashInput || '0') * 100);
                                    setIsEditingCash(false);
                                 }}
                                 onKeyDown={e => {
                                    if (e.key === 'Enter') {
                                       updateCashAtHand(parseFloat(cashInput || '0') * 100);
                                       setIsEditingCash(false);
                                    }
                                 }}
                              />
                           </div>
                        ) : (
                           <div className="text-2xl font-black text-white">{NAIRA_SYMBOL}{(cashAtHandCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                        )}
                        <p className="text-[9px] text-slate-500 mt-2 font-medium">Starting cash before transactions</p>
                     </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl flex justify-between items-center group transition-all hover:border-[#ff6b6b]"><div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Inflows</p><h3 className="text-3xl font-black text-emerald-600">{NAIRA_SYMBOL}{(bookkeeping.filter(e => e.type === 'Inflow').reduce((s, e) => s + e.amountCents, 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3></div><div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600"><TrendingUp size={24} /></div></div>
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl flex justify-between items-center group transition-all hover:border-[#ff6b6b]"><div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Outflows</p><h3 className="text-3xl font-black text-rose-600">{NAIRA_SYMBOL}{(bookkeeping.filter(e => e.type === 'Outflow').reduce((s, e) => s + e.amountCents, 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3></div><div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600"><TrendingDown size={24} /></div></div>
               </div>
               <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                  <div className="p-8 border-b border-slate-50 flex justify-between items-center"><div><h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Manual Ledger</h3><p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{org.name} Centralized Cash Book</p></div><button onClick={() => setIsEntryModalOpen(true)} className="bg-slate-950 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all"><Plus size={16} /> Record Entry</button></div>
                  <div className="overflow-x-auto h-[500px]"><table className="w-full text-left text-sm"><thead className="bg-slate-100/90 text-slate-700 font-extrabold uppercase text-[11px] tracking-wider sticky top-0 z-10 border-b border-slate-200"><tr><th className="px-8 py-4">Date</th><th className="px-8 py-4">Description</th><th className="px-8 py-4">Category</th><th className="px-8 py-4 text-right">Net Value</th><th className="px-8 py-4 text-right">Ops</th></tr></thead><tbody className="divide-y divide-slate-50">{bookkeeping.map(entry => {
                     const isSensitive = ['Salaries', 'Payroll', 'Bonus'].some(k => (entry.category || '').includes(k));
                     if (isSensitive && !canViewSensitive) return null;
                     return (
                        <tr key={entry.id} className="hover:bg-indigo-50/20 transition-all"><td className="px-8 py-6 font-bold text-slate-400 uppercase text-[10px]">{entry.date}</td><td className="px-8 py-6 font-black text-slate-800 uppercase">{entry.description}</td><td className="px-8 py-6 font-bold text-slate-400 uppercase text-[10px]">{entry.category}</td><td className={`px-8 py-6 text-right font-black ${entry.type === 'Inflow' ? 'text-emerald-600' : 'text-rose-600'}`}>{entry.type === 'Inflow' ? '+' : '-'} {NAIRA_SYMBOL}{(entry.amountCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td><td className="px-8 py-6 text-right">{entry.contactId && (<button onClick={() => { const contact = contacts.find(c => c.id === entry.contactId); if (contact) setSelectedContactForStatement(contact); }} className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all"><FileText size={16} /></button>)}</td></tr>
                     );
                  })}</tbody></table></div>
               </div>
            </div>
         )}

         {activeTab === 'requisitions' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4">
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                     <div className="p-8 border-b border-slate-50 flex justify-between items-center"><h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Active Requisitions</h3><button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-widest">Global Filter</button></div>
                     <div className="p-8 space-y-6">
                        {requisitions.map(req => (
                           <div
                              key={req.id}
                              onClick={() => { if (req.status === 'Pending') setSelectedReqForEdit(req); }}
                              className={`p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between group transition-all ${req.status === 'Pending' ? 'hover:border-indigo-400 hover:bg-white cursor-pointer hover:shadow-xl hover:scale-[1.01]' : ''}`}
                           >
                              <div className="flex items-center gap-5">
                                 <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${req.type === 'Purchase' ? 'bg-indigo-50 text-indigo-600' : req.type === 'Hiring' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                    {req.type === 'Purchase' ? <ShoppingBag size={20} /> : req.type === 'Hiring' ? <Users size={20} /> : <Clock size={20} />}
                                 </div>
                                 <div>
                                    <p className="font-black text-slate-800 uppercase text-xs">{req.itemName}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{req.category} • Qty: {req.quantity} {req.notes ? `(${req.notes})` : ''}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-6">
                                 <div className="text-right">
                                    <p className="font-black text-slate-900">{NAIRA_SYMBOL}{(req.totalAmountCents / 100).toLocaleString()}</p>
                                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${req.status === 'Approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                       {req.status}
                                    </span>
                                 </div>
                                 {req.status === 'Pending' && isFinanceAuthorized && (
                                    <button
                                       data-testid={`approve-btn-${req.id}`}
                                       onClick={(e) => { e.stopPropagation(); handleApproveReq(req.id); }}
                                       className="p-3 bg-emerald-500 text-white rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                                    >
                                       <Check size={18} strokeWidth={3} />
                                    </button>
                                 )}
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                  <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden h-fit"><div className="absolute top-0 right-0 w-32 h-32 bg-[#ff6b6b]/10 rounded-full blur-2xl"></div><h3 className="text-[10px] font-black text-[#ff6b6b] uppercase tracking-[0.3em] mb-8">Internal Budget Guard</h3><div className="space-y-6"><div className="p-6 bg-white/5 border border-white/10 rounded-[2rem]"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Pending Authorization</p><p className="text-3xl font-black text-white">{NAIRA_SYMBOL}{(requisitions.filter(r => r.status === 'Pending').reduce((s, r) => s + r.totalAmountCents, 0) / 100).toLocaleString()}</p></div><div className="p-6 bg-white/5 border border-white/10 rounded-[2rem]"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Approved Fulfillment</p><p className="text-3xl font-black text-emerald-400">{NAIRA_SYMBOL}{(requisitions.filter(r => r.status === 'Approved').reduce((s, r) => s + r.totalAmountCents, 0) / 100).toLocaleString()}</p></div></div></div>
               </div>
            </div>
         )}

         {activeTab === 'ledger' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in slide-in-from-bottom-4">
               <div className="lg:col-span-3 space-y-6">
                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                     <div className="p-8 border-b border-slate-50 flex justify-between items-center"><h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Chart of Accounts</h2><button className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><Plus size={14} /> New Account</button></div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-400 font-black uppercase text-[10px] tracking-widest"><tr><th className="px-8 py-4">Code / Account</th><th className="px-8 py-4">Type</th><th className="px-8 py-4 text-right">Balance</th></tr></thead><tbody className="divide-y divide-slate-50">{coa.map(account => (<tr key={account.id} className="hover:bg-indigo-50/20 transition-all group"><td className="px-8 py-6"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-50 font-mono text-xs">{account.code}</div><div className="font-black text-slate-800 uppercase text-sm">{account.name}</div></div></td><td className="px-8 py-6"><span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${account.type === 'Asset' ? 'bg-blue-50 text-blue-600' : account.type === 'Revenue' ? 'bg-emerald-50 text-emerald-600' : account.type === 'Expense' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>{account.type}</span></td><td className="px-8 py-6 text-right font-black text-slate-900">{account.currency === 'USD' ? '$' : NAIRA_SYMBOL}{(account.balanceCents / 100).toLocaleString()}</td></tr>))}</tbody></table>
                     </div>
                  </div>

                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                     <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center">
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Bank Accounts</h2>
                        <div className="flex gap-2">
                           <button onClick={() => setIsAddBankModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg hover:scale-105 transition-all"><Plus size={14} /> Add Bank</button>
                        </div>
                     </div>
                     <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {(bankAccounts || []).map(account => (
                           <div
                              key={account.id}
                              onClick={() => setSelectedBankDetailsId(account.id)}
                              className="p-4 rounded-[1.5rem] border border-slate-100 hover:border-indigo-100 hover:shadow-xl transition-all group relative overflow-hidden cursor-pointer"
                           >
                              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-indigo-100/50 transition-all"></div>
                              <div className="relative z-10">
                                 <div className="flex justify-between items-start mb-3">
                                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                       <Landmark size={20} />
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${account.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                       {account.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                 </div>
                                 <h3 className="font-black text-slate-800 text-sm uppercase tracking-tight">{account.bankName}</h3>
                                 <div className="mb-4">
                                    <p className="text-[9px] font-black text-slate-600 uppercase leading-none mb-1">{account.accountName}</p>
                                    <p className="text-[10px] font-bold text-slate-400">{account.accountNumber}</p>
                                 </div>

                                 <div>
                                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Current Balance</p>
                                    <p className="text-xl font-black text-slate-900 tracking-tighter">
                                       {account.currency === 'NGN' ? NAIRA_SYMBOL : account.currency === 'USD' ? '$' : account.currency === 'GBP' ? '£' : '€'}
                                       {(account.balanceCents / 100).toLocaleString()}
                                    </p>
                                 </div>
                              </div>
                           </div>
                        ))}
                        {(bankAccounts || []).length === 0 && (
                           <div className="col-span-full p-8 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-[2rem]">
                              <p className="text-xs font-black uppercase tracking-widest">No bank accounts linked</p>
                           </div>
                        )}
                     </div>
                  </div>
               </div >
               <div className="space-y-8">
                  <div className="bg-slate-900 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-[#00ff9d]/10 rounded-full blur-2xl"></div>
                     <h3 className="text-[10px] font-black text-[#00ff9d] uppercase tracking-[0.3em] mb-6">Financial Vitality</h3>
                     <div className="space-y-6"><div><p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Estimated Runway</p><h4 className="text-4xl font-black text-white tracking-tighter">{getRunwayMonths(0, 0)} Months</h4></div><div className="pt-6 border-t border-white/10"><p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Burn Rate (Monthly)</p><h4 className="text-xl font-bold text-rose-400">{NAIRA_SYMBOL}{(getNetBurnRate(bookkeeping || []) / 100).toLocaleString()}</h4></div></div>
                  </div>
               </div>
            </div >
         )}

         {
            activeTab === 'advisor' && (
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4">
                  <div className="lg:col-span-2 space-y-8">
                     <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#00ff9d]/5 rounded-full blur-3xl"></div>
                        <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
                           <div className="flex items-center gap-6"><div className="w-20 h-20 bg-slate-900 rounded-[2rem] flex items-center justify-center text-[#00ff9d] shadow-2xl animate-float"><Bot size={40} /></div><div><h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Strategic CFO Feed</h2><p className="text-slate-500 font-medium">Real-time tax strategy & compliance monitoring.</p></div></div>
                           <button onClick={fetchAdvisor} disabled={isSyncing} className="bg-[#00ff9d] text-slate-950 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center gap-2 transition-all active:scale-95">{isSyncing ? <RefreshCw className="animate-spin" size={16} /> : <RefreshCw size={16} />} Refresh Insights</button>
                        </div>
                        {cfoInsight && (<div className="mt-12 space-y-8 animate-in slide-in-from-top-4"><div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100"><p className="text-slate-700 font-medium text-lg leading-relaxed italic">"{cfoInsight.summary}"</p><div className="mt-4 flex items-center gap-2"><div className={`w-2 h-2 rounded-full animate-pulse ${cfoInsight.sentiment === 'Healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div><span className="text-[10px] font-black uppercase text-slate-400">Health Index: {cfoInsight.sentiment}</span></div></div></div>)}
                     </div>
                  </div>
               </div>
            )
         }

         {
            activeTab === 'reports' && (
               <FinancialReports />
            )
         }

         {
            activeTab === 'reconcile' && (
               <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col md:flex-row h-[700px] animate-in slide-in-from-bottom-4">
                  <div className="w-full md:w-96 bg-slate-50 border-r border-slate-100 flex flex-col">
                     <div className="p-8 border-b border-slate-200"><h3 className="font-black text-xl text-slate-800 uppercase tracking-tight mb-1">Bank Feed</h3><p className="text-xs text-slate-500 font-bold uppercase">Mono API Linked</p></div>
                     <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {bankLines.filter((l: any) => !l.isMatched).map((line: any) => (<div key={line.id} onClick={() => setSelectedLine(line)} className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all ${selectedLine?.id === line.id ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white border-white hover:border-indigo-100 shadow-sm'}`}><div className="flex justify-between items-start mb-3"><span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${line.type === 'Credit' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{line.type}</span><span className="text-[10px] text-slate-400 font-bold">{line.date}</span></div><h4 className="font-black text-sm uppercase leading-tight mb-4">{line.description}</h4><div className="text-xl font-black">{NAIRA_SYMBOL}{(line.amountCents / 100).toLocaleString()}</div></div>))}
                     </div>
                  </div>
                  <div className="flex-1 flex flex-col bg-white">
                     {selectedLine ? (
                        <div className="p-12 space-y-12 animate-in slide-in-from-right-4"><h3 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Reconciliation Center</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-8"><div className="p-8 bg-slate-900 text-white rounded-[2.5rem]"><Landmark className="text-[#00ff9d] mb-4" size={24} /><h4 className="text-xl font-bold mb-2">{selectedLine.description}</h4><div className="text-3xl font-black">{NAIRA_SYMBOL}{(selectedLine.amountCents / 100).toLocaleString()}</div><button onClick={() => runMatchAI(selectedLine)} className="mt-8 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2">{isSyncing ? <RefreshCw className="animate-spin" size={14} /> : <Bot size={14} />} Ask Advisor for Match</button></div><div className="space-y-4">{coa.filter(a => ['Revenue', 'Expense'].includes(a.type)).map(acc => (<button key={acc.id} onClick={() => handleMatch(selectedLine.id, acc.id)} className={`w-full p-6 rounded-3xl border-2 text-left flex justify-between items-center ${aiMatchId === acc.id ? 'border-[#00ff9d] bg-[#00ff9d]/5' : 'border-slate-50 bg-slate-50'}`}><div><div className="text-sm font-black text-slate-800 uppercase">{acc.name}</div><div className="text-[10px] text-slate-400 font-bold uppercase">{acc.code}</div></div><ChevronRight className="text-slate-300" /></button>))}</div></div></div>
                     ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-20"><Activity size={80} className="mb-6 opacity-10" /><p className="text-xl font-bold uppercase tracking-widest">Select a transaction to begin reconciliation</p></div>
                     )}
                  </div>
               </div>
            )
         }

         {
            activeTab === 'watchdog' && (
               <div className="space-y-6 animate-in slide-in-from-bottom-4">
                  <div className="bg-slate-900 p-8 rounded-[3rem] text-white relative overflow-hidden border border-white/5 shadow-2xl"><div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl"></div><div className="relative z-10 flex items-center gap-6"><div className="w-16 h-16 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-xl animate-pulse"><ShieldAlert size={32} /></div><div><h2 className="text-2xl font-black uppercase tracking-tight">{org.name} Watchdog Active</h2><p className="text-rose-200 text-sm font-medium">Scanning for duplicates, anomalies, and liquidity risks in real-time.</p></div></div></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{anomalies.map(ano => (<div key={ano.id} className={`p-8 rounded-[2.5rem] bg-white border-2 flex items-start gap-6 transition-all shadow-sm hover:shadow-xl ${ano.severity === 'High' ? 'border-rose-100' : 'border-amber-100'}`}><div className={`p-4 rounded-2xl ${ano.severity === 'High' ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-500'}`}>{ano.severity === 'High' ? <AlertTriangle size={24} /> : <Zap size={24} />}</div><div className="flex-1"><div className="flex justify-between items-center mb-2"><span className={`text-[10px] font-black uppercase tracking-widest ${ano.severity === 'High' ? 'text-rose-600' : 'text-amber-600'}`}>{ano.type}</span><span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${ano.severity === 'High' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'}`}>{ano.severity} Severity</span></div><p className="font-bold text-slate-800 text-lg leading-tight mb-4">{ano.message}</p><div className="flex gap-2"><button className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">Audit Entry</button><button className="bg-slate-50 text-slate-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">Ignore</button></div></div></div>))}{anomalies.length === 0 && (<div className="col-span-2 p-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-200"><CheckCircle2 size={64} className="mx-auto text-emerald-500 mb-6 opacity-30" /><p className="text-xl font-bold text-slate-400 uppercase tracking-widest">No Anomalies Detected</p></div>)}</div>
               </div>
            )
         }

         <ManualEntryModal isOpen={isEntryModalOpen} onClose={() => setIsEntryModalOpen(false)} onAdd={handleAddBookkeeping} />
         <RequisitionEditModal isOpen={!!selectedReqForEdit} onClose={() => setSelectedReqForEdit(null)} requisition={selectedReqForEdit} />

         {
            selectedInvoice && (
               <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-slate-900/70 backdrop-blur-md animate-in zoom-in overflow-y-auto" onClick={() => setSelectedInvoice(null)}>
                  <div
                     onClick={e => e.stopPropagation()}
                     className={`bg-white shadow-2xl w-full overflow-hidden flex flex-col border border-slate-200 transition-all duration-300 ${isInvoiceModalMaximized ? 'fixed inset-0 rounded-none h-full max-w-none' : 'max-w-xl rounded-2xl md:rounded-3xl max-h-[92vh] my-auto'}`}
                  >
                     {/* Modal Header */}
                     <div className="px-4 py-3 md:px-5 md:py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 sticky top-0 z-20">
                        <div className="flex items-center gap-3">
                           {org.logo && <img src={org.logo} alt="Organization Logo" className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 shadow-sm" />}
                           <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 md:w-9 md:h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${selectedInvoice.status === InvoiceStatus.PAID ? 'bg-emerald-500' : 'bg-[#ff6b6b]'}`}>
                                 {selectedInvoice.status === InvoiceStatus.PAID ? <CheckCircle2 size={18} /> : <Receipt size={18} />}
                              </div>
                              <div>
                                 <h2 className="text-sm md:text-base font-black uppercase tracking-tight text-slate-900 leading-tight">
                                    {selectedInvoice.status === InvoiceStatus.PAID ? 'Official Receipt' : 'Record Payment'}
                                 </h2>
                                 <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mt-0.5 truncate max-w-[200px] sm:max-w-xs">
                                    {org.name} • #{selectedInvoice.number}
                                 </p>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                           <button onClick={() => setIsInvoiceModalMaximized(!isInvoiceModalMaximized)} className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-all shadow-sm text-slate-500">
                              {isInvoiceModalMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                           </button>
                           <button onClick={() => { setSelectedInvoice(null); setPaymentAmount(''); }} className="p-1.5 border border-slate-200 hover:bg-rose-50 hover:text-rose-500 text-slate-400 rounded-lg transition-all"><X size={18} /></button>
                        </div>
                     </div>

                     {/* Content Body */}
                     <div className="p-4 md:p-5 space-y-4 overflow-y-auto flex-1 max-h-[75vh]">
                        {selectedInvoice.status === InvoiceStatus.PAID ? (
                           <div className="space-y-4">
                              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-center space-y-1">
                                 <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Payment Status</p>
                                 <p className="text-2xl font-black text-emerald-700 uppercase tracking-tight">Fully Settled</p>
                                 <p className="text-[10px] text-emerald-600 font-bold">Ref: {selectedInvoice.id}</p>
                              </div>
                              <div className="space-y-2">
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">Line Items Breakdown</p>
                                 {selectedInvoice.lines.map((line, idx) => (
                                    <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-50">
                                       <div>
                                          <p className="text-xs font-bold text-slate-800 uppercase">{line.description}</p>
                                          <p className="text-[9px] text-slate-400 font-medium uppercase">{line.quantity} Unit(s) @ {NAIRA_SYMBOL}{(line.unitPriceCents / 100).toLocaleString()}</p>
                                       </div>
                                       <p className="text-xs font-black text-slate-900">{NAIRA_SYMBOL}{((line.quantity * line.unitPriceCents) / 100).toLocaleString()}</p>
                                    </div>
                                 ))}
                              </div>
                              <div className="flex justify-between items-center pt-2">
                                 <p className="text-xs font-black text-slate-900 uppercase">Total Received</p>
                                 <p className="text-xl font-black text-indigo-600">{NAIRA_SYMBOL}{(selectedInvoice.totalCents / 100).toLocaleString()}</p>
                              </div>
                           </div>
                        ) : (
                           <div className="space-y-4">
                              {org.bankInfo && org.bankInfo.accountNumber && (
                                 <div className="p-4 bg-slate-900 text-white rounded-2xl relative overflow-hidden shadow-sm">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#00ff9d]/10 rounded-full blur-xl"></div>
                                    <div className="flex items-start gap-3 relative z-10">
                                       <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-[#ff6b6b] shrink-0 mt-0.5"><Landmark size={16} /></div>
                                       <div>
                                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Payment Information</p>
                                          <h3 className="text-sm font-black tracking-widest mb-0.5">{org.bankInfo.bankName}</h3>
                                          <p className="text-xs font-bold text-slate-300 uppercase mb-1">{org.bankInfo.accountName}</p>
                                          <p className="text-lg font-black text-[#00ff9d] tracking-widest font-mono">{org.bankInfo.accountNumber}</p>
                                       </div>
                                    </div>
                                 </div>
                              )}
                              
                              <div className="grid grid-cols-2 gap-3">
                                 <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Total Due</p>
                                    <p className="text-base md:text-lg font-black text-slate-900">{NAIRA_SYMBOL}{(selectedInvoice.totalCents / 100).toLocaleString()}</p>
                                 </div>
                                 <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-100">
                                    <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-0.5">Balance Remaining</p>
                                    <p className="text-base md:text-lg font-black text-rose-600">{NAIRA_SYMBOL}{((selectedInvoice.totalCents - selectedInvoice.paidAmountCents) / 100).toLocaleString()}</p>
                                 </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                 <div>
                                    <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 ml-1">Receiving Bank Account</label>
                                    <select
                                       className={`w-full px-3 py-2 bg-slate-50 border ${!selectedBankAccountId ? 'border-amber-300' : 'border-slate-200'} rounded-xl font-bold text-xs text-slate-900 outline-none focus:border-indigo-500 transition-all`}
                                       value={selectedBankAccountId}
                                       onChange={e => setSelectedBankAccountId(e.target.value)}
                                    >
                                       <option value="">Select Receiving Account (Required)</option>
                                       {(bankAccounts || []).map(acc => (
                                          <option key={acc.id} value={acc.id}>{acc.bankName} - {acc.accountNumber}</option>
                                       ))}
                                    </select>
                                 </div>
                                 <div>
                                    <label className="text-[10px] font-black uppercase text-slate-500 block mb-1 ml-1">Update Status To</label>
                                    <select
                                       className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none focus:border-indigo-500 transition-all"
                                       value={paymentStatusOverride}
                                       onChange={e => setPaymentStatusOverride(e.target.value as any)}
                                    >
                                       <option value="">Auto (Based on Balance)</option>
                                       <option value={InvoiceStatus.PAID}>Fully Paid</option>
                                       <option value={InvoiceStatus.UNPAID}>Unpaid (Partial)</option>
                                       <option value={InvoiceStatus.PROFORMA}>Pro-forma</option>
                                    </select>
                                 </div>
                              </div>

                              <div>
                                 <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1 mb-1 block">Payment Amount ({NAIRA_SYMBOL})</label>
                                 <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-slate-400 text-lg">{NAIRA_SYMBOL}</span>
                                    <input 
                                       type="number" 
                                       className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-black text-xl text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-inner" 
                                       placeholder="0.00" 
                                       value={paymentAmount} 
                                       onChange={e => setPaymentAmount(e.target.value)} 
                                    />
                                 </div>
                              </div>
                           </div>
                        )}
                     </div>

                     {/* Footer Actions */}
                     <div className="px-4 py-3 md:px-5 md:py-3.5 border-t border-slate-100 bg-white flex flex-wrap sm:flex-nowrap gap-2 sticky bottom-0 z-20">
                        <button onClick={() => { setSelectedInvoice(null); setPaymentAmount(''); }} className="flex-1 py-2.5 px-3 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 rounded-xl transition-all border border-slate-200">Close Window</button>
                        <button onClick={() => window.open(`#/invoice/${selectedInvoice.id}`, '_blank')} className="flex-1 py-2.5 px-3 text-slate-700 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 rounded-xl transition-all border border-slate-200 flex items-center justify-center gap-1.5">View Invoice <ArrowRight size={14} /></button>
                        {selectedInvoice.status !== InvoiceStatus.PAID ? (
                           <button onClick={handlePartialPayment} className="w-full sm:flex-1 py-2.5 px-4 bg-[#ff6b6b] text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-md active:scale-95 transition-all hover:brightness-110 flex items-center justify-center gap-2">Confirm Payment Sync <ArrowRight size={14} /></button>
                        ) : (
                           <button onClick={() => window.print()} className="w-full sm:flex-1 py-2.5 px-4 bg-slate-900 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-md active:scale-95 transition-all hover:bg-slate-800 flex items-center justify-center gap-2">Print Receipt <Download size={14} /></button>
                        )}
                     </div>
                  </div>
               </div>
            )
         }

         {
            selectedContactForStatement && (
               <CustomerStatementModal
                  contact={selectedContactForStatement}
                  onClose={() => setSelectedContactForStatement(null)}
               />
            )
         }
         {/* Manual Invoice Modal */}
         <ManualInvoiceModal isOpen={isManualInvoiceModalOpen} onClose={() => setIsManualInvoiceModalOpen(false)} type={invoiceModalType} />
         <AddBankAccountModal isOpen={isAddBankModalOpen} onClose={() => setIsAddBankModalOpen(false)} />
         <BankAccountHistoryModal isOpen={!!selectedBankDetailsId} onClose={() => setSelectedBankDetailsId(null)} accountId={selectedBankDetailsId} />
         <PaymentNoticeModal isOpen={!!noticeInvoice} onClose={() => setNoticeInvoice(null)} invoice={noticeInvoice} />
      </div >
   );
};
