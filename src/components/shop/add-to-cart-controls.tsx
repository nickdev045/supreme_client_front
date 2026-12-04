"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Loader2, ShoppingCartPlus } from "lucide-react";

import { addToCartAction } from "@/app/(portal)/shop/cart/actions";
import { QuantityStepper, maxOrderQuantity } from "@/components/shop/quantity-stepper";
import type { StoreProductPresentation } from "@/lib/api/types";
import { formatMoney, hasSellablePrice } from "@/lib/format-money";

type AddToCartControlsProps = {
  productId: string;
  stock: number;
  available: boolean;
  presentation?: StoreProductPresentation;
  showPrice?: boolean;
  basePrice?: number;
  baseListPrice?: number;
  unit?: string;
  inCartQuantity?: number;
  inCartBaseUnits?: number;
  layout?: "stack" | "row";
};

export function AddToCartControls({
  productId,
  stock,
  available,
  presentation,
  showPrice = true,
  basePrice,
  baseListPrice,
  unit,
  inCartQuantity = 0,
  inCartBaseUnits = 0,
  layout = "stack",
}: AddToCartControlsProps) {
  const t = useTranslations("Shop");
  const router = useRouter();
  const alreadyInCart = inCartQuantity > 0;
  const presentationId = presentation?.id;
  const rawFactor = Number(presentation?.base_quantity ?? 1);
  const factor = Number.isFinite(rawFactor) && rawFactor > 0 ? rawFactor : 1;
  const availableBaseUnits = Math.max(0, stock - inCartBaseUnits);
  const remaining = maxOrderQuantity(Math.floor(availableBaseUnits / factor));
  const price = presentation?.price ?? basePrice ?? 0;
  const listPrice = presentation?.list_price ?? baseListPrice;
  const selectedHasPrice = hasSellablePrice(price);
  const unitLabel = presentation?.name ?? unit ?? "";
  const canAdd = selectedHasPrice && available && remaining >= 1;
  const [previousPresentationId, setPreviousPresentationId] = useState(presentationId);
  const [quantity, setQuantity] = useState(1);
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    presentationId: string | null | undefined;
    status: "added" | "error" | "noPrice";
  } | null>(null);
  const status = feedback?.presentationId === presentationId ? feedback?.status : undefined;
  const orderQuantity = Math.min(quantity, remaining);
  const rowLayout = layout === "row";

  if (previousPresentationId !== presentationId) {
    setPreviousPresentationId(presentationId);
    setQuantity(1);
    setFeedback(null);
  }

  function onAdd() {
    if (!canAdd || pending) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await addToCartAction(productId, orderQuantity, presentationId);
      if (!result.ok) {
        setFeedback({ presentationId, status: result.error === "noPrice" ? "noPrice" : "error" });
        return;
      }
      setFeedback({ presentationId, status: "added" });

      window.dispatchEvent(new CustomEvent("product-added"));

      router.refresh();
    });
  }

  return (
    <div className={rowLayout ? "space-y-4" : "space-y-2"}>
      {showPrice ? (
        <p
          aria-live={rowLayout ? "polite" : undefined}
          className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 font-bold text-[var(--navy)] ${
            rowLayout ? "text-3xl leading-tight tracking-tight tabular-nums sm:text-4xl" : "text-lg"
          }`}
        >
          <span className="min-w-0 wrap-break-word">{formatMoney(price)}</span>
          {unitLabel ? (
            <span className="min-w-0 text-sm font-normal tracking-normal wrap-break-word text-[var(--text-muted)]">/ {unitLabel}</span>
          ) : null}
          {listPrice != null && listPrice > price ? (
            <span className="text-sm font-normal tracking-normal text-[var(--text-muted)] line-through">
              {formatMoney(listPrice)}
            </span>
          ) : null}
        </p>
      ) : null}

      {alreadyInCart ? (
        <p className="m-0 text-[0.8rem] font-semibold text-[var(--leaf)]">
          {t("cartPage.inCart", { count: inCartQuantity })}
        </p>
      ) : null}

      {canAdd ? (
        <div className={rowLayout ? "flex flex-wrap items-center gap-3" : "space-y-2"}>
          <QuantityStepper
            value={orderQuantity}
            min={1}
            max={remaining}
            disabled={pending}
            fullWidth={!rowLayout}
            compact={!rowLayout}
            onChange={(next) => {
              setFeedback(null);
              setQuantity(next);
            }}
            decreaseLabel={t("cartPage.decrease")}
            increaseLabel={t("cartPage.increase")}
          />
          <button
            type="button"
            disabled={pending}
            onClick={onAdd}
            className={`inline-flex items-center justify-center gap-2 rounded-[10px] bg-[var(--navy)] text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--navy)]/50 disabled:pointer-events-none disabled:opacity-50 ${
              rowLayout ? "min-h-11 min-w-0 flex-[1_1_11rem] px-4 py-2 wrap-break-word" : "h-11 w-full px-6"
            }`}
          >
            {pending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span className="sr-only">{t("cartPage.adding")}</span>
              </>
            ) : (
              <>
                <span>
                  {status === "added"
                    ? t("cartPage.added")
                    : t(rowLayout ? "productPage.addToCart" : "cartPage.add")}
                </span>
                <ShoppingCartPlus
                  className={rowLayout ? "order-first size-4 shrink-0" : "size-4 shrink-0"}
                  aria-hidden="true"
                />
              </>
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-zinc-200 px-6 text-sm font-semibold text-zinc-500 cursor-not-allowed dark:bg-zinc-800 dark:text-zinc-400"
          disabled
        >
          {t(selectedHasPrice ? "cartPage.outOfStock" : "cartPage.noPrice")}
        </button>
      )}

      {status === "error" || status === "noPrice" ? (
        <p className="m-0 text-[0.75rem] text-[var(--tomato)]" role="alert">
          {t(status === "noPrice" ? "cartPage.errors.noPrice" : "cartPage.errors.stock")}
        </p>
      ) : null}
    </div>
  );
} 
