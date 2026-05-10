'use client';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Users, Bookmark, BookmarkCheck, Zap } from 'lucide-react';
import { cn, formatCurrency, getProgressPercent } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

export function ProgramCardHorizontal({ program, className }) {
  const { savedPrograms, toggleSave } = useAppStore();
  const saved = savedPrograms.includes(program.id);
  const pct = getProgressPercent(program.raised, program.goal);

  return (
    <Link href={`/donate/${program.id}`}>
      <div className={cn('w-[250px] bg-white rounded-xl3 overflow-hidden shadow-card flex-shrink-0 cursor-pointer active:scale-[0.97] transition-transform', className)}>
        <div className="relative h-[155px]">
          <Image src={program.image} alt={program.title} fill className="object-cover" sizes="250px" />
          {program.urgent && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Zap size={10} /> Urgent
            </div>
          )}
          <button
            onClick={(e) => { e.preventDefault(); toggleSave(program.id); }}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            {saved
              ? <BookmarkCheck size={15} className="text-green-mid fill-green-mid" />
              : <Bookmark size={15} className="text-gray-500" />}
          </button>
        </div>
        <div className="p-3.5">
          <div className="inline-flex items-center gap-1 bg-amber-pale text-yellow-800 text-[11px] font-bold px-2.5 py-1 rounded-full mb-2 uppercase tracking-wide">
            {program.tags[0]}
          </div>
          <h3 className="font-sora text-[14px] font-bold text-gray-900 leading-tight mb-1.5 line-clamp-2">{program.title}</h3>
          <div className="flex items-center gap-1 text-[12px] text-gray-400 mb-3">
            <MapPin size={11} />{program.location}
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-green-mid to-green-light rounded-full progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[13px] font-bold text-green">{formatCurrency(program.raised)}</span>
            <span className="text-[11px] text-gray-400">{pct}% funded</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ProgramCardVertical({ program }) {
  const { savedPrograms, toggleSave } = useAppStore();
  const saved = savedPrograms.includes(program.id);
  const pct = getProgressPercent(program.raised, program.goal);

  return (
    <Link href={`/donate/${program.id}`}>
      <div className="bg-white rounded-xl3 overflow-hidden shadow-card cursor-pointer active:scale-[0.98] transition-transform">
        <div className="relative h-[180px]">
          <Image src={program.image} alt={program.title} fill className="object-cover" sizes="400px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          {program.urgent && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Zap size={10} /> Urgent
            </div>
          )}
          <button
            onClick={(e) => { e.preventDefault(); toggleSave(program.id); }}
            className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            {saved
              ? <BookmarkCheck size={16} className="text-green-mid fill-green-mid" />
              : <Bookmark size={16} className="text-gray-600" />}
          </button>
          <div className="absolute bottom-3 left-3 flex gap-2">
            {program.tags.slice(0, 2).map(tag => (
              <span key={tag} className="bg-white/90 backdrop-blur-sm text-gray-800 text-[11px] font-bold px-2 py-0.5 rounded-full">{tag}</span>
            ))}
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-sora text-[15px] font-bold text-gray-900 leading-tight flex-1">{program.title}</h3>
          </div>
          <p className="text-[13px] text-gray-500 leading-relaxed mb-3 line-clamp-2">{program.description}</p>
          <div className="flex items-center justify-between text-[12px] text-gray-400 mb-3">
            <div className="flex items-center gap-1"><MapPin size={11} />{program.location}</div>
            <div className="flex items-center gap-1"><Users size={11} />{program.donors.toLocaleString('en-IN')} donors</div>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-green-mid to-green-light rounded-full progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[14px] font-bold text-green">{formatCurrency(program.raised)} </span>
              <span className="text-[12px] text-gray-400">of {formatCurrency(program.goal)}</span>
            </div>
            <button className="px-4 py-2 bg-gradient-to-r from-green to-green-mid text-white text-[13px] font-bold rounded-xl shadow-green">
              Donate
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
