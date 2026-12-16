import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Play } from 'lucide-react';
import { designs, type Design } from './designs';

function DesignCard({ design }: { design: Design }) {
  const { pathname, search } = useLocation();
  const from = pathname + search + (pathname === '/' ? '#collection' : '');
  return (
    <article className="cc-tile">
      <Link state={{ from }} to={'/templates/' + design.slug}>
        <div className="cc-photo"><img src={design.image} alt="" loading="lazy" /></div>
        <div className="cc-caption">
          <div><p className="cc-label">{design.occasion}</p><h3>{design.name}</h3></div>
          <ArrowUpRight />
        </div>
      </Link>
      <div className="cc-tile-links">
        <Link to={'/demo/' + design.slug} aria-label={'View live demo of ' + design.name}>View live demo</Link>
        <Link to={'/inquire?design=' + design.slug} aria-label={'Inquire about ' + design.name}>Inquire</Link>
      </div>
    </article>
  );
}

type CollectionProps = { featured?: boolean; occasion?: string };

export function Collection({ featured = false, occasion }: CollectionProps) {
  const [params, update] = useSearchParams();
  const selected = occasion || params.get('occasion');
  const style = params.get('style');
  const color = params.get('color');
  const visible = designs.filter(item =>
    (!selected || selected === item.occasion) &&
    (!style || style === item.style) &&
    (!color || color === item.palette)
  );

  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    update(next, { replace: true, preventScrollReset: true });
  }

  const filters = ['', ...new Set(designs.map(item => item.occasion))];
  return (
    <section className="cc-width cc-collection" id="collection" aria-label="Invitation templates">
      <div className="cc-collection-top">
        {featured ? <h2>The <em>Collection</em></h2> : <h1>Invitation templates</h1>}
        <div className="cc-filters" role="group" aria-label="Filter templates by occasion">
          {filters.map(label => featured ? (
            <button key={label} aria-pressed={label === (selected || '')}
              onClick={() => change('occasion', label)}>{label || 'All'}</button>
          ) : (
            <Link key={label} to={label ? '/templates/' + label.toLowerCase() : '/templates'}
              aria-current={label === (selected || '') ? 'page' : undefined}>{label || 'All'}</Link>
          ))}
        </div>
      </div>
      {!featured && (
        <div className="cc-refine">
          <label>Style
            <select value={style || ''} onChange={e => change('style', e.target.value)}>
              <option value="">Any style</option>
              {[...new Set(designs.map(item => item.style))].map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>Color
            <select value={color || ''} onChange={e => change('color', e.target.value)}>
              <option value="">Any color</option>
              {[...new Set(designs.map(item => item.palette))].map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          {(selected || color || style) && <Link className="cc-link" to="/templates">Reset filters</Link>}
        </div>
      )}
      <div className="cc-gallery" aria-live="polite">
        {visible.map(item => <DesignCard key={item.slug} design={item} />)}
        {!visible.length && <p>No designs match these filters. <Link to="/templates">Show all designs</Link></p>}
      </div>
      {featured && <Link className="cc-link cc-all" to="/templates">Browse all templates <ArrowRight /></Link>}
    </section>
  );
}

export function Details({ design }: { design: Design }) {
  const { state } = useLocation();
  const [params] = useSearchParams();
  const showCard = params.get('view') === 'card';
  return (
    <article className="cc-width cc-details cc-section">
      <div>
        <div className={'cc-detail-image' + (showCard ? ' cc-card-view' : '')} style={{ background: design.paper }}>
          <img src={showCard ? design.card : design.image} alt={design.name + (showCard ? ' sample card' : ' stationery suite')} />
        </div>
        <div className="cc-filters" aria-label="Preview format">
          <Link to="." replace preventScrollReset state={state} aria-current={!showCard ? 'page' : undefined}>Styled preview</Link>
          <Link to="?view=card" replace preventScrollReset state={state} aria-current={showCard ? 'page' : undefined}>Card only</Link>
        </div>
      </div>
      <div className="cc-detail-copy">
        <Link className="cc-link" to={state?.from || '/templates'}><ArrowLeft /> Collection</Link>
        <p className="cc-label">{design.occasion} · {design.style}</p>
        <h1>{design.name}</h1>
        <p>{design.description}</p>
        <div className="cc-palette">
          {[design.color, design.accent, design.paper].map(color => <span key={color} style={{ background: color }} />)}
          {design.palette}
        </div>
        <p>Try the sample RSVP, see the headcount change and save the matching card.</p>
        <div className="cc-actions">
          <Link className="cc-button" to={'/demo/' + design.slug}><Play /> View live demo</Link>
          <Link className="cc-button cc-outline" to={'/inquire?design=' + design.slug}>Inquire <ArrowUpRight /></Link>
        </div>
        <a className="cc-link" href={design.card} download><Download /> Download sample card</a>
      </div>
    </article>
  );
}
