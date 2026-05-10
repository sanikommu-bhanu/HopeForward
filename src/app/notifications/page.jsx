'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell, Heart, Star, Zap, CheckCircle, Gift, Check } from 'lucide-react';
import { timeAgo } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

const STATIC_NOTIFICATIONS = [
  { id: 's1', type: 'update', icon: Zap, color: 'bg-amber-pale text-amber', title: 'Program Update', body: 'Girls Scholarship Fund: 2,100 scholarships disbursed this year!', time: new Date(Date.now() - 60 * 60000).toISOString() },
  { id: 's2', type: 'badge', icon: Star, color: 'bg-yellow-50 text-yellow-600', title: 'New Badge Earned 🎖️', body: "You've earned the 'First Donation' badge. Keep it up!", time: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: 's3', type: 'urgent', icon: Bell, color: 'bg-red-50 text-red-500', title: 'Urgent: Help Needed!', body: 'Healthy Minds, Bright Futures is only 37% funded. Deadline in 5 days.', time: new Date(Date.now() - 6 * 3600000).toISOString() },
  { id: 's4', type: 'tax', icon: Gift, color: 'bg-purple-50 text-purple-600', title: '80G Receipt Available', body: 'Your tax receipt for FY 2024-25 is ready for download.', time: new Date(Date.now() - 24 * 3600000).toISOString() },
  { id: 's5', type: 'success', icon: CheckCircle, color: 'bg-green-pale text-green-mid', title: 'Impact Report', body: 'Your donations helped feed 133 children and fund 12 school libraries this quarter.', time: new Date(Date.now() - 3 * 24 * 3600000).toISOString() },
];

export default function NotificationsPage() {
  const router = useRouter();
  const { donationHistory } = useAppStore();
  const [readIds, setReadIds] = useState([]);

  // Generate dynamic notifications from donation history
  const donationNotifs = donationHistory.slice(0, 5).map((d, i) => ({
    id: `d_${d.id}`,
    type: 'success',
    icon: Heart,
    color: 'bg-green-pale text-green-mid',
    title: 'Donation Confirmed!',
    body: `Your ₹${(d.amount || 0).toLocaleString('en-IN')} to ${d.programTitle} was successful. Receipt: ${d.receipt}`,
    time: d.date,
    unread: i === 0,
  }));

  const allNotifs = [
    ...donationNotifs,
    ...STATIC_NOTIFICATIONS.map((n, i) => ({ ...n, unread: i < 2 && donationNotifs.length === 0 })),
  ].sort((a, b) => new Date(b.time) - new Date(a.time));

  const unreadCount = allNotifs.filter(n => n.unread && !readIds.includes(n.id)).length;

  const markAllRead = () => {
    setReadIds(allNotifs.map(n => n.id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-green-dark to-green pt-14 px-5 pb-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center">
              <ArrowLeft size={16} className="text-white" />
            </button>
            <h1 className="font-sora text-[20px] font-bold text-white">Notifications</h1>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-1.5 text-[12px] font-semibold text-white/80 bg-white/15 px-3 py-1.5 rounded-full active:bg-white/25 transition-colors">
              <Check size={12} /> Mark all read
            </button>
          )}
        </div>
        {unreadCount > 0 && (
          <p className="text-white/60 text-[12px] ml-12">{unreadCount} unread notification{unreadCount > 1 ? 's' : ''}</p>
        )}
      </div>

      <div className="px-5 pt-4 flex flex-col gap-3 pb-10">
        {allNotifs.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🔔</div>
            <p className="font-sora text-[17px] font-bold text-gray-700 mb-2">No notifications yet</p>
            <p className="text-[14px] text-gray-400">Start donating to see updates here</p>
          </div>
        ) : (
          allNotifs.map(n => {
            const isUnread = n.unread && !readIds.includes(n.id);
            return (
              <div key={n.id}
                onClick={() => !readIds.includes(n.id) && setReadIds(p => [...p, n.id])}
                className={`bg-white rounded-xl2 p-4 shadow-card flex items-start gap-3 cursor-pointer active:bg-gray-50 transition-colors ${isUnread ? 'border-l-4 border-green-mid' : ''}`}>
                <div className={`w-10 h-10 rounded-xl ${n.color} flex items-center justify-center flex-shrink-0`}>
                  <n.icon size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-bold text-gray-900 mb-0.5">{n.title}</p>
                  <p className="text-[13px] text-gray-500 leading-relaxed">{n.body}</p>
                  <p className="text-[11px] text-gray-400 mt-1.5 font-medium">{timeAgo(n.time)}</p>
                </div>
                {isUnread && <div className="w-2.5 h-2.5 bg-green-mid rounded-full flex-shrink-0 mt-1" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
