import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { SahabaEvent } from '../types';
import { EditorialMedia } from './EditorialMedia';

export function EventCard({ event, light = false }: { event: SahabaEvent; light?: boolean }) {
  const statusTextClass = light ? 'text-[#080909]' : 'text-[#F2F0EB]';
  const mutedTextClass = light ? 'text-[#555650]' : 'text-[#A8A8A2]';
  const borderClass = light ? 'border-[#080909]/15' : 'border-[#F2F0EB]/12';

  return (
    <Link
      to={`/events/${event.slug}`}
      className={`group flex flex-col border-b ${borderClass} pb-8 transition-colors ${
        light ? 'hover:border-[#080909]' : 'hover:border-[#F2F0EB]/55'
      }`}
    >
      <div className="overflow-hidden mb-6">
        <EditorialMedia
          src={event.coverImage}
          alt={`${event.title} ${event.edition} — ${event.location}`}
          aspectClass="aspect-[4/3]"
          placeholderLabel={`${event.title} ${event.edition}`}
          placeholderSublabel="Upload event photograph in Admin"
          imgClassName="group-hover:scale-[1.03]"
        />
      </div>

      {/* Unboxed metadata line — zero pills */}
      <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono uppercase tracking-[0.14em] tabular-nums ${mutedTextClass} mb-3`}>
        <span>Edition {event.edition}</span>
        <span aria-hidden="true">·</span>
        <span className={event.status === 'Registration Open' ? statusTextClass : ''}>
          {event.status}
        </span>
      </div>

      <h3 className={`font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.025em] ${statusTextClass}`}>
        {event.title} {event.edition}
      </h3>

      <div className={`mt-4 space-y-1.5 text-sm ${mutedTextClass}`}>
        <p>{event.location}</p>
        <p>
          {event.date || 'Date not archived'}
          {event.time ? ` · ${event.time}` : ''}
        </p>
        {event.meetingPoint && <p>Meeting point: {event.meetingPoint}</p>}
      </div>

      <div className={`mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] ${statusTextClass}`}>
        <span>{event.status === 'Registration Open' ? 'View & Register' : 'View Edition'}</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
