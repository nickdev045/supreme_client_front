"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type ProductImageGalleryProps = {
  images: string[];
  name: string;
};

export function ProductImageGallery({ images, name }: ProductImageGalleryProps) {
  const t = useTranslations("Shop");
  const [selected, setSelected] = useState<string | null>(null);
  const current = selected && images.includes(selected) ? selected : (images[0] ?? null);

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="relative flex h-[clamp(11rem,57vw,19rem)] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-white md:h-[clamp(17rem,34vw,29rem)]">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element -- Product image hosts vary by upload/CDN config.
          <img src={current} alt={name} className="absolute inset-0 h-full w-full object-contain p-3 sm:p-5" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--shop-surface)] text-[var(--navy)]">
            <span className="grid size-16 place-items-center rounded-full bg-white text-2xl font-bold">
              {name.trim().charAt(0).toUpperCase() || "?"}
            </span>
          </div>
        )}
      </div>
      {current && images.length > 1 ? (
        <ul
          className="m-0 flex list-none flex-wrap justify-center gap-2 p-0"
          aria-label={t("productPage.gallery")}
        >
          {images.map((src, index) => (
            <li key={`${src}-${index}`}>
              <button
                type="button"
                aria-label={t("productPage.imageN", { n: index + 1 })}
                aria-pressed={src === current}
                className={[
                  "size-12 overflow-hidden rounded-lg border bg-white p-1 transition-colors hover:border-[var(--navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)] sm:size-14",
                  src === current
                    ? "border-[var(--navy)] ring-1 ring-[var(--navy)]"
                    : "border-[var(--border)]",
                ].join(" ")}
                onClick={() => setSelected(src)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="h-full w-full rounded-md object-contain" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
