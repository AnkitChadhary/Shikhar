import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/faqs.js';

export default function FaqSection({
  items = FAQS,
  heading = 'Frequently asked questions',
  subtitle = 'Clear answers about booking, pricing, rescheduling, and planning your Himalayan trip.',
  id = 'faq',
}) {
  const [openId, setOpenId] = useState(items[0]?.id || null);

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
          Help &amp; Clarity
        </p>
        <h2
          id={`${id}-heading`}
          className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1 tracking-tight"
        >
          {heading}
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#55615E]">{subtitle}</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E4E6E1] divide-y divide-[#E4E6E1] px-5 sm:px-8">
        {items.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const btnId = `faq-btn-${item.id}`;
          return (
            <div key={item.id} className="py-4 sm:py-5">
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between gap-4 text-left font-semibold text-[#0B2E33] text-sm sm:text-base cursor-pointer py-1"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#42AF90] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                hidden={!isOpen}
                className="pt-2.5 text-sm text-[#55615E] leading-relaxed pr-6"
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
