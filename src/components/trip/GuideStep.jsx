import React, { useMemo, useState } from 'react';
import { Check, Compass, Info, Languages } from 'lucide-react';
import { GUIDE_CATEGORIES } from '../../data/customTripCatalog.js';
import { formatINR } from '../../utils/format.js';

export function guideDaysBetween(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const s = new Date(startDate + 'T00:00:00');
  const e = new Date(endDate + 'T00:00:00');
  const diff = Math.round((e - s) / 86400000) + 1;
  return Math.max(1, diff);
}

export default function GuideStep({
  guides,
  destinationId,
  destinationName,
  guideSelection,
  setGuideSelection,
  isOptional = true,
  totalGuests = 2,
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const update = (patch) => setGuideSelection((prev) => ({ ...prev, ...patch }));

  // Strictly match guides serving the selected destination (enforced by backend RPC)
  const destGuides = useMemo(
    () => guides.filter((g) => g.destination_id === destinationId),
    [guides, destinationId]
  );
  const pool = destGuides;
  const filtered = useMemo(
    () =>
      pool.filter((g) => categoryFilter === 'All' || g.specialization === categoryFilter),
    [pool, categoryFilter]
  );

  const days = guideDaysBetween(guideSelection.start_date, guideSelection.end_date);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${
              isOptional ? 'bg-[#EEF3EF] text-[#134E4A]' : 'bg-[#0B2E33] text-white'
            }`}
          >
            {isOptional ? 'Optional Add-On' : 'Standalone Service'}
          </span>
          <h2 className="text-2xl font-bold text-[#0B2E33]">Local Tour Guide</h2>
          <p className="text-sm text-[#55615E] mt-1">
            Add a local guide for sightseeing, culture, nature walks, or trekking support.
          </p>
        </div>

        {isOptional && (
          <label className="inline-flex items-center gap-2.5 rounded-full border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#0B2E33] cursor-pointer">
            <input
              type="checkbox"
              checked={guideSelection.included}
              onChange={(e) => update({ included: e.target.checked })}
              className="accent-[#42AF90] w-4 h-4"
            />
            Add Tour Guide
          </label>
        )}
      </div>

      {!guideSelection.included && isOptional ? (
        <div className="rounded-3xl border border-dashed border-[#E4E6E1] bg-[#FAF9F5] p-8 text-center space-y-2">
          <Compass className="w-8 h-8 text-[#42AF90] mx-auto" strokeWidth={1.5} />
          <p className="font-semibold text-[#0B2E33]">No tour guide selected</p>
          <p className="text-xs text-[#55615E] max-w-sm mx-auto">
            Continue without a guide, or toggle “Add Tour Guide” above to browse sample local guide
            profiles for {destinationName || 'your destination'}.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              Guide profiles below are demonstration sample entries. Availability and final fees are
              confirmed by our team after your request.
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {GUIDE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#0B2E33] text-white'
                    : 'bg-white border border-[#E4E6E1] text-[#55615E] hover:border-[#42AF90]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E6E1] bg-[#FAF9F5] p-6 text-center text-sm text-[#55615E]">
              No active guides match this filter for {destinationName || 'this destination'}.
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((g) => {
              const chosen = guideSelection.guide?.id === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    update({
                      guide: g,
                      guide_language: guideSelection.guide_language || g.languages?.[0] || 'Hindi',
                    })
                  }
                  className={`p-5 rounded-3xl border text-left transition-all cursor-pointer ${
                    chosen
                      ? 'border-[#42AF90] bg-[#EEF3EF]/55 ring-2 ring-[#42AF90]/20'
                      : 'border-[#E4E6E1] bg-white hover:border-[#42AF90]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#0B2E33] inline-flex items-center gap-1.5">
                        {chosen && <Check className="w-4 h-4 text-[#42AF90]" strokeWidth={3} />}
                        {g.name}
                      </p>
                      <span className="inline-block mt-1 rounded-full bg-[#FAF9F5] border border-[#E4E6E1] px-2.5 py-0.5 text-[11px] font-medium text-[#134E4A]">
                        {g.specialization}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#0B2E33]">
                        {formatINR(g.estimated_daily_rate)}
                      </p>
                      <p className="text-[10px] text-[#55615E]">est. / day</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#55615E] mt-2.5 leading-relaxed">
                    {g.experience_description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#55615E]">
                    <span className="inline-flex items-center gap-1">
                      <Languages className="w-3.5 h-3.5 text-[#42AF90]" />
                      {(g.languages || []).join(', ')}
                    </span>
                    <span className="text-amber-800 font-medium">{g.availability_label}</span>
                  </div>
                </button>
              );
            })}
          </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div>
              <label htmlFor="gd-start" className="block text-xs font-semibold mb-1.5">
                Start Date
              </label>
              <input
                id="gd-start"
                type="date"
                value={guideSelection.start_date}
                onChange={(e) => update({ start_date: e.target.value })}
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gd-end" className="block text-xs font-semibold mb-1.5">
                End Date ({days} {days === 1 ? 'day' : 'days'})
              </label>
              <input
                id="gd-end"
                type="date"
                value={guideSelection.end_date}
                onChange={(e) => update({ end_date: e.target.value })}
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gd-lang" className="block text-xs font-semibold mb-1.5">
                Preferred Language
              </label>
              <input
                id="gd-lang"
                value={guideSelection.guide_language}
                onChange={(e) => update({ guide_language: e.target.value })}
                placeholder="Hindi / English"
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gd-group" className="block text-xs font-semibold mb-1.5">
                Group Size
              </label>
              <input
                id="gd-group"
                type="number"
                min={1}
                max={50}
                value={guideSelection.group_size || totalGuests}
                onChange={(e) => update({ group_size: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="gd-activities" className="block text-xs font-semibold mb-1.5">
                Preferred Activities (optional)
              </label>
              <input
                id="gd-activities"
                value={guideSelection.preferred_activities}
                onChange={(e) => update({ preferred_activities: e.target.value })}
                placeholder="Temples, cafés, easy forest hikes..."
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="gd-notes" className="block text-xs font-semibold mb-1.5">
                Special Requirements (optional)
              </label>
              <input
                id="gd-notes"
                value={guideSelection.special_requirements}
                onChange={(e) => update({ special_requirements: e.target.value })}
                placeholder="Senior pacing, photography stops..."
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
