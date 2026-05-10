'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Heart, ChevronRight, ArrowRight, Sparkles, Shield, Users } from 'lucide-react';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=900&q=85',
    title: 'Every Child Deserves Hope',
    subtitle: 'Join 200,000+ donors helping underprivileged children get quality education, nutrition, and healthcare across India.',
    icon: Heart,
    iconColor: 'text-red-400',
  },
  {
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=85',
    title: 'Real NGOs. Verified Impact.',
    subtitle: 'Every rupee goes to FCRA-registered, 80G-certified NGOs like Pratham, CRY, Akshaya Patra, and Teach For India.',
    icon: Shield,
    iconColor: 'text-green-400',
  },
  {
    image: 'https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=900&q=85',
    title: 'Track Your Impact',
    subtitle: 'See exactly how your donations help — real-time updates, tax receipts, and impact reports delivered to you.',
    icon: Sparkles,
    iconColor: 'text-amber-400',
  },
];

export default function WelcomePage() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);

  const next = () => {
    if (current < SLIDES.length - 1) setCurrent(c => c + 1);
    else router.replace('/auth');
  };

  const slide = SLIDES[current];

  return (
    <div className="fixed inset-0 bg-black flex flex-col">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          className="object-cover transition-opacity duration-700"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
      </div>

      {/* Skip button */}
      <button
        onClick={() => router.replace('/auth')}
        className="absolute top-14 right-5 z-20 text-white/60 text-[13px] font-semibold bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20"
      >
        Skip
      </button>

      {/* Content */}
      <div className="relative z-10 mt-auto px-6 pb-10 flex flex-col items-center">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center mb-5 border border-white/20">
          <slide.icon size={26} className={`${slide.iconColor} fill-current`} />
        </div>

        <h1 className="font-sora text-[28px] font-extrabold text-white text-center leading-tight mb-3">
          {slide.title}
        </h1>
        <p className="text-white/70 text-[15px] text-center leading-relaxed mb-8 max-w-[340px]">
          {slide.subtitle}
        </p>

        {/* Dots */}
        <div className="flex gap-2 mb-6">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-[6px] rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-amber' : 'w-[6px] bg-white/30'}`}
            />
          ))}
        </div>

        {/* CTA Buttons */}
        {current === SLIDES.length - 1 ? (
          <div className="w-full flex flex-col gap-3">
            <button
              onClick={() => router.replace('/auth')}
              className="w-full py-4 bg-gradient-to-r from-amber to-orange-500 text-white font-sora font-bold text-[16px] rounded-xl2 flex items-center justify-center gap-2 shadow-amber active:scale-[0.97] transition-transform"
            >
              <Heart size={18} className="fill-white" /> Join Now — It's Free
            </button>
            <button
              onClick={() => router.replace('/auth')}
              className="w-full py-3.5 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold text-[14px] rounded-xl2 flex items-center justify-center gap-2 active:bg-white/20 transition-colors"
            >
              I already have an account
            </button>
          </div>
        ) : (
          <button
            onClick={next}
            className="w-full py-4 bg-white/15 backdrop-blur-sm border border-white/25 text-white font-sora font-bold text-[15px] rounded-xl2 flex items-center justify-center gap-2 active:bg-white/25 transition-colors"
          >
            Next <ArrowRight size={18} />
          </button>
        )}

        {/* Trust badges */}
        <div className="flex items-center gap-3 mt-5">
          {[
            ['🔒', 'Secure'],
            ['✅', '80G Certified'],
            ['❤️', '2L+ Donors'],
          ].map(([icon, label]) => (
            <span key={label} className="text-white/40 text-[11px] font-medium flex items-center gap-1">
              {icon} {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
