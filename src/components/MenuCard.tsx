import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { CheckCircle2, Info, X, Minus, Plus } from 'lucide-react';
import { NAIRA_SYMBOL } from '../utils/finance';
import { resolveXquisiteFoodImage } from '../data/christmasMenu';

interface MenuCardProps {
    item: InventoryItem;
    qty: number;
    guestCount: number;
    updateQty: (id: string, qty: number) => void;
}

export const MenuCard = ({ item, qty, guestCount, updateQty }: MenuCardProps) => {
    const [showInfo, setShowInfo] = useState(false);
    const isSelected = qty > 0;

    const handleCardClick = (e: React.MouseEvent) => {
        // If viewing info, don't toggle selection
        if (showInfo) return;

        // Default behavior: Toggle selection (0 or max)
        isSelected ? updateQty(item.id, 0) : updateQty(item.id, guestCount);
    };

    return (
        <div
            onClick={handleCardClick}
            className={`
                w-[82vw] md:w-full snap-center shrink-0
                group rounded-xl border-2 transition-all overflow-hidden flex flex-col h-full cursor-pointer relative
                ${isSelected ? 'bg-emerald-50/20 border-emerald-500 shadow-xl ring-4 ring-emerald-500/20 scale-[1.01]' : 'bg-white border-slate-200 shadow-sm hover:border-slate-300'}
            `}
        >
            {/* Image Area */}
            <div className="h-28 md:h-24 w-full relative overflow-hidden bg-slate-50 shrink-0">
                <img
                    src={item.image || resolveXquisiteFoodImage(item.name, item.category)}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    alt={item.name}
                />

                {/* Selection Indicator */}
                {isSelected && (
                    <div className="absolute top-1.5 right-1.5 px-2 py-0.5 bg-emerald-500 rounded-full flex items-center gap-1 text-white shadow-lg animate-in zoom-in z-20 font-black text-[9px] uppercase tracking-wider">
                        <CheckCircle2 size={11} /> SELECTED ({qty})
                    </div>
                )}

                {/* Info Button - Toggles Overlay */}
                <button
                    onClick={(e) => { e.stopPropagation(); setShowInfo(true); }}
                    className="absolute top-1.5 left-1.5 w-6 h-6 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-indigo-600 hover:bg-white hover:scale-110 transition-all shadow-sm z-20"
                >
                    <Info size={12} />
                </button>

                {/* INFO OVERLAY */}
                {showInfo && (
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 bg-white/95 backdrop-blur z-[40] p-2 flex flex-col animate-in fade-in slide-in-from-bottom-5"
                    >
                        <div className="flex justify-between items-start mb-1">
                            <h4 className="text-[10px] font-black uppercase tracking-tight text-slate-900 leading-tight break-words pr-2">{item.name}</h4>
                            <button onClick={() => setShowInfo(false)} className="p-0.5 bg-rose-50 rounded-full text-rose-500 hover:bg-rose-100 shrink-0"><X size={10} /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            <p className="text-[9px] text-slate-600 font-medium leading-tight whitespace-pre-wrap">
                                {item.description || 'No detailed description available.'}
                            </p>
                        </div>
                        <div className="pt-1 mt-0.5 border-t border-slate-300 text-[7px] text-slate-400 font-bold uppercase tracking-widest text-center">
                            Close
                        </div>
                    </div>
                )}
            </div>

            {/* Content Body */}
            <div className="p-2 md:p-3 flex-1 flex flex-col min-h-0">
                <h4 className="text-[10px] md:text-xs font-black uppercase tracking-tight text-slate-900 mb-0.5 leading-tight">{item.name}</h4>

                {/* Description helper - Clicking this also opens info */}
                <p
                    onClick={(e) => { e.stopPropagation(); setShowInfo(true); }}
                    className="text-[8px] md:text-[9px] text-slate-500 font-bold uppercase mb-1.5 leading-tight hover:text-indigo-600 transition-colors whitespace-pre-wrap break-words line-clamp-2"
                >
                    {item.description}
                </p>

                <div onClick={(e) => e.stopPropagation()} className="mt-auto space-y-1 p-1.5 md:p-2 bg-slate-50 rounded-lg md:rounded-xl border border-slate-300">
                    <div className="flex justify-between items-center mb-0.5">
                        <p className="text-[10px] md:text-xs font-black text-slate-950">{NAIRA_SYMBOL}{(item.priceCents / 100).toLocaleString()}</p>
                        <input
                            type="number"
                            className="w-10 md:w-12 bg-white border border-slate-300 rounded-md py-0.5 text-center text-[9px] font-black text-slate-950 outline-none focus:border-indigo-500 shadow-sm"
                            value={qty}
                            max={999}
                            onChange={(e) => updateQty(item.id, parseInt(e.target.value) || 0)}
                        />
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="p-1 bg-white border border-slate-300 rounded shadow-sm active:scale-95 transition-transform cursor-pointer" onClick={() => updateQty(item.id, Math.max(0, qty - 5))}>
                            <Minus size={10} className="text-slate-400" />
                        </div>

                        <input
                            type="range"
                            min="0"
                            max={Math.max(guestCount * 2, 200)}
                            step="5"
                            className="flex-1 accent-indigo-600 h-0.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                            value={qty}
                            onChange={(e) => updateQty(item.id, parseInt(e.target.value))}
                        />
                        <div className="p-1 bg-white border border-slate-300 rounded shadow-sm active:scale-95 transition-transform cursor-pointer" onClick={() => updateQty(item.id, qty + 5)}>
                            <Plus size={10} className="text-slate-400" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
