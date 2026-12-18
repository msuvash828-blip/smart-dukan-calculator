import React, { useEffect, useState } from 'react';
import { Plus, RotateCcw, Trash2, X } from 'lucide-react';
import {
  QUICK_MONEY_PRESETS,
  QUICK_WEIGHTS,
  calculateGramsFromMoney,
  calculatePriceFromGrams,
  formatGrams,
  formatKgBreakdown,
  formatRupees,
  parsePositiveNumber,
} from './utils/calculations';

interface BillItem {
  id: string;
  label: string;
  grams: number;
  kgPrice: number;
  price: number;
}

const QUICK_KG_RATES = [60, 80, 100, 120, 150, 200, 250, 300, 500];
const CUSTOM_GRAM_NUDGES = [50, 100, 250, 500];
const BILL_STORAGE_KEY = 'smart_dukaan_bill_v1';

export default function App() {
  const [kgPriceInput, setKgPriceInput] = useState<string>('120');
  const [selectedQuickGrams, setSelectedQuickGrams] = useState<number | null>(250);
  const [customGramsInput, setCustomGramsInput] = useState<string>('');
  const [moneyInput, setMoneyInput] = useState<string>('');
  const [billItems, setBillItems] = useState<BillItem[]>(() => {
    try {
      const saved = localStorage.getItem(BILL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(BILL_STORAGE_KEY, JSON.stringify(billItems));
    } catch {
      // Ignore storage write errors
    }
  }, [billItems]);

  const kgPrice = parsePositiveNumber(kgPriceInput);
  const hasValidKgPrice = kgPrice > 0;

  // Quick weight calculation
  const selectedQuickOption =
    QUICK_WEIGHTS.find((item) => item.grams === selectedQuickGrams) ?? null;
  const quickWeightPrice =
    selectedQuickGrams !== null
      ? calculatePriceFromGrams(selectedQuickGrams, kgPrice)
      : 0;

  // Custom weight calculation
  const customGrams = parsePositiveNumber(customGramsInput);
  const customWeightPrice = calculatePriceFromGrams(customGrams, kgPrice);
  const customKgBreakdown = formatKgBreakdown(customGrams);

  // Money to weight calculation
  const customerMoney = parsePositiveNumber(moneyInput);
  const moneyToGrams = calculateGramsFromMoney(customerMoney, kgPrice);
  const moneyKgBreakdown = formatKgBreakdown(moneyToGrams);

  // Counter bill totals
  const billTotalRupees = billItems.reduce((sum, item) => sum + item.price, 0);
  const billTotalGrams = billItems.reduce((sum, item) => sum + item.grams, 0);

  const handleSanitizedDecimalInput = (
    rawValue: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    if (rawValue === '') {
      setter('');
      return;
    }
    // Allow digits and at most one decimal point
    const cleaned = rawValue.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    setter(cleaned);
  };

  const handleNudgeCustomGrams = (delta: number) => {
    const next = customGrams + delta;
    setCustomGramsInput(String(next));
  };

  const handleAddToBill = (label: string, grams: number, price: number) => {
    if (!hasValidKgPrice || grams <= 0 || price <= 0) return;
    const newItem: BillItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      grams,
      kgPrice,
      price,
    };
    setBillItems((prev) => [newItem, ...prev]);
  };

  const handleRemoveBillItem = (id: string) => {
    setBillItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCurrentCalculations = () => {
    setSelectedQuickGrams(null);
    setCustomGramsInput('');
    setMoneyInput('');
  };

  const handleResetAll = () => {
    setKgPriceInput('');
    setSelectedQuickGrams(null);
    setCustomGramsInput('');
    setMoneyInput('');
    setBillItems([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F6] text-slate-900">
      {/* Compact 3-zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 rounded"
          >
            Smart Dukaan Calculator
          </a>

          <nav
            aria-label="Calculator sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#kg-price"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              1 KG Price
            </a>
            <a
              href="#quick-weights"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Quick Weights
            </a>
            <a
              href="#custom-weight"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Custom Weight
            </a>
            <a
              href="#money-to-weight"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Money to Weight
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetAll}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: 1 KG Rate Setting + Quick Weight Calculator */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* 1. KG PRICE SETTING */}
            <section
              id="kg-price"
              aria-labelledby="kg-price-heading"
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h1
                    id="kg-price-heading"
                    className="font-display text-xl sm:text-2xl font-bold text-slate-900 text-balance"
                  >
                    1 KG Price Setting
                  </h1>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Enter the price of 1 KG to calculate all weights instantly
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setKgPriceInput('')}
                  disabled={!kgPriceInput}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              <label htmlFor="kg-price-input" className="sr-only">
                Price of 1 KG in Rupees
              </label>
              <div className="relative flex items-center bg-slate-50 border-2 border-slate-200 focus-within:border-emerald-700 focus-within:bg-white rounded-xl transition-colors">
                <span className="pl-4 pr-2 font-display text-2xl sm:text-3xl font-bold text-slate-500 select-none">
                  Rs.
                </span>
                <input
                  id="kg-price-input"
                  type="text"
                  inputMode="decimal"
                  value={kgPriceInput}
                  onChange={(e) => handleSanitizedDecimalInput(e.target.value, setKgPriceInput)}
                  placeholder="120"
                  className="w-full min-h-[64px] pr-24 py-3 bg-transparent font-display text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 placeholder:text-slate-300 focus:outline-none"
                />
                <span className="absolute right-4 text-sm font-semibold text-slate-500 pointer-events-none">
                  / 1 KG
                </span>
              </div>

              {/* Common 1 KG Price Shortcuts */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-2">
                  <span>Quick 1 KG Rates</span>
                  {hasValidKgPrice && (
                    <span className="tabular-nums">
                      100g = Rs. {formatRupees(calculatePriceFromGrams(100, kgPrice))}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_KG_RATES.map((rate) => {
                    const isActive = kgPrice === rate;
                    return (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setKgPriceInput(String(rate))}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold tabular-nums transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                          isActive
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        Rs. {rate}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 2. QUICK WEIGHT CALCULATOR */}
            <section
              id="quick-weights"
              aria-labelledby="quick-weights-heading"
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2
                    id="quick-weights-heading"
                    className="font-display text-xl sm:text-2xl font-bold text-slate-900"
                  >
                    Quick Weight Calculator
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Tap any weight to check its price immediately
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {selectedQuickGrams !== null && (
                    <button
                      type="button"
                      onClick={() => setSelectedQuickGrams(null)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Active Quick Weight Readout */}
              <div
                aria-live="polite"
                className="rounded-xl bg-slate-50 p-4 sm:p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                    <span>
                      {selectedQuickOption
                        ? `Selected Weight · ${selectedQuickOption.label}`
                        : 'Selected Weight'}
                    </span>
                    {hasValidKgPrice && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">1 KG = Rs. {formatRupees(kgPrice)}</span>
                      </>
                    )}
                  </div>
                  {!hasValidKgPrice ? (
                    <div className="font-display text-xl sm:text-2xl font-semibold text-slate-400 mt-1">
                      Enter 1 KG price above
                    </div>
                  ) : selectedQuickOption ? (
                    <div className="font-display text-3xl sm:text-4xl font-bold tabular-nums text-emerald-700 mt-1">
                      Rs. {formatRupees(quickWeightPrice)}
                    </div>
                  ) : (
                    <div className="font-display text-xl sm:text-2xl font-semibold text-slate-500 mt-1">
                      Tap a weight button below
                    </div>
                  )}
                </div>

                {hasValidKgPrice && selectedQuickOption && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAddToBill(
                        selectedQuickOption.label,
                        selectedQuickOption.grams,
                        quickWeightPrice
                      )
                    }
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add to Bill</span>
                  </button>
                )}
              </div>

              {/* 8 Large Ready-Made Weight Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {QUICK_WEIGHTS.map((option) => {
                  const isSelected = selectedQuickGrams === option.grams;
                  const price = calculatePriceFromGrams(option.grams, kgPrice);
                  return (
                    <button
                      key={option.grams}
                      type="button"
                      onClick={() => setSelectedQuickGrams(option.grams)}
                      aria-pressed={isSelected}
                      className={`min-h-[84px] p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                        isSelected
                          ? 'bg-emerald-700 border-emerald-700 text-white shadow-sm'
                          : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-slate-900'
                      }`}
                    >
                      <span
                        className={`text-sm sm:text-base font-semibold whitespace-nowrap ${
                          isSelected ? 'text-emerald-50' : 'text-slate-700'
                        }`}
                      >
                        {option.label}
                      </span>
                      <span
                        className={`font-display text-lg sm:text-xl font-bold tabular-nums mt-1 ${
                          isSelected
                            ? 'text-white'
                            : hasValidKgPrice
                              ? 'text-emerald-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {hasValidKgPrice ? `Rs. ${formatRupees(price)}` : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Custom Weight + Money to Weight + Counter Bill */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* 3. CUSTOM WEIGHT */}
            <section
              id="custom-weight"
              aria-labelledby="custom-weight-heading"
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2
                    id="custom-weight-heading"
                    className="font-display text-xl font-bold text-slate-900"
                  >
                    Custom Weight
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Enter any weight in grams
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomGramsInput('')}
                  disabled={!customGramsInput}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              <label htmlFor="custom-grams-input" className="sr-only">
                Custom weight in grams
              </label>
              <div className="relative flex items-center bg-slate-50 border-2 border-slate-200 focus-within:border-emerald-700 focus-within:bg-white rounded-xl transition-colors">
                <input
                  id="custom-grams-input"
                  type="text"
                  inputMode="decimal"
                  value={customGramsInput}
                  onChange={(e) =>
                    handleSanitizedDecimalInput(e.target.value, setCustomGramsInput)
                  }
                  placeholder="1230"
                  className="w-full min-h-[60px] pl-4 pr-20 py-3 bg-transparent font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 placeholder:text-slate-300 focus:outline-none"
                />
                <span className="absolute right-4 text-sm font-semibold text-slate-500 pointer-events-none">
                  grams
                </span>
              </div>

              {/* Quick Gram Nudges */}
              <div className="grid grid-cols-4 gap-2 mt-3">
                {CUSTOM_GRAM_NUDGES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleNudgeCustomGrams(g)}
                    className="min-h-[44px] px-2 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-xs sm:text-sm font-semibold tabular-nums text-slate-800 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    +{g}g
                  </button>
                ))}
              </div>

              {/* Instant Result */}
              <div
                aria-live="polite"
                className="mt-5 pt-4 border-t border-slate-100 flex items-end justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Calculated Price
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-bold tabular-nums text-emerald-700 mt-1">
                    {hasValidKgPrice && customGrams > 0
                      ? `Rs. ${formatRupees(customWeightPrice)}`
                      : 'Rs. 0'}
                  </div>
                  {customGrams > 0 && (
                    <div className="text-xs text-slate-500 mt-1 tabular-nums flex flex-wrap items-center gap-1.5">
                      <span>{formatGrams(customGrams)} grams</span>
                      {customKgBreakdown && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{customKgBreakdown}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {hasValidKgPrice && customGrams > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAddToBill(
                        `${formatGrams(customGrams)} g`,
                        customGrams,
                        customWeightPrice
                      )
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </section>

            {/* 4. MONEY TO WEIGHT */}
            <section
              id="money-to-weight"
              aria-labelledby="money-to-weight-heading"
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2
                    id="money-to-weight-heading"
                    className="font-display text-xl font-bold text-slate-900"
                  >
                    Money to Weight
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Enter customer money to see grams to give
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoneyInput('')}
                  disabled={!moneyInput}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>

              <label htmlFor="customer-money-input" className="sr-only">
                Customer money in Rupees
              </label>
              <div className="relative flex items-center bg-slate-50 border-2 border-slate-200 focus-within:border-emerald-700 focus-within:bg-white rounded-xl transition-colors">
                <span className="pl-4 pr-2 font-display text-2xl font-bold text-slate-500 select-none">
                  Rs.
                </span>
                <input
                  id="customer-money-input"
                  type="text"
                  inputMode="decimal"
                  value={moneyInput}
                  onChange={(e) =>
                    handleSanitizedDecimalInput(e.target.value, setMoneyInput)
                  }
                  placeholder="50"
                  className="w-full min-h-[60px] pr-4 py-3 bg-transparent font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 placeholder:text-slate-300 focus:outline-none"
                />
              </div>

              {/* Quick Money Presets */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
                {QUICK_MONEY_PRESETS.map((amount) => {
                  const isActive = customerMoney === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setMoneyInput(String(amount))}
                      className={`min-h-[44px] px-2 py-2 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                        isActive
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      }`}
                    >
                      Rs. {amount}
                    </button>
                  );
                })}
              </div>

              {/* Instant Weight Result */}
              <div
                aria-live="polite"
                className="mt-5 pt-4 border-t border-slate-100 flex items-end justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Weight to Give
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 mt-1">
                    {hasValidKgPrice && customerMoney > 0
                      ? `${formatGrams(moneyToGrams)} grams`
                      : '0 grams'}
                  </div>
                  {hasValidKgPrice && customerMoney > 0 && (
                    <div className="text-xs text-slate-500 mt-1 tabular-nums flex flex-wrap items-center gap-1.5">
                      <span>For Rs. {formatRupees(customerMoney)}</span>
                      {moneyKgBreakdown && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{moneyKgBreakdown}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {hasValidKgPrice && customerMoney > 0 && moneyToGrams > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAddToBill(
                        `Rs. ${formatRupees(customerMoney)} (${formatGrams(moneyToGrams)} g)`,
                        moneyToGrams,
                        customerMoney
                      )
                    }
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </section>

            {/* Counter Action Strip & Customer Bill Tally */}
            <section
              aria-labelledby="counter-bill-heading"
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="counter-bill-heading"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    Counter Bill
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {billItems.length === 0
                      ? 'Add items from above to total a customer order'
                      : `${billItems.length} ${billItems.length === 1 ? 'item' : 'items'} · ${formatGrams(billTotalGrams)} g total`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {billItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBillItems([])}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      Clear Bill
                    </button>
                  )}
                </div>
              </div>

              {billItems.length > 0 && (
                <>
                  <ul className="mt-4 divide-y divide-slate-100 max-h-56 overflow-y-auto">
                    {billItems.map((item) => (
                      <li
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 truncate">
                            {item.label}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            Rate Rs. {formatRupees(item.kgPrice)} / KG
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-display font-bold tabular-nums text-slate-900">
                            Rs. {formatRupees(item.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveBillItem(item.id)}
                            aria-label={`Remove ${item.label}`}
                            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 text-slate-400 hover:text-rose-600 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-600">
                      Bill Total
                    </span>
                    <span className="font-display text-2xl font-bold tabular-nums text-emerald-700">
                      Rs. {formatRupees(billTotalRupees)}
                    </span>
                  </div>
                </>
              )}

              {/* Clear & Reset Quick Action Footer inside Counter Card */}
              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleClearCurrentCalculations}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.98] text-sm font-semibold text-slate-800 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  Clear Weights
                </button>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-sm font-semibold text-white transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  Reset All
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
