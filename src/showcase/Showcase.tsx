import { lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Menu, Play, X } from 'lucide-react';
import { Collection, Details } from './Collection';
import { designs, findDesign } from './designs';
import { FAQ, Inclusions, Inquiry, Privacy, Process } from './Information';
import './showcase.css';

const Demo = lazy(() => import('./Demo'));

const navigation = [
  ['/templates', 'Templates'],
  ['/inclusions', 'Inclusions'],
  ['/how-it-works', 'How it works'],
  ['/faq', 'FAQ'],
];

function Wordmark() {
  return <Link className="cc-brand" to="/" aria-label="Chère Carte home">Chère <i>Carte</i></Link>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="cc-header" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="cc-width">
        <Wordmark />
        <button className="cc-menu" ref={toggle} aria-label={open ? 'Close menu' : 'Open menu'}
          aria-controls="main-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={open ? 'is-open' : ''} aria-label="Main navigation">
          {navigation.map(([url, label]) => (
            <NavLink key={url} to={url} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
        </nav>
        <Link className="cc-button cc-outline" to="/inquire">Inquire <ArrowUpRight /></Link>
      </div>
    </header>
  );
}

function Layout() {
  return (
    <div className="cc">
      <a className="cc-skip" href="#content">Skip to content</a>
      <Header />
      <main id="content" tabIndex={-1}><Outlet /></main>
      <footer className="cc-footer">
        <div className="cc-width">
          <Wordmark />
          <nav aria-label="Footer">
            <Link to="/templates">Templates</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/inquire">Inquire <ArrowUpRight /></Link>
          </nav>
          <small>© {new Date().getFullYear()} Chère Carte</small>
        </div>
      </footer>
    </div>
  );
}

function Home() {
  return (
    <>
      <section className="cc-hero">
        <img src="/collection/anniversary-suite.webp" fetchPriority="high"
          alt="Elena and Mateo’s anniversary invitation on a phone beside the matching rose-printed card" />
        <div className="cc-width">
          <div className="cc-copy">
            <p className="cc-label">Digital invitation studio</p>
            <h1>Invitations worth<br /><em>keeping.</em></h1>
            <p>Personalized invitation websites with online RSVP, live guest counts and matching digital cards.</p>
            <div className="cc-actions">
              <a className="cc-button" href="#collection">Explore templates <ArrowDown /></a>
              <Link className="cc-link" to="/demo/toujours"><Play /> View live demo</Link>
            </div>
          </div>
        </div>
      </section>
      <Collection featured />
      <Inclusions compact />
      <Process compact />
      <FAQ compact />
    </>
  );
}

function NotFound() {
  return (
    <div className="cc cc-width cc-section">
      <h1>Page unavailable</h1>
      <Link className="cc-link" to="/templates">Browse the collection <ArrowUpRight /></Link>
    </div>
  );
}

function TemplateRoute({ demo = false }: { demo?: boolean }) {
  const { slug } = useParams();
  const design = findDesign(slug);
  if (design) return demo ? <Demo key={slug} design={design} /> : <Details design={design} />;
  const occasion = designs.find(item => item.occasion.toLowerCase() === slug)?.occasion;
  return occasion && !demo ? <Collection occasion={occasion} /> : <NotFound />;
}

export default function Showcase() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    const slug = pathname.split('/')[2];
    const title = findDesign(slug)?.name ?? navigation.find(([url]) => url === pathname)?.[1];
    const label = title ?? (pathname === '/' ? 'Digital Invitation Studio' : decodeLabel(pathname));
    document.title = label + ' — Chère Carte';
    // Query-only filter changes should leave the gallery in view.
    const hash = window.location.hash.slice(1);
    const target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route path="/demo/:slug" element={<TemplateRoute demo />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/templates" element={<Collection />} />
        <Route path="/templates/:slug" element={<TemplateRoute />} />
        <Route path="/inclusions" element={<Inclusions />} />
        <Route path="/how-it-works" element={<Process />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/inquire" element={<Inquiry />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function decodeLabel(path: string) {
  const name = path.split('/').filter(Boolean).pop() || 'Home';
  return name.charAt(0).toUpperCase() + name.slice(1).replaceAll('-', ' ');
}
