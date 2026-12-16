import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  Check,
  Copy,
  Building2,
  Sparkles,
  Truck,
  Store,
  Calendar,
  Phone,
  Mail,
  MapPin,
  User,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Info,
  Printer,
  ChevronLeft,
  ChevronRight,
  Snowflake,
  Utensils
} from 'lucide-react';
import {
  XQUISITE_CHRISTMAS_MENU,
  CHRISTMAS_MENU_SECTIONS,
  CHRISTMAS_SHOWCASE_SLIDES,
  ChristmasMenuItem,
  resolveXquisiteFoodImage
} from '../data/christmasMenu';
import { supabase } from '../services/supabase';
import { NAIRA_SYMBOL } from '../utils/finance';

const XQUISITE_ORG_ID = '10959119-72e4-4e57-ba54-923e36bba6a6';
const XQUISITE_WHATSAPP_NUMBER = '2348032019441';

interface PublicBankAccount {
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
}

const DEFAULT_XQUISITE_BANKS: PublicBankAccount[] = [
  {
    bankName: 'GTBank',
    accountName: 'Xquisite Cuisine Ltd',
    accountNumber: '0210736266',
    currency: 'NGN'
  },
  {
    bankName: 'First Bank',
    accountName: 'Xquisite Cuisine',
    accountNumber: '2022655945',
    currency: 'NGN'
  }
];

interface BasketEntry {
  key: string; // item.id or item.id::variant.id
  itemId: string;
  name: string;
  section: string;
  price: number | null; // Naira (null = price on request)
  quantity: number;
  servesLabel?: string;
}

interface SubmittedOrder {
  orderReference: string;
  invoiceId?: string;
  syncedToSystem: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfillmentType: 'delivery' | 'pickup';
  eventDate: string;
  deliveryAddress: string;
  notes: string;
  items: BasketEntry[];
  subtotalNaira: number;
  hasQuoteItems: boolean;
}

