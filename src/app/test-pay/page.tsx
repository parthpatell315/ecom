'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Loader2,
  QrCode,
} from 'lucide-react';

interface UpiPayload {
  upiId: string;
  payeeName: string;
  amountRupees: string;
  orderNumber: string;
  upiUrl: string;
  qrCodeDataUrl: string;
  deepLinks: {
    gpay: string;
    phonepe: string;
    paytm: string;
    generic: string;
    cred?: string;
    ios?: {
      gpay: string;
      phonepe: string;
      paytm: string;
      cred: string;
      generic: string;
    };
  };
}

export default function TestPayPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [upiPayload, setUpiPayload] = useState<UpiPayload | null>(null);
  const [copied, setCopied] = useState(false);
  const [utr, setUtr] = useState('');
  const [paidConfirmed, setPaidConfirmed] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent));
    }
  }, []);

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/test-pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong');
      } else {
        setUpiPayload(data.upiPayload);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUpi = () => {
    if (!upiPayload) return;
    navigator.clipboard.writeText(upiPayload.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setUpiPayload(null);
    setPaidConfirmed(false);
    setUtr('');
    setError('');
  };

  const getAppLink = (app: 'gpay' | 'phonepe' | 'paytm' | 'cred' | 'generic') => {
    if (!upiPayload) return '#';
    if (isIOS && upiPayload.deepLinks.ios) {
      return upiPayload.deepLinks.ios[app] || upiPayload.deepLinks.ios.generic;
    }
    return upiPayload.deepLinks[app] || upiPayload.deepLinks.generic;
  };

  return (
    <div className="min-h-screen w-full bg-[#09090B] text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md rounded-3xl bg-[#111114] border border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
              Payment Collection Test
            </span>
            <h1 className="text-lg font-bold text-white mt-0.5">
              YouthCamping MKA-1
            </h1>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-white/50 block">Test Amount</span>
            <span className="text-xl font-extrabold text-white">₹1.00</span>
          </div>
        </div>

        <div className="p-6">
          {!upiPayload ? (
            /* Step 1: Booking Form */
            <form onSubmit={handleBookSubmit} className="space-y-4">
              <p className="text-xs text-white/60 leading-relaxed">
                Fill in your details below and click <strong>Book Now (₹1)</strong> to generate the live UPI QR code and payment app buttons.
              </p>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-black font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Payment...
                  </>
                ) : (
                  <>
                    Book Now — Pay ₹1
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : paidConfirmed ? (
            /* Step 3: Test Confirmed */
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">₹1 Test Payment Recorded</h2>
                <p className="text-xs text-white/60 mt-1">
                  Ref: <span className="text-white font-mono">{upiPayload.orderNumber}</span>
                  {utr && (
                    <>
                      {' '}• UTR: <span className="text-white font-mono">{utr}</span>
                    </>
                  )}
                </p>
              </div>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Run Another ₹1 Test
              </button>
            </div>
          ) : (
            /* Step 2: QR Code & UPI Payment Buttons */
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-white/60 bg-white/[0.03] px-3.5 py-2.5 rounded-xl border border-white/10">
                <span>Booking Ref: <strong className="text-white font-mono">{upiPayload.orderNumber}</strong></span>
                <button
                  onClick={handleReset}
                  className="text-white/50 hover:text-white underline text-[11px]"
                >
                  Edit Details
                </button>
              </div>

              {/* QR Code Box */}
              <div className="flex flex-col items-center bg-white rounded-2xl p-5 text-black">
                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700 mb-3">
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <span>Scan with any UPI App to Pay ₹{upiPayload.amountRupees}</span>
                </div>
                <img
                  src={upiPayload.qrCodeDataUrl}
                  alt="UPI QR Code for ₹1"
                  className="w-48 h-48 object-contain"
                />
                <div className="mt-3 flex items-center gap-2 bg-neutral-100 px-3 py-1.5 rounded-lg border border-neutral-200">
                  <span className="text-xs font-mono font-semibold text-neutral-800">
                    {upiPayload.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="text-neutral-600 hover:text-black"
                    title="Copy UPI ID"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Direct UPI App Buttons */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white/70 mb-2.5">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Or Pay Directly via UPI App</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={getAppLink('gpay')}
                    className="py-3 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-center text-xs font-bold text-white transition-colors"
                  >
                    Google Pay
                  </a>
                  <a
                    href={getAppLink('phonepe')}
                    className="py-3 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-center text-xs font-bold text-white transition-colors"
                  >
                    PhonePe
                  </a>
                  <a
                    href={getAppLink('paytm')}
                    className="py-3 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-center text-xs font-bold text-white transition-colors"
                  >
                    Paytm
                  </a>
                  <a
                    href={getAppLink('generic')}
                    className="py-3 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-center text-xs font-bold text-emerald-300 transition-colors"
                  >
                    Other UPI Apps
                  </a>
                </div>
              </div>

              {/* Confirm Payment */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <input
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="Optional: Enter 12-digit UTR / Ref No."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setPaidConfirmed(true)}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  I Have Completed ₹1 Payment
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
