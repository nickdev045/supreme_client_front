"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ArrowLeft, Check, Package } from "lucide-react";

import { AddToCartControls } from "@/components/shop/add-to-cart-controls";
import { FavouriteToggle } from "@/components/shop/favourite-toggle";
import { ProductImageGallery } from "@/components/shop/product-image-gallery";
import type { StoreCatalogDetail } from "@/lib/api/types";
import { formatClassificationLabel } from "@/lib/shop-query";

type ProductDetailProps = {
  product: StoreCatalogDetail;
  inCartQuantity?: number;
  inCartBaseUnits?: number;
  favouriteId?: number | null;
};

export function ProductDetail({
  product,
  inCartQuantity = 0,
  inCartBaseUnits = 0,
  favouriteId = null,
}: ProductDetailProps) {
  const t = useTranslations("Shop");
  const format = useFormatter();
  const presentationGroup = useId();
  const presentations = product.presentations ?? [];
  const basePresentation = presentations.find((option) => option.is_base) ?? presentations[0];
  const [presentationId, setPresentationId] = useState(basePresentation?.id);
  const presentation = presentations.find((option) => option.id === presentationId) ?? basePresentation;
  const primaryImage = product.images[0] || product.image;
  const presentationImage = presentation?.image?.trim();
  const featuredImage = presentationImage || primaryImage;
  const galleryImages = featuredImage
    ? [...new Set([featuredImage, ...product.images])]
    : product.images;
  const galleryName = presentationImage && presentation
    ? `${product.name} · ${presentation.name}`
    : product.name;
  const available = product.stock_status === "in_stock";
  const classification = formatClassificationLabel(product.category, product.subcategory);
  const description = product.description.trim();

  return (
    <section className="mx-auto w-full max-w-xl space-y-3 pb-6 md:max-w-7xl md:space-y-4">
      <Link
        href="/shop"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-white px-3.5 text-sm font-semibold text-[var(--navy)] transition-colors hover:bg-[var(--shop-surface)] hover:text-[var(--navy-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)]"
      >
        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
        {t("productPage.back")}
      </Link>

      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border)] bg-white shadow-[var(--shadow)] md:grid-cols-2 md:grid-rows-[auto_1fr]">
        <header className="min-w-0 space-y-3 px-4 pt-5 pb-4 sm:px-6 md:col-start-2 md:row-start-1 md:pt-6 lg:px-8 lg:pt-8">
          {classification ? (
            <p className="text-sm font-medium wrap-break-word text-[var(--text-muted)]">
              {classification}
            </p>
          ) : null}
          <h1 className="text-2xl leading-tight font-bold tracking-tight wrap-break-word text-[var(--navy)] sm:text-3xl lg:text-4xl">
            {product.name}
          </h1>
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
            available
              ? "bg-[var(--leaf)]/10 text-[var(--leaf)]"
              : "bg-[var(--shop-surface)] text-[var(--text-muted)]"
          }`}>
            <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            {available
              ? t("productPage.availableQuantity", { count: product.stock })
              : t("stock.out_of_stock")}
          </span>
        </header>

        <div className="min-w-0 space-y-5 px-4 pb-5 sm:px-6 md:col-start-1 md:row-span-2 md:row-start-1 md:border-r md:border-[var(--border)] md:bg-[var(--shop-surface)]/60 md:p-6 lg:space-y-6 lg:p-8">
          <ProductImageGallery
            key={presentation?.id ?? "base"}
            images={galleryImages}
            name={galleryName}
          />

          {presentations.length > 0 ? (
            <fieldset className="min-w-0">
              <legend className="mb-3 text-base font-semibold text-[var(--navy)] sm:text-lg">
                {t("productPage.presentations")}
              </legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-2 lg:grid-cols-3">
                {presentations.map((option) => {
                  const image = option.image?.trim() || (option.is_base ? primaryImage : null);

                  return (
                    <label key={option.id ?? "base"} className="relative min-w-0 cursor-pointer">
                      <input
                        type="radio"
                        name={presentationGroup}
                        checked={option === presentation}
                        onChange={() => setPresentationId(option.id)}
                        className="peer sr-only"
                      />
                      <span className="flex h-full min-w-0 flex-col gap-1 rounded-xl border border-[var(--border)] bg-white p-2 text-sm transition-colors hover:border-[var(--navy-hover)] peer-checked:border-[var(--navy)] peer-checked:bg-[var(--navy)]/5 peer-checked:ring-1 peer-checked:ring-[var(--navy)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--navy)] sm:p-2.5">
                        <span className="relative mb-1 flex h-20 items-center justify-center overflow-hidden rounded-lg bg-white sm:h-24">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element -- Product image hosts vary by upload/CDN config.
                            <img src={image} alt="" loading="lazy" className="h-full w-full object-contain p-1.5" />
                          ) : (
                            <Package className="size-7 text-[var(--text-muted)]" aria-hidden="true" />
                          )}
                        </span>
                        <span className="px-0.5 text-sm leading-snug font-semibold wrap-break-word text-[var(--navy)]">{option.name}</span>
                        <span className="mt-auto px-0.5 text-xs wrap-break-word text-[var(--text-muted)]">
                          {format.number(option.base_quantity)} × {product.unit}
                        </span>
                      </span>
                      <span className="pointer-events-none absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-[var(--navy)] text-white opacity-0 transition-opacity peer-checked:opacity-100 sm:top-2.5 sm:right-2.5" aria-hidden="true">
                        <Check className="size-3.5" />
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : null}
        </div>

        <div className="min-w-0 space-y-5 px-4 pb-5 sm:px-6 sm:pb-6 md:col-start-2 md:row-start-2 lg:space-y-6 lg:px-8 lg:pb-8">
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--shop-surface)]/50 p-3.5 sm:p-5">
            <AddToCartControls
              key={`${product.id}-${inCartQuantity}`}
              productId={product.id}
              stock={product.stock}
              available={available}
              presentation={presentation}
              basePrice={product.price}
              baseListPrice={product.list_price}
              unit={product.unit}
              inCartQuantity={inCartQuantity}
              inCartBaseUnits={inCartBaseUnits}
              layout="row"
            />
            <FavouriteToggle productId={product.id} favouriteId={favouriteId} variant="detail" />
          </div>

          {description ? (
            <div className="space-y-2 border-t border-[var(--border)] pt-5">
              <h2 className="text-base font-semibold text-[var(--navy)]">
                {t("productPage.description")}
              </h2>
              <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-wrap text-[var(--text-muted)] sm:text-base">
                {description}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
