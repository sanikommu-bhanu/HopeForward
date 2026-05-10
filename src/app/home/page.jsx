'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bell, Zap, TrendingUp, Users, School, Heart, Award } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { ProgramCardHorizontal } from '@/components/ProgramCard';
import ImpactStats from '@/components/ImpactStats';
import { useAppStore } from '@/store/useAppStore';
import { PROGRAMS, TOP_DONORS, CATEGORIES, formatCurrency } from '@/data/programs';
import { getProgressPercent, getInitials } from '@/lib/utils';

const HOME_HERO_IMAGE = 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1400&q=85';

const STORY_CARDS = [
  {
    id: 'story-1',
    title: 'A brighter classroom',
    detail: 'New learning kits reached 180 students in rural Rajasthan.',
    image: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800&q=85',
  },
  {
    id: 'story-2',
    title: 'Meals that keep kids in school',
    detail: 'Daily nutrition helped improve attendance in 12 schools.',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=85',
  },
];

export default function HomePage() {
  const { user, donationHistory } = useAppStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [greeting, setGreeting] = useState('Good morning');
  const featured = PROGRAMS.filter(p => p.featured).slice(0, 5);
  const urgent = PROGRAMS.filter(p => p.urgent).slice(0, 3);
  const totalDonated = donationHistory.reduce((s, d) => s + (d.amount || 0), 0);
  const monthGoal = 18000;
  const pct = Math.min(100, Math.round((totalDonated / monthGoal) * 100));

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting('Good morning');
    else if (h < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const filtered = activeCategory === 'all' ? PROGRAMS.slice(0, 8) : PROGRAMS.filter(p => p.category === activeCategory).slice(0, 8);

  return (
    <div className="min-h-screen bg-gray-50 pb-safe">
      {/* Top bar */}
      <div className="pt-14 pb-0 relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src={HOME_HERO_IMAGE} alt="Children learning" fill className="object-cover" sizes="430px" priority />
          <div className="absolute inset-0 bg-gradient-to-br from-green-dark/90 via-green/90 to-green-mid/90" />
        </div>
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml,%3Csvg width=80 height=80 viewBox=0 0 80 80 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=none%3E%3Ccircle cx=40 cy=40 r=35 stroke=white stroke-width=1/%3E%3C/g%3E%3C/svg%3E')]" />
        <div className="px-5 flex items-center justify-between relative z-10 mb-5">
          <div>
            <p className="text-white/60 text-[13px]">{greeting},</p>
            <h2 className="font-sora text-[20px] font-bold text-white mt-0.5">
              {user?.name || 'Friend'} 👋
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/notifications" className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center relative">
              <Bell size={18} className="text-white" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-amber rounded-full" />
            </Link>
            <div className="w-11 h-11 rounded-[14px] overflow-hidden border-2 border-white/30 bg-green-mid flex items-center justify-center">
              {user?.avatar
                ? <Image src={user.avatar} alt="avatar" width={44} height={44} className="object-cover" />
                : <span className="font-sora font-bold text-white text-[16px]">{getInitials(user?.name)}</span>
              }
            </div>
          </div>
        </div>

        {/* Impact card */}
        <div className="mx-5 mb-0 bg-gradient-to-br from-amber via-amber to-orange-500 rounded-[28px] p-5 relative overflow-hidden shadow-amber">
          <div className="absolute top-[-30px] right-[-30px] w-40 h-40 bg-white/10 rounded-full" />
          <div className="absolute bottom-[-40px] right-10 w-24 h-24 bg-white/07 rounded-full" />
          <p className="text-white/75 text-[11px] font-bold uppercase tracking-[1px] mb-2">Your Total Impact</p>
          <p className="font-sora text-[36px] font-extrabold text-white leading-none mb-1">
            <span className="text-[22px]">₹</span>{totalDonated > 0 ? totalDonated.toLocaleString('en-IN') : '0'}
          </p>
          <p className="text-white/80 text-[13px] mb-4">
            {donationHistory.length > 0
              ? `${donationHistory.length} donation${donationHistory.length > 1 ? 's' : ''} made 🎉`
              : 'Start your impact journey today'}
          </p>
          <div>
            <div className="flex justify-between text-[11px] text-white/70 mb-1.5">
              <span>Monthly Goal</span>
              <span>{formatCurrency(totalDonated)} / ₹18,000</span>
            </div>
            <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Spacer so card overlaps */}
      <div className="h-6" />

      {/* Urgent Banner */}
      {urgent.length > 0 && (
        <div className="mx-5 mb-5 bg-red-50 border border-red-200 rounded-xl2 px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Zap size={14} className="text-white fill-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-bold text-red-600 mb-0.5">🔴 Urgent Need</p>
            <p className="text-[12px] text-gray-600 truncate">{urgent[0].title} — only {getProgressPercent(urgent[0].raised, urgent[0].goal)}% funded</p>
          </div>
          <Link href={`/donate/${urgent[0].id}`} className="flex-shrink-0 text-[12px] font-bold text-red-600 bg-red-100 px-3 py-1.5 rounded-lg">
            Help →
          </Link>
        </div>
      )}

      {/* Categories */}
      <div className="px-5 mb-3">
        <h3 className="section-title mb-3">Categories</h3>
      </div>
      <div className="flex gap-2.5 px-5 overflow-x-auto no-scrollbar pb-1 mb-2">
        {CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setActiveCategory(c.id)}
            className={`chip ${activeCategory === c.id ? 'chip-active' : 'chip-inactive'}`}>
            <span className="mr-1">{c.icon}</span>{c.label}
          </button>
        ))}
      </div>

      {/* Featured Programs */}
      <div className="px-5 mt-4 mb-3 flex justify-between items-center">
        <h3 className="section-title">Featured Programs</h3>
        <Link href="/explore" className="text-[13px] text-green-mid font-bold">See all →</Link>
      </div>
      <div className="flex gap-4 px-5 overflow-x-auto no-scrollbar pb-2">
        {featured.map(p => <ProgramCardHorizontal key={p.id} program={p} />)}
      </div>

      {/* Impact Stats */}
      <div className="mt-6 mb-3 px-5">
        <h3 className="section-title mb-4">Our Impact</h3>
      </div>
      <ImpactStats />

      {/* Impact Stories */}
      <div className="mt-6 px-5 mb-3 flex justify-between items-center">
        <h3 className="section-title">Impact Stories</h3>
        <Link href="/explore" className="text-[13px] text-green-mid font-bold">See more</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 px-5 mb-5">
        {STORY_CARDS.map(story => (
          <div key={story.id} className="relative h-[140px] rounded-xl2 overflow-hidden shadow-card">
            <Image src={story.image} alt={story.title} fill className="object-cover" sizes="200px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3">
              <p className="text-white text-[12px] font-bold leading-tight">{story.title}</p>
              <p className="text-white/80 text-[11px] leading-snug mt-1 line-clamp-2">{story.detail}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Top Donors */}
      <div className="mt-6 px-5 mb-3 flex justify-between items-center">
        <h3 className="section-title">Top Donors 🏆</h3>
        <Link href="/explore" className="text-[13px] text-green-mid font-bold">View all</Link>
      </div>
      <div className="px-5 flex flex-col gap-3 mb-5">
        {TOP_DONORS.slice(0, 3).map((d, i) => (
          <div key={d.id} className="bg-white rounded-xl2 p-4 flex items-center gap-4 shadow-card">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[13px] font-extrabold flex-shrink-0 ${i === 0 ? 'bg-yellow-100 text-yellow-700' : i === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-100 text-orange-600'}`}>
              {i + 1}
            </div>
            <div className="w-11 h-11 rounded-[14px] overflow-hidden flex-shrink-0">
              <Image src={d.avatar} alt={d.name} width={44} height={44} className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-bold text-gray-900 truncate">{d.name}</p>
              <p className="text-[12px] text-gray-400 mt-0.5">{d.city}</p>
            </div>
            <span className="font-sora text-[14px] font-extrabold text-green">{formatCurrency(d.totalDonated)}</span>
          </div>
        ))}
      </div>

      {/* All Programs in selected category */}
      {filtered.length > 0 && (
        <>
          <div className="px-5 mt-2 mb-3">
            <h3 className="section-title">{activeCategory === 'all' ? 'All Programs' : CATEGORIES.find(c => c.id === activeCategory)?.label}</h3>
          </div>
          <div className="flex gap-4 px-5 overflow-x-auto no-scrollbar pb-2 mb-4">
            {filtered.map(p => <ProgramCardHorizontal key={p.id} program={p} />)}
          </div>
        </>
      )}

      {/* Quick Donate Banner */}
      <div className="mx-5 mb-6 bg-gradient-to-br from-green-dark to-green rounded-xl3 p-5 flex items-center gap-4 relative overflow-hidden shadow-green">
        <div className="absolute top-[-40px] right-[-40px] w-40 h-40 bg-white/07 rounded-full" />
        <div className="w-12 h-12 bg-white/15 rounded-[16px] flex items-center justify-center flex-shrink-0">
          <Zap size={22} className="text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-sora text-[16px] font-bold text-white mb-1">Quick Donate</h4>
          <p className="text-white/60 text-[12px]">1 tap to change a life</p>
        </div>
        <Link href="/donate/p001" className="flex-shrink-0 bg-amber text-white font-sora font-bold text-[13px] px-4 py-2.5 rounded-[12px]">
          Donate Now
        </Link>
      </div>

      <BottomNav />
    </div>
  );
}
