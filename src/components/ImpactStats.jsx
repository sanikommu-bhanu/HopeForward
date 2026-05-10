'use client';
import CountUp from 'react-countup';

const STATS = [
  { num: 52847, label: 'Children Helped', icon: '👶', suffix: '' },
  { num: 1240, label: 'Schools Reached', icon: '🏫', suffix: '' },
  { num: 4.2, label: 'Crore Raised', icon: '₹', suffix: 'Cr', decimals: 1 },
  { num: 201, label: 'K+ Donors', icon: '❤️', suffix: 'K' },
];

export default function ImpactStats() {
  return (
    <div className="grid grid-cols-2 gap-3 px-5">
      {STATS.map((s, i) => (
        <div key={i} className="bg-white rounded-xl2 p-4 shadow-card relative overflow-hidden">
          <div className="text-2xl mb-2">{s.icon}</div>
          <div className="font-sora text-[24px] font-extrabold text-gray-900">
            <CountUp end={s.num} duration={2} decimals={s.decimals || 0} suffix={s.suffix} enableScrollSpy scrollSpyOnce />
          </div>
          <div className="text-[12px] text-gray-400 font-medium mt-0.5">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
