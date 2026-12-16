import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Download } from 'lucide-react';
import { designs, findDesign } from './designs';

const features = [
  ['A website for your occasion', 'Share the date, countdown, directions, program and dress code in a single link.'],
  ['One reply for the family', 'Guests can respond for adults and children together, even without an email address.'],
  ['A live headcount', 'See the sample guest total change as you submit or edit a reply.'],
  ['A matching invitation card', 'Download a portrait card to share alongside your invitation link.'],
];

const steps = [
  ['Choose a design', 'Open a live demo and try it on your phone. Save the matching card to show your family.'],
  ['Send your details', 'Share your chosen design, occasion, date and venue with Chère Carte on Messenger.'],
  ['Review your invitation', 'Check the personalized preview, names and event details. Request changes directly with the studio.'],
  ['Share with guests', 'Once you approve, send your invitation link and matching card to your guests.'],
];

const questions = [
  ['Can my family RSVP together?', 'Yes. One person can enter the number of adults and children attending, including themselves. Try it in any live demo.'],
  ['Do guests need an email address?', 'An email address is optional. Guests can open the invitation and reply without creating an account.'],
  ['Will a demo RSVP reach a real host?', 'Demo replies only update the sample count on your screen. Close or refresh the demo to start over.'],
  ['Can I customize the design?', 'Yes. Send the design name and your ideas to the studio. We’ll review the wording, colors, photos and event details with you.'],
  ['How do I ask about pricing and availability?', 'Choose Inquire on a design and include your event date. The studio confirms the quote, timeline and payment details directly with you.'],
];

type SectionProps = { compact?: boolean };

export function Inclusions({ compact }: SectionProps) {
  const Heading = compact ? 'h2' : 'h1';
  return (
    <section className="cc-inclusions">
      <div className="cc-width cc-section cc-split">
        <div>
          <p className="cc-label">Inclusions</p>
          <Heading>One invitation,<br /><em>every detail.</em></Heading>
          <Link className="cc-link" to="/demo/petit-ange#rsvp">Try a family RSVP <ArrowRight /></Link>
        </div>
        <div className="cc-features">
          {features.map(([title, body]) => <div key={title}><h3>{title}</h3><p>{body}</p></div>)}
        </div>
      </div>
      {!compact && (
        <div className="cc-width cc-inclusion-extra">
          <h2>In the works</h2>
          <p>We’re preparing automated email reminders, a private guest dashboard, printable QR cards, a shared photo album and a digital guestbook for the same package.</p>
          <a className="cc-link" href={designs[0].card} download><Download /> Download a sample card</a>
        </div>
      )}
    </section>
  );
}

export function Process({ compact }: SectionProps) {
  const Heading = compact ? 'h2' : 'h1';
  return (
    <section className="cc-width cc-section cc-process">
      <Heading>How it <em>works</em></Heading>
      <ol>{steps.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
      {!compact && <Link className="cc-button" to="/templates">Find a design <ArrowRight /></Link>}
    </section>
  );
}

export function FAQ({ compact }: SectionProps) {
  const Heading = compact ? 'h2' : 'h1';
  return (
    <section className="cc-width cc-section cc-split cc-faq">
      <div>
        <Heading>Frequently asked<br /><em>questions</em></Heading>
        <Link className="cc-button" to="/inquire">Inquire <ArrowUpRight /></Link>
      </div>
      <div>
        {questions.map(([title, body]) => (
          <details key={title}>
            <summary>{title}<ChevronDown /></summary>
            <p>{body}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Inquiry() {
  const [params, update] = useSearchParams();
  const design = findDesign(params.get('design'));
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const messageBox = useRef<HTMLTextAreaElement>(null);
  const destination = import.meta.env.VITE_MESSENGER_URL?.trim();
  const contact = /^https:\/\/(?:m\.me|(?:www\.)?messenger\.com)\/[^\s]+$/i.test(destination ?? '')
    ? destination
    : null;
  const subject = design ? 'the ' + design.name + ' ' + design.occasion.toLowerCase() + ' invitation' : 'a personalized invitation';
  const when = date ? ' for ' + new Date(date + 'T00:00:00').toLocaleDateString('en-PH', { dateStyle: 'long' }) : '';
  const sample = design ? '\n\n' + window.location.origin + '/demo/' + design.slug : '';
  const message = 'Hi Chère Carte! I’m interested in ' + subject + when + '. Could you share your rates and availability?' + sample;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus('copied');
    } catch {
      messageBox.current?.focus();
      messageBox.current?.select();
      setStatus('manual');
    }
  }

  return (
    <section className="cc-width cc-section cc-inquiry">
      <img src={design?.image || designs[2].image} alt={design ? design.name + ' stationery' : 'Anniversary stationery'} />
      <div>
        <p className="cc-label">Inquire</p>
        <h1>Tell us about <em>your event.</em></h1>
        <div className="cc-inquiry-fields">
          <label>Invitation design
            <select value={design?.slug || ''} onChange={event => {
              update(event.target.value ? { design: event.target.value } : {}, { replace: true });
              setStatus('idle');
            }}>
              <option value="">Still deciding</option>
              {designs.map(item => <option key={item.slug} value={item.slug}>{item.name} · {item.occasion}</option>)}
            </select>
          </label>
          <label>Event date (optional)
            <input type="date" value={date} onChange={event => { setDate(event.target.value); setStatus('idle'); }} />
          </label>
        </div>
        <label>Your inquiry
          <textarea ref={messageBox} rows={5} readOnly value={message} />
        </label>
        <p>{contact
          ? 'Copy your message, then paste and send it in our Messenger chat.'
          : 'Copy this message for the person who shared the design. Messenger opens your inbox so you can choose the recipient, paste and send.'}</p>
        <div className="cc-actions">
          <button className="cc-button" onClick={copyMessage}>
            {status === 'copied' ? <><Check /> Copied</> : <><Copy /> Copy message</>}
          </button>
          <a className="cc-link" target="_blank" rel="noopener noreferrer" href={contact || 'https://www.messenger.com/'}>Open Messenger <ArrowUpRight /></a>
        </div>
        <p role="status">{status === 'manual' && 'Select Copy on your device to copy the highlighted text.'}</p>
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <article className="cc-width cc-section cc-privacy">
      <h1>Privacy</h1>
      <h2>Sample invitations</h2>
      <p>The demos use fictional celebrations. Your sample RSVP stays on this page and resets when you leave or refresh. The demo sends no emails. Use a made-up name when trying it.</p>
      <h2>Inquiries</h2>
      <p>The inquiry page prepares a message on your device. You choose what to send through Messenger. The studio uses details you share to respond and prepare your invitation.</p>
      <h2>Guest replies</h2>
      <p>On a published invitation, the studio stores your name, attendance, party size and any optional details you provide in Firebase to manage the event with the host. Anyone with a guest link can see the published event details. Share the link only with intended guests.</p>
      <h2>Corrections and removal</h2>
      <p>Contact your host or reply in your existing conversation with the studio to request a correction or removal. Include the invitation name so we can find the right event.</p>
    </article>
  );
}
