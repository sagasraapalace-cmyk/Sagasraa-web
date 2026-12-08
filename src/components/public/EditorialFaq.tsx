"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import clsx from "clsx";

export interface FaqItem {
  question: string;
  answer: string;
}

interface EditorialFaqProps {
  eyebrow?: string;
  heading: string;
  items: FaqItem[];
}

/**
 * Hairline-divided luxury FAQ / House Etiquette accordion.
 */
export function EditorialFaq({
  eyebrow = "House Etiquette & Questions",
  heading,
  items,
}: EditorialFaqProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="section-padding border-t border-stone-300/60 bg-[#F9F6F0]">
      <div className="editorial-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-4 lg:col-span-4">
            <p className="eyebrow-luxury">{eyebrow}</p>
            <h2
              className="font-display font-medium leading-[1.08] tracking-[-0.02em] text-[#181615]"
              style={{ fontSize: "var(--h2)" }}
            >
              {heading}
            </h2>
          </div>

          <div className="border-y border-stone-300/60 divide-y divide-stone-300/60 lg:col-span-8">
            {items.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.question} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    suppressHydrationWarning
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-6 text-left"
                  >
                    <span className="font-display text-xl font-medium text-[#181615] sm:text-2xl">
                      {item.question}
                    </span>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-300/80 text-[#A68232]">
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={1.15} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={1.15} />
                      )}
                    </span>
                  </button>
                  <div
                    className={clsx(
                      "grid transition-all duration-300 ease-out",
                      isOpen ? "grid-rows-[1fr] pt-3 opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="prose-measure font-sans text-base leading-relaxed text-[#595247]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
