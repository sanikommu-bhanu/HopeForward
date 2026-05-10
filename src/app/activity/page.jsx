'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Heart, Download, Filter, Search, TrendingUp, Calendar } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency, formatDate, timeAgo, downloadReceiptFile } from '@/lib/utils';
import { getProgramById } from '@/data/programs';
import toast from 'react-hot-toast';

const FILTER_OPTIONS = ['All', 'This Month', 'Last 3 Months', 'This Year'];

export default function ActivityPage() {
  const { donationHistory, user } = useAppStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const totalDonated = donationHistory.reduce((s, d) => s + (d.amount || 0), 0);
  const totalTaxSaved = Math.round(totalDonated * 0.5);

  const filtered = donationHistory.filter(d => {
    const matchSearch = d.programTitle?.toLowerCase().includes(search.toLowerCase()) ||
      d.ngo?.toLowerCase().includes(search.toLowerCase()) ||
      d.receipt?.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;

    const now = new Date();
    const donDate = new Date(d.date);
    if (filter === 'This Month') return donDate.getMonth() === now.getMonth() && donDate.getFullYear() === now.getFullYear();
    if (filter === 'Last 3 Months') return (now - donDate) < 90 * 24 * 60 * 60 * 1000;
    if (filter === 'This Year') return donDate.getFullYear() === now.getFullYear();
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-dark to-green pt-14 px-5 pb-6">
        <h1 className="font-sora text-[22px] font-extrabold text-white mb-5">My Activity</h1>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Heart, label: 'Donated', value: formatCurrency(totalDonated), color: 'text-amber' },
            { icon: TrendingUp, label: 'Tax Saved', value: formatCurrency(totalTaxSaved), color: 'text-green-light' },
            { icon: Calendar, label: 'Donations', value: donationHistory.length, color: 'text-white' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-white/10 backdrop-blur-sm rounded-xl2 p-3 text-center border border-white/15">
              <Icon size={16} className={`${color} mx-auto mb-1.5`} />
              <div className={`font-sora text-[18px] font-extrabold ${color}`}>{value}</div>
              <div className="text-white/60 text-[10px] font-medium mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl2 px-4 py-3 shadow-sm mb-3">
          <Search size={16} className="text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search donations…"
            className="flex-1 bg-transparent outline-none text-[14px] text-gray-800 font-jakarta placeholder:text-gray-400" />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {FILTER_OPTIONS.map(opt => (
            <button key={opt} onClick={() => setFilter(opt)}
              className={`chip flex-shrink-0 text-[12px] py-2 ${filter === opt ? 'chip-active' : 'chip-inactive'}`}>
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="px-5 mt-2 flex flex-col gap-3 pb-6">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💝</div>
            <p className="font-sora text-[17px] font-bold text-gray-700 mb-2">
              {donationHistory.length === 0 ? 'No donations yet' : 'No results found'}
            </p>
            <p className="text-[14px] text-gray-400 mb-6">
              {donationHistory.length === 0
                ? 'Start your journey by donating to a program you care about.'
                : 'Try different search terms.'}
            </p>
            {donationHistory.length === 0 && (
              <Link href="/explore" className="btn-primary max-w-[200px] mx-auto">
                Explore Programs
              </Link>
            )}
          </div>
        ) : (
          filtered.map((d) => {
            const prog = getProgramById(d.programId);
            return (
              <div key={d.id} className="bg-white rounded-xl2 p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-green-pale flex items-center justify-center flex-shrink-0">
                    <Heart size={18} className="text-green-mid fill-green-mid" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-[14px] font-bold text-gray-900 leading-tight line-clamp-1">{d.programTitle}</p>
                      <span className="font-sora text-[15px] font-extrabold text-green flex-shrink-0">
                        ₹{d.amount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[12px] text-gray-500 mb-2 truncate">{d.ngo}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-bold text-green bg-green-pale px-2 py-0.5 rounded-full">✓ Confirmed</span>
                        <span className="text-[11px] text-gray-400">{d.method}</span>
                      </div>
                      <span className="text-[11px] text-gray-400">{timeAgo(d.date)}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                      <span className="text-[11px] text-gray-400 font-mono">{d.receipt}</span>
                      <button
                        onClick={() => {
                          downloadReceiptFile({
                            amount: d.amount,
                            program: d.programTitle,
                            receipt: d.receipt,
                            donorName: user?.name || 'Anonymous',
                            donorEmail: user?.email || '',
                            date: d.date,
                            ngo: d.ngo,
                            method: d.method,
                          });
                          toast.success('Receipt downloaded');
                        }}
                        className="flex items-center gap-1 text-[11px] font-bold text-green-mid">
                        <Download size={11} /> Receipt
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}