export const ChristmasShopMenu: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({
    'xmas-peppered-snails': 'jumbo'
  });
  const [basket, setBasket] = useState<BasketEntry[]>([]);
  const [isBasketOpen, setIsBasketOpen] = useState<boolean>(false);
  const [checkoutStep, setCheckoutStep] = useState<'basket' | 'details' | 'payment'>('basket');

  // Customer Checkout Form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Bank Accounts & Submission
  const [bankAccounts, setBankAccounts] = useState<PublicBankAccount[]>(DEFAULT_XQUISITE_BANKS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Festive Signature Food Carousel state
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);

  useEffect(() => {
    if (isCarouselPaused) return;
    const timer = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % CHRISTMAS_SHOWCASE_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isCarouselPaused]);

  const activeSlide = CHRISTMAS_SHOWCASE_SLIDES[carouselIdx];
  const handlePrevSlide = () =>
    setCarouselIdx((prev) => (prev - 1 + CHRISTMAS_SHOWCASE_SLIDES.length) % CHRISTMAS_SHOWCASE_SLIDES.length);
  const handleNextSlide = () =>
    setCarouselIdx((prev) => (prev + 1) % CHRISTMAS_SHOWCASE_SLIDES.length);

  // Fetch live Xquisite bank accounts from Supabase public RPC
  useEffect(() => {
    let active = true;
    const loadBanks = async () => {
      if (!supabase) return;
      try {
        const { data, error } = await supabase.rpc('get_public_org_bank_accounts', {
          p_org_id: XQUISITE_ORG_ID
        });
        if (!error && Array.isArray(data) && data.length > 0 && active) {
          setBankAccounts(
            data.map((row: any) => ({
              bankName: row.bank_name || 'Bank',
              accountName: row.account_name || 'Xquisite Cuisine',
              accountNumber: row.account_number,
              currency: row.currency || 'NGN'
            }))
          );
        }
      } catch (e) {
        console.warn('[ChristmasShopMenu] Using fallback Xquisite bank accounts', e);
      }
    };
    loadBanks();
    return () => {
      active = false;
    };
  }, []);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return XQUISITE_CHRISTMAS_MENU.filter((item) => {
      const matchesSection = activeSection === 'All' || item.section === activeSection;
      if (!matchesSection) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.subtitle || '').toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
      );
    });
  }, [activeSection, searchQuery]);

  const groupedSections = useMemo(() => {
    const map = new Map<string, ChristmasMenuItem[]>();
    for (const sec of CHRISTMAS_MENU_SECTIONS) {
      const items = filteredMenu.filter((i) => i.section === sec);
      if (items.length > 0) map.set(sec, items);
    }
    return Array.from(map.entries());
  }, [filteredMenu]);

  const resolveItemSelection = (item: ChristmasMenuItem) => {
    if (item.variants && item.variants.length > 0) {
      const chosenId = selectedVariants[item.id] || item.variants[0].id;
      const variant = item.variants.find((v) => v.id === chosenId) || item.variants[0];
      return {
        key: `${item.id}::${variant.id}`,
        name: `${item.name} (${variant.label})`,
        price: variant.price
      };
    }
    return {
      key: item.id,
      name: item.name,
      price: item.price
    };
  };

  const getBasketQty = (key: string) => basket.find((b) => b.key === key)?.quantity || 0;

  const addToBasket = (item: ChristmasMenuItem) => {
    const sel = resolveItemSelection(item);
    setBasket((prev) => {
      const existing = prev.find((b) => b.key === sel.key);
      if (existing) {
        return prev.map((b) => (b.key === sel.key ? { ...b, quantity: b.quantity + 1 } : b));
      }
      return [
        ...prev,
        {
          key: sel.key,
          itemId: item.id,
          name: sel.name,
          section: item.section,
          price: sel.price,
          quantity: 1,
          servesLabel: item.servesLabel
        }
      ];
    });
  };

  const updateBasketQty = (key: string, delta: number) => {
    setBasket((prev) =>
      prev
        .map((b) => (b.key === key ? { ...b, quantity: b.quantity + delta } : b))
        .filter((b) => b.quantity > 0)
    );
  };

  const removeFromBasket = (key: string) => {
    setBasket((prev) => prev.filter((b) => b.key !== key));
  };

  const totalItemCount = useMemo(() => basket.reduce((sum, b) => sum + b.quantity, 0), [basket]);
  const subtotalNaira = useMemo(
    () => basket.reduce((sum, b) => sum + (b.price ? b.price * b.quantity : 0), 0),
    [basket]
  );
  const hasQuoteItems = useMemo(() => basket.some((b) => b.price === null), [basket]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (basket.length === 0) {
      setSubmitError('Your shopping basket is empty.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setSubmitError('Please enter your name and phone / WhatsApp number.');
      return;
    }
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setSubmitError('Please enter your delivery address or select Self Collection (Pickup).');
      return;
    }

    setIsSubmitting(true);
    const fallbackRef = `XQ-XMAS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    let orderRef = fallbackRef;
    let invoiceId: string | undefined;
    let syncedToSystem = false;

    try {
      if (supabase) {
        const rpcItems = basket.map((b) => ({
          id: b.itemId,
          name: `${b.name} [Christmas Menu]`,
          quantity: b.quantity,
          priceCents: b.price ? Math.round(b.price * 100) : 0,
          category: `Christmas · ${b.section}`
        }));

        const { data, error } = await supabase.rpc('submit_christmas_menu_order', {
          p_customer_name: customerName.trim(),
          p_customer_phone: customerPhone.trim(),
          p_customer_email: customerEmail.trim(),
          p_delivery_address:
            fulfillmentType === 'pickup' ? 'Self Collection (Pickup)' : deliveryAddress.trim(),
          p_event_date: eventDate,
          p_fulfillment_type: fulfillmentType,
          p_notes: notes.trim() || 'Online Christmas Menu Order',
          p_items: rpcItems
        });

        if (!error && data) {
          orderRef = data.invoiceNumber || fallbackRef;
          invoiceId = data.invoiceId;
          syncedToSystem = true;
        } else if (error) {
          console.warn('[ChristmasShopMenu] RPC submit warning:', error.message);
        }
      }
    } catch (err) {
      console.warn('[ChristmasShopMenu] Offline fallback used for order submission:', err);
    } finally {
      setSubmittedOrder({
        orderReference: orderRef,
        invoiceId,
        syncedToSystem,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        fulfillmentType,
        eventDate,
        deliveryAddress:
          fulfillmentType === 'pickup' ? 'Self Collection (Pickup)' : deliveryAddress.trim(),
        notes: notes.trim(),
        items: [...basket],
        subtotalNaira,
        hasQuoteItems
      });
      setCheckoutStep('payment');
      setIsSubmitting(false);
    }
  };

  const buildOrderSummaryText = (order: SubmittedOrder) => {
    const itemLines = order.items
      .map(
        (i) =>
          `• ${i.quantity}x ${i.name} — ${
            i.price !== null
              ? `${NAIRA_SYMBOL}${(i.price * i.quantity).toLocaleString()}`
              : 'Price on Request'
          }`
      )
      .join('\n');

    const bankLines = bankAccounts
      .map((b) => `${b.bankName} — ${b.accountNumber} (${b.accountName})`)
      .join('\n');

    return [
      `*XQUISITE CHRISTMAS MENU ORDER*`,
      `Reference: *${order.orderReference}*`,
      `Customer: ${order.customerName}`,
      `Phone: ${order.customerPhone}`,
      `Date: ${new Date(order.eventDate).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })}`,
      `Fulfillment: ${
        order.fulfillmentType === 'pickup'
          ? 'Self Collection (Pickup)'
          : `Delivery (${order.deliveryAddress})`
      }`,
      order.notes ? `Notes: ${order.notes}` : '',
      ``,
      `*ITEMS ORDERED (Every dish serves 10):*`,
      itemLines,
      ``,
      `*TOTAL PAYABLE: ${NAIRA_SYMBOL}${order.subtotalNaira.toLocaleString()}*${
        order.hasQuoteItems ? ' (+ Price-on-Request items to be confirmed)' : ''
      }`,
      ``,
      `*BANK TRANSFER DETAILS:*`,
      bankLines,
      ``,
      `Please find my transfer confirmation / order request attached.`
    ]
      .filter(Boolean)
      .join('\n');
  };

  const openWhatsAppOrder = (order: SubmittedOrder) => {
    const text = encodeURIComponent(buildOrderSummaryText(order));
    window.open(`https://wa.me/${XQUISITE_WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const startNewOrder = () => {
    setBasket([]);
    setSubmittedOrder(null);
    setCheckoutStep('basket');
    setIsBasketOpen(false);
    setNotes('');
  };

  return (
    <div className="min-h-screen bg-[#FCF9F4] text-slate-900 font-sans selection:bg-[#7A1F2B] selection:text-white">
      {/* Top Festive Accent Strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#7A1F2B] via-[#C86D2D] to-[#214E34]" />

      {/* Sticky Brand Header */}
      <header className="sticky top-0 z-30 bg-[#FCF9F4]/95 backdrop-blur-md border-b border-[#E8DFD1] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/xquisite-logo-full.png"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/xquisite-logo.png';
              }}
              alt="Xquisite Cuisine"
              className="h-9 sm:h-11 object-contain shrink-0"
            />
            <div className="hidden sm:block border-l border-[#E0D4C3] pl-3 min-w-0">
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#7A1F2B]">
                Christmas Menu
              </p>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                Every dish serves 10 · Order online & pay via bank transfer
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsBasketOpen(true);
              if (submittedOrder) setCheckoutStep('payment');
              else setCheckoutStep('basket');
            }}
            className="relative inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#7A1F2B] hover:bg-[#5E1620] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#7A1F2B]/20 transition-all active:scale-95 shrink-0"
          >
            <ShoppingBag size={17} />
            <span>Basket</span>
            {totalItemCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#F5D08A] text-[#5E1620] text-[11px] font-black">
                {totalItemCount} · {NAIRA_SYMBOL}
                {subtotalNaira.toLocaleString()}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Festive Christmas Hero Banner with Editorial Backdrop */}
      <section className="relative overflow-hidden border-b border-[#3D151B]">
        {/* Full-bleed Christmas Feast Photography */}
        <img
          src="/xquisite-christmas/christmas-table-hero.jpg"
          alt="Xquisite Christmas Feast Table"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
        />
        {/* Warm Festive Burgundy-Mahogany Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B0C11]/80 via-[#3D1219]/75 to-[#1F0B0E]/90" />

        {/* Subtle Decorative Festive Holly & Gold Corner Accents */}
        <svg
          className="pointer-events-none absolute -top-4 -left-4 w-44 h-44 text-[#2E6B47]/45 hidden sm:block"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M15 20 C60 15, 95 45, 115 90 C75 85, 35 65, 15 20 Z" fill="currentColor" />
          <path d="M25 65 C65 55, 105 70, 140 105 C95 115, 55 100, 25 65 Z" fill="currentColor" opacity="0.8" />
          <path d="M60 10 C95 25, 125 55, 145 95 C115 80, 85 50, 60 10 Z" fill="currentColor" opacity="0.65" />
          <circle cx="52" cy="48" r="8" fill="#D93848" />
          <circle cx="67" cy="40" r="7" fill="#E64A5A" />
          <circle cx="63" cy="57" r="6.5" fill="#C42535" />
          <circle cx="118" cy="76" r="4" fill="#F5D08A" opacity="0.85" />
        </svg>
        <svg
          className="pointer-events-none absolute -top-4 -right-4 w-44 h-44 text-[#2E6B47]/45 hidden sm:block -scale-x-100"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M15 20 C60 15, 95 45, 115 90 C75 85, 35 65, 15 20 Z" fill="currentColor" />
          <path d="M25 65 C65 55, 105 70, 140 105 C95 115, 55 100, 25 65 Z" fill="currentColor" opacity="0.8" />
          <path d="M60 10 C95 25, 125 55, 145 95 C115 80, 85 50, 60 10 Z" fill="currentColor" opacity="0.65" />
          <circle cx="52" cy="48" r="8" fill="#D93848" />
          <circle cx="67" cy="40" r="7" fill="#E64A5A" />
          <circle cx="63" cy="57" r="6.5" fill="#C42535" />
          <circle cx="118" cy="76" r="4" fill="#F5D08A" opacity="0.85" />
        </svg>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-11 sm:py-16 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5D08A]/15 backdrop-blur-md border border-[#F5D08A]/40 text-[#F8DCA4] text-[11px] font-black uppercase tracking-[0.22em] mb-4 shadow-sm">
            <Snowflake size={13} /> Season&apos;s Greetings · Festive Catering Collection <Sparkles size={13} />
          </div>
          <h1
            className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-white mb-3 drop-shadow-md"
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
          >
            The Xquisite Christmas Menu
          </h1>
          <p className="text-sm sm:text-base text-[#F7ECE0]/90 max-w-2xl mx-auto leading-relaxed">
            <strong className="text-[#F5D08A]">Every dish serves 10.</strong> Curate your festive
            table with signature dishes from Xquisite&apos;s kitchen, review your shopping basket,
            and complete payment effortlessly via bank transfer.
          </p>

          {/* Search Input */}
          <div className="max-w-xl mx-auto mt-7 relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search turkey, lamb, jollof, snails, desserts..."
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white/95 backdrop-blur border border-[#F5D08A]/40 text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-xl focus:border-[#F5D08A] focus:ring-2 focus:ring-[#F5D08A]/35 outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Prominent Mistletoe & Wreath Season's Greetings Welcome Ribbon */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#FAF3E8] via-[#FCF9F4] to-[#FAF3E8] border border-[#E5D9C7] px-5 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
            <img
              src="/xquisite-christmas/christmas-mistletoe.jpg"
              alt="Festive Hanging Christmas Mistletoe"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-[#E2D2B8] bg-[#FCF9F4] shrink-0 shadow-md"
            />
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#214E34]">
                Under the Mistletoe · Merry Christmas from Xquisite
              </p>
              <h2
                className="text-lg sm:text-2xl font-serif font-bold text-[#7A1F2B] leading-snug mt-0.5"
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              >
                Festive Feasts Crafted for Unforgettable Holiday Gatherings
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Every dish serves 10 · Curated fresh for Christmas Eve, Christmas Day &amp; New Year celebrations
              </p>
            </div>
          </div>
          <img
            src="/xquisite-christmas/christmas-wreath.jpg"
            alt="Festive Evergreen Christmas Wreath"
            className="hidden md:block w-28 h-28 rounded-full object-cover border-2 border-[#E2D2B8] bg-[#FCF9F4] shrink-0 shadow-md"
          />
        </div>
      </section>

      {/* Signature Xquisite Food Carousel */}
      <section
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-4"
        onMouseEnter={() => setIsCarouselPaused(true)}
        onMouseLeave={() => setIsCarouselPaused(false)}
      >
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-[#7A1F2B] text-[#F5D08A] flex items-center justify-center shadow-sm">
              <Utensils size={14} />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#2B1B18]">
                Taste of Xquisite · Festive Showcase
              </h2>
              <p className="text-[11px] text-slate-500">
                Real dishes crafted in our kitchen — click any highlight to add directly to your basket
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Previous dish"
              className="w-9 h-9 rounded-full bg-white border border-[#E2D6C5] hover:border-[#7A1F2B] text-slate-700 hover:text-[#7A1F2B] flex items-center justify-center shadow-sm transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next dish"
              className="w-9 h-9 rounded-full bg-white border border-[#E2D6C5] hover:border-[#7A1F2B] text-slate-700 hover:text-[#7A1F2B] flex items-center justify-center shadow-sm transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Main Carousel Frame */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#E5D9C7] bg-[#241310] h-[300px] sm:h-[360px]">
          <img
            key={activeSlide.id}
            src={activeSlide.image}
            alt={activeSlide.title}
            className="w-full h-full object-cover object-center transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0B0D]/90 via-[#1A0B0D]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0B0D]/85 via-transparent to-transparent" />

          {/* Slide Content Overlay */}
          <div className="absolute inset-0 p-6 sm:p-9 flex flex-col justify-end sm:justify-center max-w-xl">
            <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#214E34]/90 border border-[#68B084]/40 text-[#E8F8EE] text-[10px] font-black uppercase tracking-widest mb-2.5 shadow">
              <Sparkles size={11} /> {activeSlide.badge}
            </div>
            <h3
              className="text-2xl sm:text-4xl font-serif font-bold text-white leading-tight drop-shadow"
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            >
              {activeSlide.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#F4E9DC]/90 mt-2 leading-relaxed line-clamp-2 sm:line-clamp-3">
              {activeSlide.subtitle}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="px-3.5 py-2 rounded-xl bg-[#F5D08A] text-[#2B1B18] font-black text-xs sm:text-sm shadow">
                {activeSlide.priceLabel}
              </span>
              {(() => {
                const linkedItem = XQUISITE_CHRISTMAS_MENU.find((m) => m.id === activeSlide.menuItemId);
                if (!linkedItem) return null;
                const sel = resolveItemSelection(linkedItem);
                const inQty = getBasketQty(sel.key);
                return (
                  <button
                    type="button"
                    onClick={() => addToBasket(linkedItem)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7A1F2B] hover:bg-[#962837] text-white font-bold text-xs sm:text-sm shadow-lg transition-all active:scale-95"
                  >
                    <Plus size={15} />
                    {inQty > 0 ? `Add Another (${inQty} in Basket)` : 'Add to Basket'}
                  </button>
                );
              })()}
            </div>
          </div>

          {/* Mobile Prev/Next Floating Arrows */}
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label="Previous dish"
            className="sm:hidden absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 backdrop-blur text-white flex items-center justify-center"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="Next dish"
            className="sm:hidden absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 backdrop-blur text-white flex items-center justify-center"
          >
            <ChevronRight size={16} />
          </button>

          {/* Pagination Dots */}
          <div className="absolute bottom-3.5 right-4 flex items-center gap-1.5">
            {CHRISTMAS_SHOWCASE_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCarouselIdx(idx)}
                aria-label={`View ${s.title}`}
                className={`h-2 rounded-full transition-all ${
                  idx === carouselIdx ? 'w-7 bg-[#F5D08A]' : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Interactive Dish Thumbnail Strip */}
        <div className="mt-3 grid grid-cols-7 gap-2">
          {CHRISTMAS_SHOWCASE_SLIDES.map((s, idx) => (
            <button
              key={`thumb-${s.id}`}
              type="button"
              onClick={() => setCarouselIdx(idx)}
              className={`group relative rounded-xl overflow-hidden aspect-[16/10] border-2 transition-all ${
                idx === carouselIdx
                  ? 'border-[#7A1F2B] ring-2 ring-[#7A1F2B]/25 scale-[1.02]'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              title={s.title}
            >
              <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 py-1 hidden md:block">
                <p className="text-[9px] font-bold text-white truncate">{s.title}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section Filter Pills */}
      <nav className="sticky top-[62px] sm:top-[72px] z-20 bg-[#FCF9F4]/95 backdrop-blur border-b border-[#EAE0D2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 overflow-x-auto md:flex-wrap md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            onClick={() => setActiveSection('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              activeSection === 'All'
                ? 'bg-[#7A1F2B] text-white shadow-sm'
                : 'bg-white border border-[#E2D6C5] text-slate-600 hover:border-[#7A1F2B]/40 hover:text-[#7A1F2B]'
            }`}
          >
            All Sections ({XQUISITE_CHRISTMAS_MENU.length})
          </button>
          {CHRISTMAS_MENU_SECTIONS.map((sec) => (
            <button
              key={sec}
              onClick={() => setActiveSection(sec)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                activeSection === sec
                  ? 'bg-[#7A1F2B] text-white shadow-sm'
                  : 'bg-white border border-[#E2D6C5] text-slate-600 hover:border-[#7A1F2B]/40 hover:text-[#7A1F2B]'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </nav>

      {/* Menu Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-32 space-y-12">
        {groupedSections.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-[#EAE0D2]">
            <p className="text-slate-500 font-semibold">No dishes match "{searchQuery}".</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveSection('All');
              }}
              className="mt-3 text-xs font-bold uppercase tracking-widest text-[#7A1F2B] underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          groupedSections.map(([sectionName, sectionItems], secIdx) => (
            <React.Fragment key={sectionName}>
            <section className="space-y-5">
              <div className="flex items-end justify-between border-b border-[#E5D9C7] pb-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#7A1F2B] tracking-tight">
                    {sectionName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Every dish serves 10 unless stated</p>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  {sectionItems.length} {sectionItems.length === 1 ? 'dish' : 'dishes'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {sectionItems.map((item) => {
                  const sel = resolveItemSelection(item);
                  const qty = getBasketQty(sel.key);
                  const isInBasket = qty > 0;

                  const cardImage = item.image || resolveXquisiteFoodImage(item.name, item.section);

                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl overflow-hidden bg-white border transition-all flex flex-col justify-between ${
                        isInBasket
                          ? 'border-[#7A1F2B] ring-2 ring-[#7A1F2B]/20 shadow-lg'
                          : 'border-[#EAE0D2] hover:border-[#C86D2D]/60 shadow-sm hover:shadow-xl'
                      }`}
                    >
                      <div>
                        {/* Dish Food Photography Header */}
                        <div className="relative h-44 w-full overflow-hidden bg-[#2B1B18]">
                          <img
                            src={cardImage}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />

                          {/* Top-left Festive / Selected Badge */}
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            {isInBasket ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider shadow">
                                <Check size={11} /> In Basket ({qty})
                              </span>
                            ) : item.featured ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#214E34]/90 text-[#F5D08A] text-[10px] font-black uppercase tracking-wider shadow">
                                <Sparkles size={10} /> Festive Favourite
                              </span>
                            ) : null}
                          </div>

                          {/* Top-right Price Pill */}
                          <div className="absolute top-3 right-3">
                            {sel.price !== null ? (
                              <span className="inline-block px-3 py-1 rounded-full bg-white/95 backdrop-blur text-[#7A1F2B] font-black text-xs sm:text-sm shadow-md">
                                {NAIRA_SYMBOL}
                                {sel.price.toLocaleString()}
                              </span>
                            ) : (
                              <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100/95 backdrop-blur text-amber-900 font-bold text-[10px] uppercase tracking-wider shadow-md">
                                Price on Request
                              </span>
                            )}
                          </div>

                          {/* Bottom-left Sub-section / Serves Label */}
                          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-white/90 drop-shadow">
                              {item.subSection || item.servesLabel || 'Serves 10'}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5">
                          <h3 className="text-base font-bold text-[#2B1B18] leading-snug">
                            {item.name}
                          </h3>
                          {item.subtitle && (
                            <p className="text-[11px] font-semibold text-[#7A1F2B]/80 italic mt-0.5">
                              [{item.subtitle}]
                            </p>
                          )}

                          <p className="text-xs text-slate-600 leading-relaxed mt-2">
                            {item.description}
                          </p>

                          {/* Variant selector (e.g., Peppered Jumbo Snails sizes) */}
                          {item.variants && item.variants.length > 0 && (
                            <div className="mt-3.5 pt-3 border-t border-slate-100">
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                                Select Size
                              </p>
                              <div className="grid grid-cols-3 gap-1.5">
                                {item.variants.map((v) => {
                                  const isChosen =
                                    (selectedVariants[item.id] || item.variants![0].id) === v.id;
                                  return (
                                    <button
                                      key={v.id}
                                      type="button"
                                      onClick={() =>
                                        setSelectedVariants((prev) => ({ ...prev, [item.id]: v.id }))
                                      }
                                      className={`px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all text-center ${
                                        isChosen
                                          ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                                          : 'bg-[#FCF9F4] text-slate-700 border-[#E5D9C7] hover:border-[#7A1F2B]/40'
                                      }`}
                                    >
                                      <div>{v.label}</div>
                                      <div className="text-[10px] opacity-90">
                                        {NAIRA_SYMBOL}
                                        {(v.price / 1000).toFixed(0)}k
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-400">
                          {item.servesLabel || 'Serves 10'}
                        </span>

                        {isInBasket ? (
                          <div className="inline-flex items-center gap-1.5 bg-[#7A1F2B]/10 rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => updateBasketQty(sel.key, -1)}
                              className="w-7 h-7 rounded-lg bg-white text-[#7A1F2B] flex items-center justify-center shadow-sm hover:bg-[#7A1F2B] hover:text-white transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-7 text-center text-xs font-black text-[#7A1F2B]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBasketQty(sel.key, 1)}
                              className="w-7 h-7 rounded-lg bg-[#7A1F2B] text-white flex items-center justify-center shadow-sm hover:bg-[#5E1620] transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToBasket(item)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2B1B18] hover:bg-[#7A1F2B] text-white text-xs font-bold transition-all active:scale-95"
                          >
                            <Plus size={14} />
                            {sel.price !== null ? 'Add to Basket' : 'Add for Quote'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Prominent Decorated Christmas Tree Festive Feature (strategically placed right after The Christmas Table) */}
            {secIdx === 0 && (
              <section className="rounded-3xl overflow-hidden bg-[#241210] border border-[#E5D9C7] shadow-xl grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 relative min-h-[280px] sm:min-h-[340px]">
                  <img
                    src="/xquisite-christmas/christmas-tree.jpg"
                    alt="Decorated Luxury Christmas Tree & Dining Table"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/25 via-transparent to-[#241210]/65" />
                </div>
                <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-gradient-to-br from-[#2B0E14] via-[#3A121A] to-[#1E3B2B] text-white relative overflow-hidden">
                  <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#F5D08A]/15 border border-[#F5D08A]/35 text-[#F5D08A] text-[10px] font-black uppercase tracking-[0.2em] mb-3">
                    <Snowflake size={11} /> Celebrate Around the Xquisite Tree &amp; Table
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-serif font-bold text-white leading-tight"
                    style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  >
                    Hosting Family, Friends, or Corporate Guests This Christmas?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F4E9DC]/90 mt-2.5 leading-relaxed max-w-xl">
                    From our imported French <strong className="text-[#F5D08A]">Dinde de Noël</strong> and
                    slow-roasted lamb to smoky festive Jollof, peppered jumbo snails, and homemade desserts —
                    curate your entire holiday table and settle seamlessly by direct bank transfer.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {(['Signature Mains', 'A Few Festive Extras', 'Desserts'] as const).map((sec) => (
                      <button
                        key={`jump-${sec}`}
                        type="button"
                        onClick={() => {
                          setActiveSection(sec);
                          window.scrollTo({ top: 520, behavior: 'smooth' });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#F5D08A] hover:text-[#2B1B18] border border-white/20 text-white text-xs font-bold transition-all"
                      >
                        Explore {sec} →
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}
            </React.Fragment>
          ))
        )}

        {/* Direct Bank Transfer Info Strip with Festive Banner */}
        <section className="rounded-3xl overflow-hidden bg-white border border-[#E5D9C7] shadow-md">
          <div className="relative h-28 sm:h-32 overflow-hidden bg-[#241310]">
            <img
              src="/xquisite-christmas/christmas-desserts-feast.jpg"
              alt="Xquisite Festive Desserts"
              className="w-full h-full object-cover object-center opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2B0C11]/90 via-[#2B0C11]/70 to-[#214E34]/65" />
            <div className="absolute inset-0 px-6 sm:px-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F5D08A] text-[#2B1B18] flex items-center justify-center shrink-0 shadow-lg">
                  <Building2 size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F5D08A]">
                    Seamless Festive Ordering
                  </p>
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-white">
                    Pay Easily by Bank Transfer
                  </h3>
                  <p className="text-xs text-[#F4E9DC]/90">
                    Select your festive dishes, confirm your basket, and transfer directly to Xquisite Cuisine.
                  </p>
                </div>
              </div>
              <img
                src="/xquisite-christmas/christmas-wreath.jpg"
                alt="Christmas Wreath"
                className="hidden sm:block w-20 h-20 rounded-full object-cover border-2 border-[#F5D08A]/50 shadow-lg shrink-0"
              />
            </div>
          </div>

          <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bankAccounts.map((acc) => (
              <div
                key={`${acc.bankName}-${acc.accountNumber}`}
                className="p-4 rounded-2xl bg-[#FCF9F4] border border-[#E8DFD1] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-[#C86D2D]">
                    {acc.bankName}
                  </p>
                  <p className="text-lg font-mono font-black text-slate-900 tracking-tight">
                    {acc.accountNumber}
                  </p>
                  <p className="text-xs font-semibold text-slate-600">{acc.accountName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(acc.accountNumber, `strip-${acc.accountNumber}`)}
                  className="px-3 py-2 rounded-xl bg-white border border-[#E0D4C3] hover:border-[#7A1F2B] text-slate-700 hover:text-[#7A1F2B] text-xs font-bold inline-flex items-center gap-1.5 transition-all shrink-0"
                >
                  {copiedKey === `strip-${acc.accountNumber}` ? (
                    <>
                      <Check size={14} className="text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
          </div>
        </section>
      </main>

      {/* Floating Bottom Basket Bar (Mobile + Desktop when items in basket) */}
      {totalItemCount > 0 && !isBasketOpen && (
        <div className="fixed bottom-4 left-0 right-0 z-30 px-4">
          <div className="max-w-2xl mx-auto bg-[#2B1B18] text-white rounded-2xl p-3.5 sm:px-5 shadow-2xl border border-white/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#7A1F2B] flex items-center justify-center font-black text-sm text-[#F5D08A]">
                {totalItemCount}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-amber-200/80 font-bold">
                  Shopping Basket
                </p>
                <p className="text-base sm:text-lg font-black leading-tight">
                  {NAIRA_SYMBOL}
                  {subtotalNaira.toLocaleString()}
                  {hasQuoteItems && (
                    <span className="text-[11px] font-medium text-amber-200/80 ml-1.5">
                      + quote items
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setCheckoutStep('basket');
                setIsBasketOpen(true);
              }}
              className="px-4 sm:px-6 py-2.5 rounded-xl bg-[#F5D08A] hover:bg-[#f0c26b] text-[#2B1B18] font-black text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 transition-all active:scale-95"
            >
              View Basket <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Slide-Over Shopping Basket & Bank Transfer Checkout Drawer */}
      {isBasketOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex justify-end animate-in fade-in duration-200"
          onClick={() => setIsBasketOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-[#FCF9F4] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#7A1F2B]">
                  Xquisite Christmas Shop
                </p>
                <h2 className="text-lg font-black text-[#2B1B18]">
                  {checkoutStep === 'basket' && `Shopping Basket (${totalItemCount})`}
                  {checkoutStep === 'details' && 'Delivery & Contact Details'}
                  {checkoutStep === 'payment' && 'Bank Transfer Payment'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsBasketOpen(false)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Step 1: Basket Review */}
            {checkoutStep === 'basket' && (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                  {basket.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-3">
                      <div className="w-16 h-16 rounded-full bg-[#FAF3E8] text-[#7A1F2B] flex items-center justify-center">
                        <ShoppingBag size={28} />
                      </div>
                      <p className="font-bold text-slate-700">Your basket is empty</p>
                      <p className="text-xs text-slate-500 max-w-xs">
                        Browse the Christmas Menu and add dishes to build your festive order.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsBasketOpen(false)}
                        className="mt-2 px-5 py-2.5 rounded-xl bg-[#7A1F2B] text-white text-xs font-bold uppercase tracking-wider"
                      >
                        Browse Menu
                      </button>
                    </div>
                  ) : (
                    <>
                      {basket.map((entry) => (
                        <div
                          key={entry.key}
                          className="p-3.5 rounded-2xl bg-[#FCF9F4] border border-[#EAE0D2] flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#C86D2D]">
                              {entry.section}
                            </p>
                            <p className="text-sm font-bold text-slate-900 truncate">{entry.name}</p>
                            <p className="text-xs font-semibold text-slate-500 mt-0.5">
                              {entry.price !== null
                                ? `${NAIRA_SYMBOL}${entry.price.toLocaleString()} × ${
                                    entry.quantity
                                  } = ${NAIRA_SYMBOL}${(
                                    entry.price * entry.quantity
                                  ).toLocaleString()}`
                                : 'Price on Request (Quote)'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateBasketQty(entry.key, -1)}
                              className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:border-[#7A1F2B]"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-6 text-center text-xs font-black">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBasketQty(entry.key, 1)}
                              className="w-7 h-7 rounded-lg bg-[#7A1F2B] text-white flex items-center justify-center"
                            >
                              <Plus size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromBasket(entry.key)}
                              className="ml-1 p-1.5 text-slate-400 hover:text-rose-600"
                              aria-label="Remove item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}

                      {hasQuoteItems && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex gap-2 text-xs text-amber-900">
                          <Info size={16} className="shrink-0 mt-0.5 text-amber-700" />
                          <span>
                            Your basket includes <strong>Price on Request</strong> items. Our team
                            will confirm pricing for those items promptly via WhatsApp/phone.
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {basket.length > 0 && (
                  <div className="p-5 border-t border-slate-100 bg-white space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                        Basket Subtotal
                      </span>
                      <span className="text-2xl font-black text-[#2B1B18]">
                        {NAIRA_SYMBOL}
                        {subtotalNaira.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Delivery fee (if applicable) will be confirmed based on your Lagos delivery
                      zone.
                    </p>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('details')}
                      className="w-full py-3.5 rounded-2xl bg-[#7A1F2B] hover:bg-[#5E1620] text-white font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 transition-all"
                    >
                      Proceed to Checkout & Bank Transfer <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Customer & Delivery Details */}
            {checkoutStep === 'details' && (
              <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('basket')}
                    className="text-xs font-bold text-[#7A1F2B] hover:underline"
                  >
                    ← Back to Basket
                  </button>

                  {submitError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                      {submitError}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                      <User size={12} /> Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Mrs. Folake Adeyemi"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-[#7A1F2B] focus:bg-white outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                        <Phone size={12} /> WhatsApp / Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="e.g. 0803 123 4567"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-[#7A1F2B] focus:bg-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                        <Mail size={12} /> Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-[#7A1F2B] focus:bg-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                      Fulfillment Method
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('delivery')}
                        className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                          fulfillmentType === 'delivery'
                            ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <Truck size={15} /> Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('pickup')}
                        className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                          fulfillmentType === 'pickup'
                            ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <Store size={15} /> Self Collection
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                      <Calendar size={12} /> Preferred Delivery / Collection Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-[#7A1F2B] focus:bg-white outline-none"
                    />
                  </div>

                  {fulfillmentType === 'delivery' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                        <MapPin size={12} /> Delivery Address *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="House number, street, estate, area (e.g. Victoria Island, Lekki, Ikoyi)..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-[#7A1F2B] focus:bg-white outline-none resize-none"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                      Order Preferences / Notes
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Moi Moi with fish, boiled egg in noodles, preferred delivery time..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:border-[#7A1F2B] focus:bg-white outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="p-5 border-t border-slate-100 bg-white space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-slate-500">Order Total</span>
                    <span className="text-xl font-black text-[#2B1B18]">
                      {NAIRA_SYMBOL}
                      {subtotalNaira.toLocaleString()}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-[#7A1F2B] hover:bg-[#5E1620] text-white font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Generating Order...
                      </>
                    ) : (
                      <>
                        Confirm Order & View Bank Details <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Bank Transfer Payment Screen */}
            {checkoutStep === 'payment' && submittedOrder && (
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 size={26} />
                  </div>
                  <h3 className="text-lg font-black text-emerald-950">Order Confirmed!</h3>
                  <p className="text-xs text-emerald-800">
                    Please transfer the total below to any of Xquisite Cuisine&apos;s bank accounts
                    and include your reference in the transfer narration.
                  </p>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-emerald-200 mt-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Ref:</span>
                    <span className="font-mono font-black text-sm text-emerald-900">
                      {submittedOrder.orderReference}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(submittedOrder.orderReference, 'order-ref')}
                      className="text-emerald-700 hover:text-emerald-900"
                    >
                      {copiedKey === 'order-ref' ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Amount to Transfer */}
                <div className="p-4 rounded-2xl bg-[#2B1B18] text-white flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-amber-200/80">
                      Amount to Transfer
                    </p>
                    <p className="text-2xl font-black">
                      {NAIRA_SYMBOL}
                      {submittedOrder.subtotalNaira.toLocaleString()}
                    </p>
                    {submittedOrder.hasQuoteItems && (
                      <p className="text-[11px] text-amber-200/90 mt-0.5">
                        + Price-on-Request items to be confirmed
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(String(submittedOrder.subtotalNaira), 'amount')}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    {copiedKey === 'amount' ? <Check size={14} /> : <Copy size={14} />} Copy Amt
                  </button>
                </div>

                {/* Xquisite Bank Accounts */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">
                    Transfer Payment To (Xquisite Cuisine)
                  </p>
                  {bankAccounts.map((acc) => (
                    <div
                      key={`pay-${acc.bankName}-${acc.accountNumber}`}
                      className="p-4 rounded-2xl bg-[#FCF9F4] border-2 border-[#E5D9C7] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-widest text-[#7A1F2B]">
                          {acc.bankName}
                        </p>
                        <p className="text-xl font-mono font-black text-slate-900 tracking-wide">
                          {acc.accountNumber}
                        </p>
                        <p className="text-xs font-bold text-slate-600">{acc.accountName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(acc.accountNumber, `pay-${acc.accountNumber}`)}
                        className="px-3.5 py-2.5 rounded-xl bg-[#7A1F2B] hover:bg-[#5E1620] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-all shrink-0"
                      >
                        {copiedKey === `pay-${acc.accountNumber}` ? (
                          <>
                            <Check size={14} /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy size={14} /> Copy No.
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Order Summary Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <p className="font-black uppercase tracking-widest text-[10px] text-slate-500">
                    Order Summary
                  </p>
                  {submittedOrder.items.map((item) => (
                    <div key={item.key} className="flex justify-between gap-2 text-slate-700">
                      <span>
                        <strong>{item.quantity}×</strong> {item.name}
                      </span>
                      <span className="font-bold shrink-0">
                        {item.price !== null
                          ? `${NAIRA_SYMBOL}${(item.price * item.quantity).toLocaleString()}`
                          : 'Quote'}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-200 text-slate-500 space-y-0.5">
                    <p>
                      <strong>Customer:</strong> {submittedOrder.customerName} (
                      {submittedOrder.customerPhone})
                    </p>
                    <p>
                      <strong>Date:</strong>{' '}
                      {new Date(submittedOrder.eventDate).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                    <p>
                      <strong>Fulfillment:</strong> {submittedOrder.deliveryAddress}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openWhatsAppOrder(submittedOrder)}
                    className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1EB958] text-white font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 transition-all"
                  >
                    <MessageCircle size={17} /> Send Order & Transfer Proof via WhatsApp
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(buildOrderSummaryText(submittedOrder), 'summary')}
                      className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center justify-center gap-1.5"
                    >
                      {copiedKey === 'summary' ? (
                        <>
                          <Check size={14} className="text-emerald-600" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={14} /> Copy Summary
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center justify-center gap-1.5"
                    >
                      <Printer size={14} /> Print Receipt
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={startNewOrder}
                    className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-slate-700 uppercase tracking-widest"
                  >
                    Start Another Order
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
