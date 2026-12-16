import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowUpRight, Bird, CalendarPlus, Check, Cherry, ChevronDown,
  Download, MapPin, Minus, Plus, Rose,
} from 'lucide-react';
import type { Design } from './designs';
import './demo.css';

const celebrations = {
  'petit-ange': {
    Icon: Bird,
    invitation: 'Please join us for the christening of',
    welcome: 'With love and gratitude, we invite you to stand beside our family as we welcome our little one into the faith.',
    program: [['10 AM', 'Baptism'], ['10:45 AM', 'Family portraits'], ['11:30 AM', 'Lunch together']],
    attire: 'Sunday best in powder blue, ivory or sage. Please keep shoulders covered in the church.',
    swatches: ['#b3cde0', '#fffdf2', '#a9b7a0'],
    question: 'When should godparents arrive?',
    answer: 'Please meet the family by the church entrance at 9:30 AM for a short briefing.',
    note: 'A blessing for Lucas',
  },
  'one-sweet-day': {
    Icon: Cherry,
    invitation: 'Come celebrate with us',
    welcome: 'A whole year of firsts, from tiny smiles to wobbly steps. Come share a slice of birthday cake with our family!',
    program: [['3 PM', 'Playtime in the garden'], ['4 PM', 'Games and merienda'], ['5 PM', 'Cake and candles']],
    attire: 'Wear strawberry red, blush pink or butter yellow. Bring shoes made for playing on the grass.',
    swatches: ['#b03243', '#eeb5bf', '#ffe3a2'],
    question: 'Can we bring a stroller?',
    answer: 'Yes! There will be a space for strollers near the entrance and a quiet corner for little ones.',
    note: 'A birthday wish for Sofia',
  },
  toujours: {
    Icon: Rose,
    invitation: 'Celebrating twenty-five years of marriage',
    welcome: 'We met in 2000, married in 2002 and have filled our table with friends ever since. Join us for another evening together.',
    program: [['6 PM', 'Renewal of vows'], ['6:45 PM', 'Dinner and toasts'], ['8 PM', 'Our first dance, again']],
    attire: 'Come in cocktail attire. We love wine red, soft champagne and midnight blue.',
    swatches: ['#742237', '#e6ceb0', '#28374f'],
    question: 'May I share a memory of the couple?',
    answer: 'Please do! Leave a note with your reply or bring a favorite photo to the memory table.',
    note: 'A memory of Elena and Mateo',
  },
};

