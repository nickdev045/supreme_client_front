"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import {
  addItemToStoreOrderAction,
  searchOrderAddableProductsAction,
} from "@/app/(portal)/shop/orders/actions";
import type { ActionScheduleStatus, StoreCatalogCard } from "@/lib/api/types";
import { formatMoney } from "@/lib/format-money";
import { resolveScheduleBannerText } from "@/lib/order-schedule";
import { Alert } from "@/components/ui/alert";
import { btn } from "@/components/ui/styles";

export function AddItemsToOrder({
  orderId,
  additionSchedule = null,
  timezone,
}: {
  orderId: string;
  additionSchedule?: ActionScheduleStatus | null;
  timezone?: string;
}) {
  const t = useTranslations("Shop");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<StoreCatalogCard[]>([]);
  const [product, setProduct] = useState<StoreCatalogCard | null>(null);
  const [presentationId, setPresentationId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [searchPending, startSearch] = useTransition();
  const [savePending, startSave] = useTransition();

  const presentations = product?.presentations ?? [];
  const presentation =
    presentations.find((item) => item.id === presentationId)
    ?? presentations.find((item) => item.is_base)
    ?? presentations[0];
  const maxQuantity = presentation?.available_quantity ?? product?.stock ?? 0;
  const selectedQuantity = Number(quantity);

  const errorMessage = useMemo(() => {
    if (!error) return null;
    return t(`orderPage.addItemErrors.${error}` as "orderPage.addItemErrors.generic");
  }, [error, t]);

  useEffect(() => {
    if (product) return;
    const term = query.trim();
    if (term.length < 2) {
      return;
    }

    const timer = window.setTimeout(() => {
      startSearch(async () => {
        const result = await searchOrderAddableProductsAction(term);
        if (!result.ok) {
          setError(result.error);
          setProducts([]);
          return;
        }
        setError(null);
        setProducts(result.products);
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [product, query]);

  function chooseProduct(next: StoreCatalogCard) {
    const nextPresentation = next.presentations?.find((item) => item.is_base)
      ?? next.presentations?.[0];
    setProduct(next);
    setPresentationId(nextPresentation?.id ?? null);
    setQuantity("1");
    setProducts([]);
    setQuery(next.name);
    setError(null);
  }

  function addProduct() {
    if (!product || !presentation || !Number.isInteger(selectedQuantity) || selectedQuantity < 1 || selectedQuantity > maxQuantity) {
      setError("quantity");
      return;
    }
    setError(null);
    startSave(async () => {
      const result = await addItemToStoreOrderAction(orderId, {
        productId: product.id,
        presentationId: presentation.id,
        quantity: selectedQuantity,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setProduct(null);
      setPresentationId(null);
      setQuantity("1");
      setQuery("");
      router.refresh();
    });
  }

  return (
    <section className="space-y-3 rounded-[14px] border border-[var(--border)] bg-[var(--shop-surface)] p-4 sm:p-5">
      <div>
        <h2 className="m-0 text-base font-bold text-[var(--navy)]">{t("orderPage.addItemsTitle")}</h2>
        <p className="mt-1 mb-0 text-sm text-[var(--text-muted)]">
          {t("orderPage.addItemsHint")}
        </p>
        {additionSchedule?.status === "ALLOW_WITH_NOTICE" ? (
          <Alert tone="warning" className="mt-2">
            {resolveScheduleBannerText(
              additionSchedule,
              t("orderPage.addItemsOutOfCoverage"),
              timezone,
            )}
          </Alert>
        ) : null}
      </div>
      <div className="relative">
        <label className="sr-only" htmlFor={`order-add-${orderId}`}>
          {t("orderPage.addItemsSearch")}
        </label>
        <input
          id={`order-add-${orderId}`}
          type="search"
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            setProduct(null);
            setPresentationId(null);
            if (value.trim().length < 2) {
              setProducts([]);
              setError(null);
            }
          }}
          placeholder={t("orderPage.addItemsSearch")}
          autoComplete="off"
          className="min-h-11 w-full rounded-[10px] border border-[var(--border)] bg-white px-3 text-sm"
        />
        {products.length > 0 ? (
          <ul className="absolute left-0 right-0 top-full z-10 mt-1 max-h-60 overflow-auto rounded-[10px] border border-[var(--border)] bg-white p-0 shadow-lg">
            {products.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-[var(--shop-surface)]"
                  onClick={() => chooseProduct(item)}
                >
                  <span>{item.name}</span>
                  <span className="shrink-0 font-semibold">{formatMoney(item.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {searchPending ? (
        <p className="m-0 text-sm text-[var(--text-muted)]">{t("orderPage.addItemsSearching")}</p>
      ) : null}
      {product && presentation ? (
        <div className="flex flex-wrap items-end gap-3">
          {presentations.length > 1 ? (
            <label className="min-w-40 flex-1 space-y-1 text-sm font-medium">
              <span>{t("productPage.presentations")}</span>
              <select
                value={presentation.id ?? ""}
                onChange={(event) => {
                  setPresentationId(event.target.value || null);
                  setQuantity("1");
                }}
                className="min-h-11 w-full rounded-[10px] border border-[var(--border)] bg-white px-3"
              >
                {presentations.map((item) => (
                  <option key={item.id ?? item.name} value={item.id ?? ""}>
                    {item.name} · {formatMoney(item.price)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p className="m-0 flex-1 text-sm font-semibold text-[var(--navy)]">
              {presentation.name} · {formatMoney(presentation.price)}
            </p>
          )}
          <label className="space-y-1 text-sm font-medium">
            <span>{t("orderPage.addItemsQuantity")}</span>
            <input
              type="number"
              min={1}
              max={maxQuantity}
              step={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="min-h-11 w-24 rounded-[10px] border border-[var(--border)] bg-white px-3"
            />
          </label>
          <button
            type="button"
            className={`${btn.primary} ${btn.sm}`}
            onClick={addProduct}
            disabled={savePending || maxQuantity < 1}
          >
            {savePending ? t("orderPage.addItemsSaving") : t("orderPage.addItemsSubmit")}
          </button>
        </div>
      ) : null}
      {errorMessage ? (
        <p className="m-0 text-sm text-[var(--tomato)]" role="alert">{errorMessage}</p>
      ) : null}
    </section>
  );
}
