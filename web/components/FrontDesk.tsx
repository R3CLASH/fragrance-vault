'use client';

import { useEffect, useState } from 'react';
import type { Global } from '@/lib/strapi';

// weekday and hour in Sri Lanka, whatever the visitor's own clock says
function colombo() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), hour: +get('hour') + +get('minute') / 60 };
}

/** The contact hero's panel: whether the vault is answering right now, its hours, and the two quickest ways in. */
export default function FrontDesk({ g }: { g: Global }) {
  const [open, setOpen] = useState<boolean | null>(null); // unknown until the browser can read the clock
  useEffect(() => {
    const check = () => { const { day, hour } = colombo(); setOpen(g.hours.some((h) => h.open.includes(day) && hour >= h.from && hour < h.to)); };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, [g.hours]);

  const wa = g.whatsapp ? `https://wa.me/${g.whatsapp.replace(/\D/g, '')}` : null;
  return (
    <div className="desk-card">
      <div className={`desk-status${open ? ' on' : ''}`} aria-live="polite">
        <i aria-hidden="true" />
        {open === null ? 'Opening hours' : open ? 'Open now · we reply fast' : 'Closed now · leave a message'}
      </div>
      <dl className="desk-hours">
        {g.hours.map((h) => (<div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>))}
      </dl>
      <div className="desk-ways">
        {wa ? <a className="btn btn-gold" href={wa} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a> : null}
        {g.contactPhone ? <a className="btn" href={`tel:${g.contactPhone.replace(/[^\d+]/g, '')}`}>Call {g.contactPhone}</a> : null}
      </div>
    </div>
  );
}
