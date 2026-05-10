'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, Heart, Clock, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: null, label: 'Donate', icon: Heart, fab: true },
  { href: '/activity', label: 'Activity', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-[76px] bg-white border-t border-gray-100 flex items-start pt-2.5 z-50 shadow-[0_-6px_24px_rgba(0,0,0,0.06)]">
      {NAV_ITEMS.map((item) => {
        if (item.fab) return (
          <Link key="fab" href="/donate/featured" className="flex-1 flex flex-col items-center gap-1">
            <div className="w-[52px] h-[52px] rounded-full bg-gradient-to-br from-amber to-orange-500 flex items-center justify-center shadow-amber -mt-5">
              <item.icon size={22} className="text-white fill-white" />
            </div>
            <span className="text-[10px] font-bold text-amber">Donate</span>
          </Link>
        );
        const active = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} className={cn('flex-1 flex flex-col items-center gap-1 cursor-pointer')}>
            <div className={cn('w-[42px] h-[42px] rounded-[13px] flex items-center justify-center transition-all', active ? 'bg-green-pale' : '')}>
              <item.icon size={19} className={cn('transition-colors', active ? 'text-green-mid' : 'text-gray-400')} />
            </div>
            <span className={cn('text-[10px] font-semibold transition-colors', active ? 'text-green-mid' : 'text-gray-400')}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
