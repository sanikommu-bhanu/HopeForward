'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Download, Share2, Home, Heart } from 'lucide-react';
import { formatDate, downloadReceiptFile } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import toast from 'react-hot-toast';

function SuccessContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, donationHistory } = useAppStore();
  const [show, setShow] = useState(false);
  const [confetti, setConfetti] = useState([]);

  const amount = params.get('amount') || '500';
  const amountValue = parseInt(amount, 10) || 0;
  const program = params.get('program') || 'Program';
  const receipt = params.get('receipt') || 'HF-DEMO';
  const taxSaved = Math.round(amountValue * 0.5);

  useEffect(() => {
    setTimeout(() => setShow(true), 100);
    // Generate confetti particles
    const pieces = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 3,
      color: ['#f59e0b', '#16a34a', '#22c55e', '#fbbf24', '#ef4444', '#3b82f6'][Math.floor(Math.random() * 6)],
      size: 4 + Math.random() * 8,
    }));
    setConfetti(pieces);
  }, []);

  const handleShare = () => {
    const text = `I just donated ₹${amountValue.toLocaleString('en-IN')} to ${program} on HopeForward. Join me in making a difference!`;
    if (navigator.share) {
      navigator.share({ title: 'I donated on HopeForward!', text, url: 'https://hopeforward.app' });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    }
  };

  const handleReceiptDownload = () => {
    const lastDonation = donationHistory[0];
    downloadReceiptFile({
      amount: amountValue,
      program,
      receipt,
      donorName: user?.name || 'Anonymous',
      donorEmail: user?.email || '',
      date: new Date().toISOString(),
      ngo: lastDonation?.ngo || '',
      method: lastDonation?.method || '',
    });
    toast.success('Receipt downloaded');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-dark to-green flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Confetti */}
      {confetti.map(p => (
        <div
          key={p.id}
          className="absolute top-0 rounded-full pointer-events-none"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animation: `confettiFall ${p.duration}s ${p.delay}s ease-in forwards`,
            opacity: 0,
          }}
        />
      ))}
      <style>{`
        @keyframes confettiFall {
          0% { opacity: 1; transform: translateY(-20px) rotate(0deg); }
          100% { opacity: 0; transform: translateY(100vh) rotate(720deg); }
        }
      `}</style>

      {/* Background circles */}
      {[300, 200, 150].map((s, i) => (
        <div key={i} className="absolute rounded-full opacity-[0.07] bg-amber"
          style={{ width: s, height: s, top: i === 0 ? -80 : 'auto', right: i === 0 ? -60 : 'auto', bottom: i === 1 ? 60 : i === 2 ? 250 : 'auto', left: i === 1 ? -60 : i === 2 ? -40 : 'auto' }} />
      ))}

      <div className={`flex flex-col items-center w-full transition-all duration-700 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {/* Check animation */}
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-[0_0_0_16px_rgba(255,255,255,0.12)]">
          <CheckCircle size={52} className="text-green-mid fill-green-mid" strokeWidth={0} />
        </div>

        <h1 className="font-sora text-[28px] font-extrabold text-white text-center mb-2">Thank You! 🎉</h1>
        <p className="text-white/70 text-[15px] text-center mb-8 leading-relaxed">
          Your generosity is changing lives.<br />You just made a real difference.
        </p>

        {/* Receipt card */}
        <div className="w-full bg-white rounded-xl3 p-5 shadow-card-lg mb-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Heart size={18} className="text-green-mid fill-green-mid" />
              <span className="font-sora text-[14px] font-bold text-gray-700">Donation Receipt</span>
            </div>
            <span className="text-[11px] font-bold text-green-mid bg-green-pale px-2.5 py-1 rounded-full">CONFIRMED</span>
          </div>

          {[
            ['Amount Donated', `₹${amountValue.toLocaleString('en-IN')}`, true],
            ['Program', program, false],
            ['Donor', user?.name || 'Anonymous', false],
            ['Receipt No.', receipt, false],
            ['Date', formatDate(new Date().toISOString()), false],
            ['Tax Benefit (80G)', `₹${taxSaved.toLocaleString('en-IN')} deductible`, true],
          ].map(([label, value, green]) => (
            <div key={label} className="flex justify-between items-start py-2.5 border-b border-gray-50 last:border-0">
              <span className="text-[13px] text-gray-400 font-medium">{label}</span>
              <span className={`text-[13px] font-bold text-right max-w-[55%] ${green ? 'text-green' : 'text-gray-800'}`}>{value}</span>
            </div>
          ))}

          <div className="mt-4 bg-amber-pale rounded-xl px-4 py-3 flex items-start gap-2">
            <span className="text-amber text-[16px]">📧</span>
            <p className="text-[12px] text-gray-600 font-medium leading-relaxed">
              An 80G tax receipt has been emailed to <span className="font-bold text-gray-800">{user?.email || 'your email'}</span>
            </p>
          </div>
        </div>

        {/* Impact message */}
        <div className="w-full bg-white/10 backdrop-blur-sm rounded-xl2 p-4 mb-6 border border-white/20">
          <p className="text-center text-white/90 text-[14px] font-medium leading-relaxed">
            Your ₹{amountValue.toLocaleString('en-IN')} will help provide{' '}
            <span className="font-bold text-amber">
              {Math.max(1, Math.round(amountValue / 750))} meal{Math.max(1, Math.round(amountValue / 750)) > 1 ? 's' : ''} and {Math.max(1, Math.round(amountValue / 2500))} month{Math.max(1, Math.round(amountValue / 2500)) > 1 ? 's' : ''} of education
            </span>{' '}
            to underprivileged children.
          </p>
        </div>

        {/* Actions */}
        <div className="w-full flex gap-3 mb-4">
          <button onClick={handleShare}
            className="flex-1 py-4 bg-white/15 border border-white/30 rounded-xl2 text-white font-bold text-[14px] flex items-center justify-center gap-2 active:bg-white/25 transition-colors">
            <Share2 size={17} /> Share
          </button>
          <button onClick={handleReceiptDownload}
            className="flex-1 py-4 bg-white/15 border border-white/30 rounded-xl2 text-white font-bold text-[14px] flex items-center justify-center gap-2 active:bg-white/25 transition-colors">
            <Download size={17} /> Receipt
          </button>
        </div>

        <Link href="/home" className="w-full py-4 bg-amber rounded-xl2 text-white font-sora font-bold text-[15px] flex items-center justify-center gap-2 shadow-amber active:scale-[0.97] transition-transform">
          <Home size={18} /> Back to Home
        </Link>

        <Link href="/explore" className="mt-4 text-white/60 text-[13px] font-medium underline underline-offset-2">
          Donate to another program →
        </Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-b from-green-dark to-green flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
