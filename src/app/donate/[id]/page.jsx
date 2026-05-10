'use client';
import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Shield, MapPin, Users, CheckCircle, Star, Zap, ChevronDown, ChevronUp, Heart, ExternalLink } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getProgramById, DONATION_AMOUNTS, PAYMENT_METHODS, formatCurrency } from '@/data/programs';
import { initiateRazorpayPayment } from '@/lib/razorpay';
import { getProgressPercent, formatDate, generateReceiptId, calculateTaxBenefit } from '@/lib/utils';
import BottomNav from '@/components/BottomNav';
import toast from 'react-hot-toast';

const PAYMENT_STEPS = [
  { id: 'create', label: 'Creating order' },
  { id: 'gateway', label: 'Opening payment gateway' },
  { id: 'processing', label: 'Processing payment' },
  { id: 'done', label: 'Confirming donation' },
];

export default function DonatePage() {
  const params = useParams();
  const router = useRouter();
  const { user, addDonation, setPendingDonation } = useAppStore();
  const program = getProgramById(params.id);

  const [amount, setAmount] = useState(500);
  const [customAmt, setCustomAmt] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [loading, setLoading] = useState(false);
  const [paymentStage, setPaymentStage] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [showUpdates, setShowUpdates] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [recurring, setRecurring] = useState(false);

  if (!program) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="text-5xl mb-4">😢</div>
        <p className="font-sora text-lg font-bold text-gray-700">Program not found</p>
        <button onClick={() => router.back()} className="mt-4 text-green-mid font-semibold">← Go back</button>
      </div>
    );
  }

  const finalAmount = customAmt ? parseInt(customAmt) || 0 : amount;
  const taxBenefit = calculateTaxBenefit(finalAmount);
  const pct = getProgressPercent(program.raised, program.goal);
  const methodName = PAYMENT_METHODS.find(m => m.id === selectedMethod)?.label || '';

  const handleDonate = async () => {
    if (!user?.isLoggedIn) { toast.error('Please sign in to donate'); router.push('/auth'); return; }
    if (finalAmount < 100) { toast.error('Minimum donation is ₹100'); return; }

    setLoading(true);
    setPaymentError('');
    setPaymentStage('create');
    toast('Opening payment gateway…', { icon: '🔐' });

    try {
      // Step 1: Create Razorpay order
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalAmount,
          programId: program.id,
          programTitle: program.title,
          ngoName: program.ngo,
          donorName: anonymous ? 'Anonymous' : user.name,
          donorEmail: user.email,
        }),
      });
      const order = await res.json();

      if (!order.success) { toast.error(order.error || 'Could not create order'); setLoading(false); return; }

      setPaymentStage('gateway');

      // Demo mode
      if (order.isDemo) {
        setPaymentStage('processing');
        await new Promise(r => setTimeout(r, 1500));
        const receipt = generateReceiptId();
        addDonation({ amount: finalAmount, programId: program.id, programTitle: program.title, ngo: program.ngo, receipt, method: methodName, isDemo: true });
        setPaymentStage('done');
        toast.success(`Demo: ₹${finalAmount} donated successfully!`);
        router.push(`/success?amount=${finalAmount}&program=${encodeURIComponent(program.title)}&receipt=${receipt}`);
        setTimeout(() => setPaymentStage(null), 600);
        setLoading(false);
        return;
      }

      // Step 2: Open Razorpay checkout
      setPaymentStage('processing');
      await initiateRazorpayPayment({
        amount: order.amount,
        orderId: order.orderId,
        programTitle: program.title,
        ngoName: program.ngo,
        userName: anonymous ? 'Anonymous' : user.name,
        userEmail: user.email,
        userPhone: user.phone || '',
        method: selectedMethod,
        onSuccess: (response) => {
          const receipt = generateReceiptId();
          addDonation({
            amount: finalAmount,
            programId: program.id,
            programTitle: program.title,
            ngo: program.ngo,
            receipt,
            method: methodName,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
          });
          setLoading(false);
          setPaymentStage('done');
          router.push(`/success?amount=${finalAmount}&program=${encodeURIComponent(program.title)}&receipt=${receipt}`);
          setTimeout(() => setPaymentStage(null), 600);
        },
        onFailure: (msg) => {
          setLoading(false);
          setPaymentError(msg || 'Payment failed');
          setPaymentStage('failed');
          if (msg !== 'Payment cancelled') toast.error(msg || 'Payment failed');
        },
      });
    } catch (err) {
      setLoading(false);
      setPaymentError('Something went wrong. Please try again.');
      setPaymentStage('failed');
      toast.error('Something went wrong. Please try again.');
    }
  };

  const stageIndex = PAYMENT_STEPS.findIndex(s => s.id === paymentStage);

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {paymentStage && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center px-6">
          <div className="w-full max-w-[360px] bg-white rounded-xl3 p-5 shadow-card-lg">
            <h3 className="font-sora text-[16px] font-bold text-gray-900 mb-2">Processing your donation</h3>
            <p className="text-[12px] text-gray-500 mb-4">Please keep this window open while we complete the payment.</p>

            <div className="flex flex-col gap-2.5">
              {PAYMENT_STEPS.map((step, idx) => {
                const isDone = paymentStage === 'done' || (stageIndex >= 0 && idx < stageIndex);
                const isActive = idx === stageIndex;
                return (
                  <div key={step.id} className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${isDone ? 'bg-green-mid text-white' : isActive ? 'bg-amber text-white' : 'bg-gray-200 text-gray-500'}`}>
                      {isDone ? '✓' : idx + 1}
                    </div>
                    <span className={`text-[13px] ${isActive ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>{step.label}</span>
                  </div>
                );
              })}
            </div>

            {paymentStage === 'failed' && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3">
                <p className="text-[12px] text-red-600 font-semibold">{paymentError || 'Payment failed. Please try again.'}</p>
                <button onClick={() => setPaymentStage(null)} className="mt-3 btn-secondary">Close</button>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Header */}
      <div className="relative bg-gradient-to-br from-[#92400e] to-amber overflow-hidden">
        <div className="pt-14 px-5 pb-6 relative z-10">
          <button onClick={() => router.back()} className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-4">
            <ArrowLeft size={18} className="text-white" />
          </button>
          <h1 className="font-sora text-[22px] font-extrabold text-white mb-1">Make a Donation</h1>
          <p className="text-white/70 text-[13px]">{program.ngo}</p>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative mx-5 -mt-5 z-10">
        <div className="relative h-[190px] rounded-xl3 overflow-hidden shadow-card-lg">
          <Image src={program.image} alt={program.title} fill className="object-cover" sizes="400px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="font-sora text-[16px] font-bold text-white leading-tight">{program.title}</h2>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 text-white/80 text-[12px]"><MapPin size={11} />{program.location}</div>
              <div className="flex items-center gap-1 text-white/80 text-[12px]"><Users size={11} />{program.donors.toLocaleString('en-IN')} donors</div>
            </div>
          </div>
        </div>
        {/* NGO verified badge */}
        {program.ngoVerified && (
          <div className="absolute top-3 right-3 bg-white text-green text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
            <CheckCircle size={11} className="fill-green text-white" /> Verified NGO
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <div className="flex justify-between items-end mb-2">
          <div>
            <span className="font-sora text-[20px] font-extrabold text-green">{formatCurrency(program.raised)}</span>
            <span className="text-[13px] text-gray-400 ml-1">raised of {formatCurrency(program.goal)}</span>
          </div>
          <span className="font-sora text-[20px] font-bold text-gray-700">{pct}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
          <div className="h-full bg-gradient-to-r from-green-mid to-green-light rounded-full progress-fill" style={{ width: `${pct}%` }} />
        </div>
        {program.urgent && (
          <div className="flex items-center gap-2 bg-red-50 rounded-xl px-3 py-2">
            <Zap size={14} className="text-red-500 fill-red-500" />
            <p className="text-[12px] font-semibold text-red-600">Urgent: Needs immediate support to reach goal</p>
          </div>
        )}
      </div>

      {/* About */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <h3 className="font-sora text-[15px] font-bold text-gray-900 mb-2">About this Program</h3>
        <p className="text-[13px] text-gray-600 leading-relaxed">{program.fullDescription}</p>
        {program.updates?.length > 0 && (
          <button onClick={() => setShowUpdates(v => !v)} className="flex items-center gap-1 text-[13px] text-green-mid font-semibold mt-3">
            {showUpdates ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {program.updates.length} Update{program.updates.length > 1 ? 's' : ''}
          </button>
        )}
        {showUpdates && (
          <div className="mt-3 flex flex-col gap-2.5">
            {program.updates.map((u, i) => (
              <div key={i} className="bg-green-pale/40 rounded-xl p-3">
                <p className="text-[11px] font-bold text-green mb-1">{formatDate(u.date)}</p>
                <p className="text-[13px] text-gray-700">{u.text}</p>
              </div>
            ))}
          </div>
        )}
        {program.website && (
          <a href={program.website} target="_blank" rel="noopener noreferrer"
            className="mt-3 flex items-center gap-2 text-[13px] text-green-mid font-semibold bg-green-pale/50 rounded-xl px-3 py-2.5 active:bg-green-pale transition-colors">
            <ExternalLink size={14} /> Visit {program.ngo} Website →
          </a>
        )}
      </div>

      {/* Amount Selector */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <h3 className="font-sora text-[15px] font-bold text-gray-900 mb-3">Choose Amount</h3>
        <div className="flex flex-wrap gap-2.5 mb-3">
          {DONATION_AMOUNTS.map(a => (
            <button key={a} onClick={() => { setAmount(a); setCustomAmt(''); }}
              className={`px-4 py-[11px] rounded-xl border-2 font-sora text-[15px] font-bold transition-all ${!customAmt && amount === a ? 'bg-green border-green text-white shadow-green' : 'bg-white border-gray-200 text-gray-700'}`}>
              ₹{a.toLocaleString('en-IN')}
            </button>
          ))}
        </div>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-[16px]">₹</span>
          <input
            type="number"
            value={customAmt}
            onChange={e => setCustomAmt(e.target.value)}
            placeholder="Enter custom amount (min ₹100)"
            className="w-full py-[13px] pl-8 pr-4 bg-gray-50 border-2 border-gray-200 rounded-xl font-sora text-[15px] font-bold text-gray-900 outline-none focus:border-green-mid transition-colors"
          />
        </div>
        {finalAmount >= 100 && (
          <div className="mt-3 flex items-center gap-2 bg-green-pale/60 rounded-xl px-3 py-2.5">
            <CheckCircle size={14} className="text-green-mid fill-green-mid flex-shrink-0" />
            <p className="text-[12px] text-green font-medium">
              ₹{finalAmount.toLocaleString('en-IN')} donation saves ₹{taxBenefit.toLocaleString('en-IN')} in taxes (80G benefit)
            </p>
          </div>
        )}
      </div>

      {/* Recurring */}
      <div className="mx-5 mt-3 bg-white rounded-xl2 p-4 shadow-card flex items-center justify-between">
        <div>
          <p className="text-[14px] font-bold text-gray-900">Make it monthly</p>
          <p className="text-[12px] text-gray-500 mt-0.5">Auto-debit every month. Cancel anytime.</p>
        </div>
        <button onClick={() => setRecurring(v => !v)}
          className={`w-11 h-6 rounded-full transition-colors relative ${recurring ? 'bg-green-mid' : 'bg-gray-200'}`}>
          <div className={`absolute top-[3px] w-[18px] h-[18px] bg-white rounded-full shadow transition-transform ${recurring ? 'right-[3px]' : 'left-[3px]'}`} />
        </button>
      </div>

      {/* Payment Method */}
      <div className="mx-5 mt-4 bg-white rounded-xl2 p-4 shadow-card">
        <h3 className="font-sora text-[15px] font-bold text-gray-900 mb-3">Payment Method</h3>
        <div className="flex flex-col gap-2.5">
          {PAYMENT_METHODS.map(m => (
            <button key={m.id} onClick={() => setSelectedMethod(m.id)}
              className={`flex items-center gap-3.5 p-3.5 rounded-xl border-2 transition-all ${selectedMethod === m.id ? 'border-green-mid bg-green-pale/40' : 'border-gray-200 bg-white'}`}>
              <div className={`w-11 h-8 ${m.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                {m.id === 'upi' && <span className="text-[11px] font-extrabold text-green-mid">UPI</span>}
                {m.id === 'rupay' && <span className="text-[10px] font-extrabold text-orange-600">RuPay</span>}
                {m.id === 'card' && <span className="text-[10px] font-extrabold text-blue-600">CARD</span>}
                {m.id === 'netbanking' && <span className="text-[10px] font-extrabold text-amber">NET</span>}
                {m.id === 'wallet' && <span className="text-[10px] font-extrabold text-purple-600">WALLET</span>}
              </div>
              <span className="flex-1 text-[14px] font-semibold text-gray-800 text-left">{m.label}</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${selectedMethod === m.id ? 'border-green-mid' : 'border-gray-300'}`}>
                {selectedMethod === m.id && <div className="w-2.5 h-2.5 bg-green-mid rounded-full" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Anonymous toggle */}
      <div className="mx-5 mt-3 bg-white rounded-xl2 p-4 shadow-card flex items-center justify-between">
        <div>
          <p className="text-[14px] font-bold text-gray-900">Donate anonymously</p>
          <p className="text-[12px] text-gray-500 mt-0.5">Your name won't appear publicly</p>
        </div>
        <button onClick={() => setAnonymous(v => !v)}
          className={`w-11 h-6 rounded-full transition-colors relative ${anonymous ? 'bg-green-mid' : 'bg-gray-200'}`}>
          <div className={`absolute top-[3px] w-[18px] h-[18px] bg-white rounded-full shadow transition-transform ${anonymous ? 'right-[3px]' : 'left-[3px]'}`} />
        </button>
      </div>

      {/* Summary & CTA */}
      <div className="mx-5 mt-4 mb-6">
        {/* Summary */}
        <div className="bg-gray-50 rounded-xl2 p-4 mb-4 border border-gray-100">
          {[
            ['Donation Amount', `₹${finalAmount.toLocaleString('en-IN')}`, false],
            ['Tax Benefit (80G deductible)', `-₹${taxBenefit.toLocaleString('en-IN')} saved`, true],
            ['Payment Method', methodName, false],
            ['Recurring', recurring ? 'Monthly' : 'One-time', false],
          ].map(([label, val, isGreen], i) => (
            <div key={i} className={`flex justify-between items-center ${i < 3 ? 'mb-2.5' : ''}`}>
              <span className="text-[13px] text-gray-500">{label}</span>
              <span className={`text-[13px] font-bold ${isGreen ? 'text-green-mid' : 'text-gray-800'}`}>{val}</span>
            </div>
          ))}
          <div className="h-px bg-gray-200 my-3" />
          <div className="flex justify-between items-center">
            <span className="text-[14px] font-bold text-gray-900">Total Payable</span>
            <span className="font-sora text-[18px] font-extrabold text-gray-900">₹{finalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* CTA */}
        <button onClick={handleDonate} disabled={loading || finalAmount < 100}
          className="btn-primary mb-3 disabled:opacity-50 disabled:cursor-not-allowed">
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <><Heart size={18} className="fill-white" /> Donate ₹{finalAmount.toLocaleString('en-IN')} Now</>
          }
        </button>

        {/* Trust row */}
        <div className="flex items-center justify-center gap-4">
          {[['🔒', 'SSL Secure'], ['📄', '80G Receipt'], ['✅', 'Verified NGO']].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-1 text-[11px] text-gray-400 font-medium">
              <span>{icon}</span>{label}
            </div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
