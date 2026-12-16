import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CATEGORY_LABELS,
  INVITATION_TEMPLATES,
  THEME_PALETTES,
  TYPOGRAPHY_PAIRS,
} from '../data/templates';
import type { EventCategory, TemplateDefinition } from '../types';

interface TemplateGalleryProps {
  onSelectTemplate: (template: TemplateDefinition) => void;
  onOpenEvents: () => void;
  savedCount: number;
}

const FILTER_OPTIONS: Array<{ id: 'all' | EventCategory; label: string }> = [
  { id: 'all', label: 'All Templates' },
  { id: 'wedding', label: 'Weddings' },
  { id: 'birthday', label: 'Birthdays' },
  { id: 'debut', label: 'Debuts' },
  { id: 'corporate', label: 'Corporate' },
];

export function TemplateGallery({
  onSelectTemplate,
  onOpenEvents,
  savedCount,
}: TemplateGalleryProps) {
  const [filter, setFilter] = useState<'all' | EventCategory>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const filteredTemplates =
    filter === 'all'
      ? INVITATION_TEMPLATES
      : INVITATION_TEMPLATES.filter((t) => t.category === filter);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-14">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span>Atelier Carta</span>
              <span aria-hidden="true">·</span>
              <span>Invitation Website Studio</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight text-zinc-900 leading-[1.08] [text-wrap:balance]">
              Design living invitation websites with built-in RSVP tracking.
            </h1>
            <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
              Choose an editorial template tailored for weddings, milestone birthdays, debuts, or corporate gatherings. Customize typography, palettes, and schedules in real time, then share a single guest link.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onSelectTemplate(INVITATION_TEMPLATES[0])}
              className="px-5 py-2.5 text-sm font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Customize a Template</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {savedCount > 0 && (
              <button
                type="button"
                onClick={onOpenEvents}
                className="px-5 py-2.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open My Events ({savedCount})
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 relative">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/wedding_editorial_cover_1797429309291.jpg"
                alt="Courtyard wedding invitation editorial preview"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-zinc-500 text-sm">
                Villa Courtyard Editorial Showcase
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="text-xs text-white/80">
                Featured Template · Villa Courtyard
              </div>
              <div
                className="text-2xl font-medium mt-1"
                style={{ fontFamily: '"Cormorant Garamond", serif' }}
              >
                Clara & Julian · Sonoma Valley
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Capabilities Summary Row */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 border-y border-zinc-200 py-6">
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">4</div>
          <div className="text-xs text-zinc-500 mt-1">Event Categories</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">6</div>
          <div className="text-xs text-zinc-500 mt-1">Curated Templates</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">5</div>
          <div className="text-xs text-zinc-500 mt-1">Editorial Color Palettes</div>
        </div>
        <div>
          <div className="text-2xl font-semibold text-zinc-900 tabular-nums">Real-Time</div>
          <div className="text-xs text-zinc-500 mt-1">Guest RSVP & Seating Sync</div>
        </div>
      </section>

      {/* Curated Template Catalog */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
              Curated Invitation Templates
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Select any layout to customize copy, artwork, color palettes, and RSVP fields.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg self-start">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === opt.id
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredTemplates.map((template) => {
            const palette = THEME_PALETTES[template.themePalette];
            const typo = TYPOGRAPHY_PAIRS[template.typographyPair];

            return (
              <article
                key={template.id}
                className="group bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col transition-colors hover:border-zinc-300"
              >
                {/* Cover Preview */}
                <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 relative">
                  {template.coverImage ? (
                    <img
                      src={template.coverImage}
                      alt={template.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                      style={{ backgroundColor: palette.bg, color: palette.text }}
                    >
                      <span className="text-xs" style={{ color: palette.muted }}>
                        {CATEGORY_LABELS[template.category]} · Monograph
                      </span>
                      <span
                        className="text-2xl font-medium mt-2"
                        style={{ fontFamily: typo.displayFont }}
                      >
                        {template.defaults.title}
                      </span>
                    </div>
                  )}
                </div>

                {/* Metadata + Description (Zero-Pill Discipline) */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span>{CATEGORY_LABELS[template.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{palette.name}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900">
                      {template.name}
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {template.summary}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500 truncate">
                      {typo.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTemplate(template)}
                      className="px-3.5 py-2 text-xs font-medium bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