function Countdown({ start }: { start: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const minutes = Math.floor((Date.parse(start) - now) / 60_000);
  if (minutes < 1) return null;

  return (
    <p className="demo-countdown">
      {Math.floor(minutes / 1440)} days · {Math.floor(minutes / 60) % 24} hours · {minutes % 60} minutes to go
    </p>
  );
}

function calendarFile(design: Design) {
  const stamp = (ms: number) => new Date(ms).toISOString().split('.')[0].replace(/[-:]/g, '') + 'Z';
  const start = Date.parse(design.startsAt);
  const location = [design.venue, design.address].join(', ').replaceAll(',', '\\,');
  const event = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chere Carte//Invitation demo//EN',
    'BEGIN:VEVENT', `UID:${design.slug}@demo.example`, `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + 3 * 60 * 60 * 1000)}`,
    `SUMMARY:Sample • ${design.title} — ${design.occasion}`, `LOCATION:${location}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(event);
}

type Reply = {
  name: string;
  attending: boolean;
  adults: number;
  children: number;
};

function GuestCount({ label, minimum }: { label: string; minimum: number }) {
  const [count, setCount] = useState(minimum);
  return (
    <div className="demo-stepper">
      <label htmlFor={label}>{label}</label>
      <button type="button" aria-label={`Remove one from ${label}`} disabled={count === minimum}
        onClick={() => setCount(count - 1)}><Minus size={18} /></button>
      <output id={label}>{count}</output>
      <input type="hidden" name={label} value={count} />
      <button type="button" aria-label={`Add one to ${label}`} disabled={count === 10}
        onClick={() => setCount(count + 1)}><Plus size={18} /></button>
    </div>
  );
}

function SampleRsvp({ note }: { note: string }) {
  const [reply, setReply] = useState<Reply | null>(null);
  const [attending, setAttending] = useState(true);
  const [editing, setEditing] = useState(true);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const adults = 24 + (reply?.adults ?? 0);
  const children = 6 + (reply?.children ?? 0);

  useEffect(() => {
    if (!reply) return;
    const next = editing ? nameInput.current : confirmation.current;
    next?.focus({ preventScroll: true });
    document.getElementById('rsvp')?.scrollIntoView();
  }, [editing, reply]);

  function respond(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setReply({
      name: String(form.get('name')).trim(),
      attending,
      adults: attending ? Number(form.get('Adults')) : 0,
      children: attending ? Number(form.get('Children')) : 0,
    });
    setEditing(false);
  }

  return (
    <section className="demo-rsvp" id="rsvp" aria-labelledby="rsvp-heading">
      <div className="demo-grid">
        <div>
          <p className="demo-label">Sample RSVP</p>
          <h2 id="rsvp-heading">Will you join us?</h2>
          <p>Try a family reply using sample details. Everything resets when you leave. Emails stay off.</p>
          <div className="demo-tally" aria-live="polite" aria-atomic="true">
            <p className="demo-label">Host preview · Live headcount</p>
            <strong>{adults + children} confirmed guests</strong>
            <p>{adults} adults · {children} children</p>
          </div>
        </div>
        <form hidden={!editing} onSubmit={respond} autoComplete="off">
          <label>Full name
            <input type="text" name="name" ref={nameInput} defaultValue="Mia Reyes" maxLength={100}
              required pattern=".*\S.*" title="Enter a name with at least one visible character." />
          </label>
          <fieldset>
            <legend>Will you attend?</legend>
            <div className="demo-choices">
              <label><input type="radio" name="attending" checked={attending}
                onChange={() => setAttending(true)} /> Yes, gladly</label>
              <label><input type="radio" name="attending" checked={!attending}
                onChange={() => setAttending(false)} /> Can’t make it</label>
            </div>
          </fieldset>
          <fieldset hidden={!attending} disabled={!attending}>
            <legend>Guests attending, including you</legend>
            <GuestCount label="Adults" minimum={1} />
            <GuestCount label="Children" minimum={0} />
          </fieldset>
          <label>Email address (optional)
            <input type="email" placeholder="mia@example.com" maxLength={254} />
          </label>
          <label>{note} (optional)
            <textarea rows={2} maxLength={500} />
          </label>
          <button className="demo-button" type="submit">{reply ? 'Update sample RSVP' : 'Submit sample RSVP'}</button>
        </form>
        {!editing && reply && (
          <div className="demo-confirmation">
            <Check size={32} aria-hidden />
            <h3 tabIndex={-1} ref={confirmation}>Thank you, {reply.name}!</h3>
            <p>{reply.attending
              ? `Your family reply adds ${reply.adults + reply.children} to the sample headcount.`
              : 'We’ll miss you! Your reply adds zero guests to the sample headcount.'}</p>
            <button className="demo-link" onClick={() => setEditing(true)}>Edit response</button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Demo({ design }: { design: Design }) {
  const event = celebrations[design.slug as keyof typeof celebrations];
  const location = encodeURIComponent(`${design.venue}, ${design.address}`);
  const inquiry = `/inquire?design=${design.slug}`;
  return (
    <div className={`invite-demo demo-${design.slug}`}>
      <nav className="demo-nav" aria-label="Demo navigation">
        <Link to={`/templates/${design.slug}`}><ArrowLeft size={17} /> {design.name}</Link>
        <span>Invitation preview</span>
        <Link to={inquiry}>Inquire <ArrowUpRight size={17} /></Link>
      </nav>
      <main>
        <header className="demo-hero">
          <div className="demo-greeting">
            <div className="demo-flourish"><event.Icon size={34} strokeWidth={1.25} aria-hidden /></div>
            <p className="demo-label">{event.invitation}</p>
            <h1>{design.title}{design.slug === 'one-sweet-day' && <em>turns one!</em>}</h1>
            <p className="demo-date"><time dateTime={design.startsAt}>{design.date} · {design.time}</time></p>
            <p>{design.venue}</p>
            <a className="demo-button" href="#rsvp">RSVP</a>
            <Countdown start={design.startsAt} />
          </div>
          <div className="demo-art"><img src={design.image} alt={`${design.name} invitation stationery`} /></div>
        </header>
        <div className="demo-grid demo-details">
          <section>
            <h2>Join us</h2>
            <p>{event.welcome}</p>
            <p className="demo-place"><strong>{design.venue}</strong><br />{design.address}</p>
            <div className="demo-actions">
              <a className="demo-link" href={`https://www.google.com/maps/search/?api=1&query=${location}`}
                target="_blank" rel="noreferrer"><MapPin size={17} />Directions</a>
              <a className="demo-link" href={calendarFile(design)} download={`${design.slug}-sample.ics`}>
                <CalendarPlus size={17} />Add to calendar
              </a>
            </div>
          </section>
          <section>
            <h2>The program</h2>
            <ol>{event.program.map(([time, activity]) => (
              <li key={time}><span>{time}</span>{activity}</li>
            ))}</ol>
            <details>
              <summary>What should I wear?<ChevronDown size={19} /></summary>
              <p>{event.attire}</p>
              <div className="demo-swatches" aria-hidden>
                {event.swatches.map(color => <span key={color} style={{ background: color }} />)}
              </div>
            </details>
            <details>
              <summary>{event.question}<ChevronDown size={19} /></summary>
              <p>{event.answer}</p>
            </details>
          </section>
        </div>
        <SampleRsvp key={design.slug} note={event.note} />
      </main>
      <footer className="demo-footer">
        <p className="demo-label">{design.name} by Chère Carte</p>
        <Link className="demo-button" to={inquiry}>Inquire about this design <ArrowUpRight size={17} /></Link>
        <a className="demo-link" href={design.card} download={`${design.slug}-sample.png`}>
          <Download size={17} />Download sample card
        </a>
      </footer>
    </div>
  );
}
