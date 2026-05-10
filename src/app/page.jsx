'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { Heart } from 'lucide-react';

export default function SplashPage() {
  const router = useRouter();
  const { user } = useAppStore();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setProgress(p => Math.min(p + 2, 100)), 55);
    const redirect = setTimeout(() => {
      clearInterval(timer);
      router.replace(user?.isLoggedIn ? '/home' : '/welcome');
    }, 3200);
    return () => { clearInterval(timer); clearTimeout(redirect); };
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#0d4a2e] via-[#0a3520] to-[#071d13] flex flex-col items-center justify-center overflow-hidden">
      {/* Decorative circles */}
      {[300, 200, 150].map((size, i) => (
        <div key={i} className="absolute rounded-full opacity-[0.07] bg-amber animate-[floatCircle_6s_ease-in-out_infinite]"
          style={{ width: size, height: size, top: i === 0 ? -80 : 'auto', right: i === 0 ? -60 : i === 2 ? -40 : 'auto', bottom: i === 1 ? 100 : i === 2 ? 300 : 'auto', left: i === 1 ? -60 : 'auto', animationDelay: `${i * 2}s` }}
        />
      ))}

      <div className="animate-scale-in flex flex-col items-center">
        {/* Logo */}
        <div className="w-[110px] h-[110px] rounded-[32px] bg-gradient-to-br from-amber to-orange-500 flex items-center justify-center mb-6 shadow-amber animate-pulse-ring">
          <Heart size={46} className="text-white fill-white" />
        </div>
        <h1 className="font-sora text-[36px] font-extrabold text-white tracking-tight">
          Hope<span className="text-amber">Forward</span>
        </h1>
        <p className="text-white/50 text-[13px] font-normal mt-2 uppercase tracking-[2.5px]">
          Change starts with you
        </p>
      </div>

      {/* Loader */}
      <div className="absolute bottom-20 flex flex-col items-center gap-3">
        <div className="w-44 h-[3px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber to-amber-light rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-white/30 text-[11px] font-medium">Loading your impact…</span>
      </div>
      <div className="absolute bottom-9 text-white/20 text-[11px]">v1.0.0</div>
    </div>
  );
}
