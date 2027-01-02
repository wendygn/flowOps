import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Input } from "@flowops/ui";
import { authClient } from "../lib/auth-client";
import { createBkl, createOrder, searchBkls } from "../modules/orders/api";
import { useDebouncedValue } from "../modules/orders/hooks/use-debounced-value";
import type {
  BklOption,
  CreateOrderInput,
  CreateOrderItemInput,
  CreateOrderResult,
  Unit,
  Urgency,
} from "../modules/orders/types";

export const Route = createFileRoute("/orders/new")({
  component: NewOrderPage,
});

type DraftItem = {
  key: string;
  itemName: string;
  brand: string;
  motorName: string;
  quantity: string;
  unit: Unit;
  urgency: Urgency;
  neededAt: string;
  notes: string;
  showNeededAt: boolean;
  showNotes: boolean;
};

type ItemErrors = {
  itemName?: string;
  quantity?: string;
};

type OrderErrors = {
  bkl?: string;
  neededAt?: string;
  items?: string;
};

const unitOptions: Unit[] = ["PCS", "DUS"];

const inputShellClass =
  "h-12 w-full rounded-xl border px-3.5 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:bg-white focus:ring-4";

const inputNormalClass = "border-slate-200 bg-slate-50/80 focus:border-sky-300 focus:ring-sky-100";

const inputErrorClass = "border-red-300 bg-red-50 focus:border-red-300 focus:ring-red-100";

function inputClass(hasError: boolean): string {
  if (hasError) {
    return `${inputShellClass} ${inputErrorClass}`;
  }

  return `${inputShellClass} ${inputNormalClass}`;
}

function NewOrderPage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <LoadingScreen />;
  }

  if (!session?.user) {
    return <SignInPrompt />;
  }

  return <OrderForm />;
}

function LoadingScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[linear-gradient(180deg,#eaf4ff_0%,#f7fbff_32%,#ffffff_70%)] px-6 text-center text-sm text-slate-500">
      Memuat…
    </div>
  );
}

function SignInPrompt() {
  return (
    <div className="flex min-h-dvh justify-center bg-[linear-gradient(180deg,#eaf4ff_0%,#f7fbff_32%,#ffffff_70%)]">
      <div className="flex min-h-dvh w-full max-w-2xl flex-col">
        <AppBar title="Order Baru" />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-slate-700 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/80">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Masuk dulu untuk membuat order</h1>
          <p className="max-w-xs text-sm leading-relaxed text-slate-500">
            Order yang kamu buat tercatat atas nama akun sales yang sedang masuk.
          </p>
          <Link
            to="/signin"
            className="mt-3 inline-flex h-12 items-center justify-center rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Masuk
          </Link>
        </main>
      </div>
    </div>
  );
}

function OrderForm() {
  const [bkl, setBkl] = useState<BklOption | null>(null);
  const [neededAt, setNeededAt] = useState("");
  const [items, setItems] = useState<DraftItem[]>([]);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [bklPickerOpen, setBklPickerOpen] = useState(false);
  const [orderErrors, setOrderErrors] = useState<OrderErrors>({});
  const [itemErrors, setItemErrors] = useState<Record<string, ItemErrors>>({});
  const [dismissedDuplicates, setDismissedDuplicates] = useState<Set<string>>(new Set());
  const [focusItemNameKey, setFocusItemNameKey] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<CreateOrderResult | null>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());

  if (createdOrder) {
    return (
      <SuccessScreen
        order={createdOrder}
        onReset={() => {
          setCreatedOrder(null);
          setBkl(null);
          setNeededAt("");
          setItems([]);
          setOpenKey(null);
          setOrderErrors({});
          setItemErrors({});
          setDismissedDuplicates(new Set());
          setSubmitError(null);
        }}
      />
    );
  }

  const urgentCount = items.filter((item) => item.urgency === "urgent").length;

  function clearItemError(key: string) {
    setItemErrors((prev) => {
      if (!(key in prev)) {
        return prev;
      }

      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function clearOrderError(field: keyof OrderErrors) {
    setOrderErrors((prev) => {
      if (!(field in prev)) {
        return prev;
      }

      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function addItem() {
    const key = crypto.randomUUID();
    const newItem: DraftItem = {
      key,
      itemName: "",
      brand: "",
      motorName: "",
      quantity: "",
      unit: "PCS",
      urgency: "normal",
      neededAt: "",
      notes: "",
      showNeededAt: false,
      showNotes: false,
    };

    setItems((prev) => [...prev, newItem]);
    setOpenKey(key);
    setFocusItemNameKey(key);
    clearOrderError("items");
  }

  function updateItem(key: string, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...patch } : item)));
    clearItemError(key);
  }

  function removeItem(key: string) {
    setItems((prev) => prev.filter((item) => item.key !== key));
    setItemErrors((prev) => {
      if (!(key in prev)) {
        return prev;
      }

      const next = { ...prev };
      delete next[key];
      return next;
    });

    if (openKey === key) {
      setOpenKey(null);
    }

    if (focusItemNameKey === key) {
      setFocusItemNameKey(null);
    }
  }

  function toggleOpen(key: string) {
    setOpenKey((prev) => {
      if (prev === key) {
        return null;
      }

      return key;
    });
  }

  function handleSelectBkl(option: BklOption) {
    setBkl(option);
    setBklPickerOpen(false);
    clearOrderError("bkl");
  }

  function dismissDuplicate(key: string) {
    setDismissedDuplicates((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }

  function mergeInto(targetKey: string, currentKey: string) {
    setItems((prev) => {
      const current = prev.find((item) => item.key === currentKey);
      const target = prev.find((item) => item.key === targetKey);

      if (!current || !target || current.unit !== target.unit) {
        return prev;
      }

      const targetQty = Number(target.quantity);
      const currentQty = Number(current.quantity);
      let mergedQuantity = target.quantity;

      if (Number.isFinite(targetQty) && Number.isFinite(currentQty)) {
        mergedQuantity = String(targetQty + currentQty);
      }

      let mergedUrgency: Urgency = target.urgency;

      if (target.urgency === "urgent" || current.urgency === "urgent") {
        mergedUrgency = "urgent";
      }

      return prev
        .filter((item) => item.key !== currentKey)
        .map((item) =>
          item.key === targetKey
            ? { ...item, quantity: mergedQuantity, urgency: mergedUrgency }
            : item,
        );
    });
    setOpenKey(targetKey);
    clearItemError(currentKey);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);

    const nextOrderErrors: OrderErrors = {};
    const nextItemErrors: Record<string, ItemErrors> = {};

    if (!bkl) {
      nextOrderErrors.bkl = "Pilih BKL terlebih dahulu.";
    }

    if (!neededAt.trim()) {
      nextOrderErrors.neededAt = "Isi waktu kebutuhan.";
    } else if (Number.isNaN(new Date(neededAt).getTime())) {
      nextOrderErrors.neededAt = "Waktu kebutuhan tidak valid.";
    }

    if (items.length === 0) {
      nextOrderErrors.items = "Tambahkan minimal satu item.";
    }

    for (const item of items) {
      const errors: ItemErrors = {};

      if (!item.itemName.trim()) {
        errors.itemName = "Nama barang wajib diisi.";
      }

      const quantity = Number(item.quantity);

      if (!item.quantity.trim() || !Number.isInteger(quantity) || quantity <= 0) {
        errors.quantity = "Jumlah harus lebih dari 0.";
      }

      if (Object.keys(errors).length > 0) {
        nextItemErrors[item.key] = errors;
      }
    }

    setOrderErrors(nextOrderErrors);
    setItemErrors(nextItemErrors);

    const firstErrorKey = items.find((item) => nextItemErrors[item.key])?.key;

    if (firstErrorKey) {
      setOpenKey(firstErrorKey);
      requestAnimationFrame(() => {
        itemRefs.current.get(firstErrorKey)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    }

    if (Object.keys(nextOrderErrors).length > 0) {
      if (!firstErrorKey) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      return;
    }

    if (Object.keys(nextItemErrors).length > 0 || !bkl) {
      return;
    }

    const payloadItems: CreateOrderItemInput[] = items.map((item) => ({
      itemName: item.itemName.trim(),
      brand: item.brand.trim() || null,
      motorName: item.motorName.trim() || null,
      quantity: Number(item.quantity),
      unit: item.unit,
      urgency: item.urgency,
      neededAt: item.neededAt ? new Date(item.neededAt).toISOString() : null,
      notes: item.notes.trim() || null,
    }));

    const payload: CreateOrderInput = {
      bklId: bkl.id,
      neededAt: new Date(neededAt).toISOString(),
      items: payloadItems,
    };

    setSaving(true);

    try {
      const result = await createOrder(payload);
      setCreatedOrder(result);
    } catch (error) {
      if (error instanceof Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Gagal menyimpan order. Coba lagi.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-dvh justify-center bg-[linear-gradient(180deg,#eaf4ff_0%,#f7fbff_28%,#ffffff_62%)] text-slate-900">
      <form
        onSubmit={onSubmit}
        className="flex min-h-dvh w-full max-w-2xl flex-col bg-white/30 sm:border-x sm:border-slate-200/60"
      >
        <AppBar title="Order Baru" meta={items.length > 0 ? `${items.length} item` : null} />

        <main className="flex flex-1 flex-col gap-4 px-3.5 pb-8 pt-4">
          {submitError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
            >
              <span aria-hidden="true">⚠</span>
              {submitError}
            </p>
          ) : null}

          <SectionLabel label="Data order" />

          <section className="rounded-2xl border border-slate-200/90 bg-white/85 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-xl">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                  BKL
                </span>
                <button
                  type="button"
                  onClick={() => setBklPickerOpen(true)}
                  aria-invalid={Boolean(orderErrors.bkl)}
                  className={`${inputClass(Boolean(orderErrors.bkl))} flex items-center justify-between text-left`}
                >
                  {bkl ? (
                    <span className="truncate">
                      <span className="font-semibold">{bkl.code}</span>
                      <span className="text-slate-300"> · </span>
                      <span>{bkl.name}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400">Pilih BKL…</span>
                  )}
                  <ChevronIcon className="ml-2 h-3 w-3 flex-none text-slate-400" />
                </button>
                {orderErrors.bkl ? (
                  <span className="text-xs font-medium text-red-600">{orderErrors.bkl}</span>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="order-needed-at"
                  className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500"
                >
                  Kebutuhan
                </label>
                <input
                  id="order-needed-at"
                  type="datetime-local"
                  value={neededAt}
                  aria-invalid={Boolean(orderErrors.neededAt)}
                  className={inputClass(Boolean(orderErrors.neededAt))}
                  onChange={(event) => {
                    setNeededAt(event.target.value);
                    clearOrderError("neededAt");
                  }}
                />
                {orderErrors.neededAt ? (
                  <span className="text-xs font-medium text-red-600">{orderErrors.neededAt}</span>
                ) : null}
              </div>
            </div>
          </section>

          <SectionLabel
            label="Item"
            meta={items.length > 0 ? `${items.length} item · ${urgentCount} urgent` : "0 item"}
          />

          {orderErrors.items ? (
            <p className="text-xs font-medium text-red-600">{orderErrors.items}</p>
          ) : null}

          {items.length === 0 ? (
            <section className="flex flex-col items-center gap-2.5 rounded-2xl border-[1.5px] border-dashed border-slate-200 bg-white/55 px-5 py-8 text-center text-slate-500">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-xl text-slate-400">
                ▤
              </div>
              <strong className="text-[15px] text-slate-700">Belum ada item</strong>
              <p className="max-w-[230px] text-[13px] leading-relaxed">
                Tambahkan barang yang perlu diproses gudang untuk order ini.
              </p>
              <button
                type="button"
                onClick={addItem}
                className="mt-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                <PlusIcon className="h-4 w-4" /> Tambah Item
              </button>
            </section>
          ) : (
            <div className="flex flex-col gap-2.5">
              {items.map((item, index) => {
                const errors = itemErrors[item.key] ?? {};
                const duplicate = findEarlierDuplicate(items, index);
                const showDuplicate = duplicate !== null && !dismissedDuplicates.has(item.key);
                const hasError = Object.keys(errors).length > 0;
                let warning: ReactNode = null;

                if (showDuplicate && duplicate) {
                  warning = (
                    <DuplicateWarning
                      duplicate={duplicate}
                      current={item}
                      targetIndex={items.indexOf(duplicate) + 1}
                      onMerge={() => mergeInto(duplicate.key, item.key)}
                      onKeep={() => dismissDuplicate(item.key)}
                    />
                  );
                }

                return (
                  <ItemCard
                    key={item.key}
                    item={item}
                    index={index}
                    open={openKey === item.key}
                    errors={errors}
                    hasError={hasError}
                    autoFocusItemName={focusItemNameKey === item.key}
                    warning={warning}
                    cardRef={(node) => {
                      if (node) {
                        itemRefs.current.set(item.key, node);
                      } else {
                        itemRefs.current.delete(item.key);
                      }
                    }}
                    onToggle={() => toggleOpen(item.key)}
                    onChange={(patch) => updateItem(item.key, patch)}
                    onRemove={() => removeItem(item.key)}
                  />
                );
              })}

              <button
                type="button"
                onClick={addItem}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-slate-300 bg-white/50 py-3.5 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-400 hover:bg-white"
              >
                <PlusIcon className="h-4 w-4 text-slate-500" /> Tambah Item
              </button>
            </div>
          )}
        </main>

        <footer className="sticky bottom-0 z-20 flex flex-none gap-2.5 border-t border-slate-200/80 bg-white/85 px-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-xl">
          <button
            type="button"
            onClick={addItem}
            className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <PlusIcon className="h-4 w-4" /> Tambah Item
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Menyimpan…" : "Simpan"}
          </button>
        </footer>
      </form>

      {bklPickerOpen ? (
        <BklPickerSheet
          selectedId={bkl?.id ?? null}
          onSelect={handleSelectBkl}
          onClose={() => setBklPickerOpen(false)}
        />
      ) : null}
    </div>
  );
}

function AppBar({ title, meta }: { title: string; meta?: string | null }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 flex-none items-center gap-3 border-b border-slate-200/70 bg-white/75 px-3.5 backdrop-blur-xl">
      <Link
        to="/"
        aria-label="Kembali"
        className="grid h-10 w-10 place-items-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
      </Link>
      <span className="font-semibold tracking-tight">{title}</span>
      {meta ? <span className="ml-auto text-xs font-medium text-slate-500">{meta}</span> : null}
    </header>
  );
}

function SectionLabel({ label, meta }: { label: string; meta?: string }) {
  return (
    <div className="flex items-center justify-between px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
      <span>{label}</span>
      {meta ? (
        <span className="text-xs font-semibold normal-case tracking-normal text-slate-500">
          {meta}
        </span>
      ) : null}
    </div>
  );
}

type ItemCardProps = {
  item: DraftItem;
  index: number;
  open: boolean;
  errors: ItemErrors;
  hasError: boolean;
  autoFocusItemName: boolean;
  warning?: ReactNode;
  cardRef: (node: HTMLDivElement | null) => void;
  onToggle: () => void;
  onChange: (patch: Partial<DraftItem>) => void;
  onRemove: () => void;
};

function ItemCard({
  item,
  index,
  open,
  errors,
  hasError,
  autoFocusItemName,
  warning,
  cardRef,
  onToggle,
  onChange,
  onRemove,
}: ItemCardProps) {
  const summary = itemSummary(item);
  const title = item.itemName.trim();
  const details = [item.brand.trim(), item.motorName.trim()].filter(Boolean).join(" · ");
  const hasTitle = title.length > 0;

  let summaryBadge: ReactNode;

  if (item.urgency === "urgent") {
    summaryBadge = (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">
        <span className="h-1.5 w-1.5 rounded-full bg-red-600" aria-hidden="true" />
        Urgent
      </span>
    );
  } else if (hasError || errors.quantity) {
    summaryBadge = <span className="font-semibold text-red-600">Perlu diperbaiki</span>;
  } else {
    summaryBadge = <span>Normal</span>;
  }

  const cardClass = hasError
    ? "overflow-hidden rounded-2xl border border-red-200 bg-white/90 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl"
    : "overflow-hidden rounded-2xl border border-slate-200/90 bg-white/85 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-xl";

  let indexClass = "bg-slate-100 text-slate-600";

  if (open) {
    indexClass = "bg-slate-900 text-white";
  } else if (hasError) {
    indexClass = "bg-red-100 text-red-700";
  }

  return (
    <div
      ref={cardRef}
      className={`${cardClass} ${open ? "shadow-[0_12px_32px_-18px_rgba(15,23,42,0.28)]" : ""}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-start gap-3 px-3.5 py-3 text-left"
      >
        <span
          className={`mt-0.5 grid h-6.5 w-6.5 flex-none place-items-center rounded-[9px] text-xs font-bold ${indexClass}`}
        >
          {index + 1}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`block truncate text-[15px] font-semibold leading-tight ${
              hasTitle ? "text-slate-900" : "text-slate-400"
            }`}
          >
            {hasTitle ? title : "Barang belum diisi"}
          </span>
          {details ? (
            <span className="mt-0.5 block truncate text-xs text-slate-400">{details}</span>
          ) : null}
          <span className="mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
            <span>{summary}</span>
            {summaryBadge}
          </span>
        </span>
        <ChevronIcon
          className={`mt-1.5 h-3 w-3 flex-none text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {warning ? <div className="border-t border-slate-200/80 px-3.5 py-3">{warning}</div> : null}

      {open ? (
        <div className="flex flex-col gap-3.5 border-t border-slate-200/80 px-3.5 pb-3.5 pt-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
              Barang
            </span>
            <input
              type="text"
              placeholder="Nama barang"
              value={item.itemName}
              autoFocus={autoFocusItemName}
              aria-invalid={Boolean(errors.itemName)}
              className={inputClass(Boolean(errors.itemName))}
              onChange={(event) => onChange({ itemName: event.target.value })}
            />
            {errors.itemName ? (
              <span className="text-xs font-medium text-red-600">{errors.itemName}</span>
            ) : null}
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                Merek
              </span>
              <input
                type="text"
                placeholder="Opsional"
                value={item.brand}
                className={inputClass(false)}
                onChange={(event) => onChange({ brand: event.target.value })}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                Nama motor
              </span>
              <input
                type="text"
                placeholder="Opsional"
                value={item.motorName}
                className={inputClass(false)}
                onChange={(event) => onChange({ motorName: event.target.value })}
              />
            </label>
          </div>

          <div className="grid grid-cols-[1.1fr_1fr] gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                Jumlah
              </span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="0"
                value={item.quantity}
                aria-invalid={Boolean(errors.quantity)}
                className={inputClass(Boolean(errors.quantity))}
                onChange={(event) => {
                  onChange({ quantity: event.target.value.replace(/[^0-9]/g, "") });
                }}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                Satuan
              </span>
              <span className="relative block">
                <select
                  value={item.unit}
                  className={`${inputClass(false)} appearance-none pr-8`}
                  onChange={(event) => {
                    const value: Unit = event.target.value === "DUS" ? "DUS" : "PCS";
                    onChange({ unit: value });
                  }}
                >
                  {unitOptions.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
                <ChevronIcon className="pointer-events-none absolute right-3.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
              </span>
            </label>
          </div>

          {errors.quantity ? (
            <span className="-mt-2 text-xs font-medium text-red-600">{errors.quantity}</span>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
              Urgensi
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => onChange({ urgency: "normal" })}
                className={
                  item.urgency === "normal"
                    ? "flex h-10 items-center justify-center rounded-[9px] bg-white text-sm font-semibold text-slate-900 shadow-sm"
                    : "flex h-10 items-center justify-center rounded-[9px] text-sm font-semibold text-slate-500"
                }
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onChange({ urgency: "urgent" })}
                className={
                  item.urgency === "urgent"
                    ? "flex h-10 items-center justify-center rounded-[9px] bg-red-600 text-sm font-semibold text-white shadow-[0_4px_10px_-4px_rgba(220,38,38,0.6)]"
                    : "flex h-10 items-center justify-center rounded-[9px] text-sm font-semibold text-slate-500"
                }
              >
                Urgent
              </button>
            </div>
          </div>

          <div className="border-t border-slate-200/70 pt-1">
            <button
              type="button"
              onClick={() => onChange({ showNeededAt: !item.showNeededAt })}
              className="flex h-11 w-full items-center gap-2 text-left text-sm text-slate-600"
            >
              <ChevronIcon
                className={`h-3 w-3 text-slate-400 transition-transform ${item.showNeededAt ? "" : "-rotate-90"}`}
              />
              Kebutuhan waktu
              {item.neededAt ? null : (
                <span className="ml-auto text-xs text-slate-400">ikut order</span>
              )}
            </button>
            {item.showNeededAt ? (
              <div className="flex flex-col gap-1.5 pb-2">
                <Input
                  type="datetime-local"
                  value={item.neededAt}
                  onChange={(event) => onChange({ neededAt: event.target.value })}
                />
                {item.neededAt ? (
                  <button
                    type="button"
                    onClick={() => onChange({ neededAt: "" })}
                    className="self-start text-xs font-medium text-slate-500 underline underline-offset-2"
                  >
                    Pakai waktu order
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="border-t border-slate-200/70 pt-1">
            <button
              type="button"
              onClick={() => onChange({ showNotes: !item.showNotes })}
              className="flex h-11 w-full items-center gap-2 text-left text-sm text-slate-600"
            >
              <ChevronIcon
                className={`h-3 w-3 text-slate-400 transition-transform ${item.showNotes ? "" : "-rotate-90"}`}
              />
              Catatan
              {item.notes.trim() ? (
                <span className="ml-auto max-w-[55%] truncate text-xs text-slate-400">
                  {item.notes.trim()}
                </span>
              ) : null}
            </button>
            {item.showNotes ? (
              <div className="pb-2">
                <Input
                  type="text"
                  placeholder="Catatan tambahan (opsional)"
                  value={item.notes}
                  onChange={(event) => onChange({ notes: event.target.value })}
                />
              </div>
            ) : null}
          </div>

          <div className="border-t border-slate-200/70 pt-1 text-center">
            <button
              type="button"
              onClick={onRemove}
              className="px-3.5 py-2.5 text-[13px] font-medium text-red-600"
            >
              Hapus item
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

type DuplicateWarningProps = {
  duplicate: DraftItem;
  current: DraftItem;
  targetIndex: number;
  onMerge: () => void;
  onKeep: () => void;
};

function DuplicateWarning({
  duplicate,
  current,
  targetIndex,
  onMerge,
  onKeep,
}: DuplicateWarningProps) {
  const sameUnit = duplicate.unit === current.unit;

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3">
      <span className="text-sm leading-tight text-amber-700" aria-hidden="true">
        ⚠
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <strong className="text-[13px] text-amber-700">Mirip item #{targetIndex}</strong>
        <p className="text-xs leading-relaxed text-amber-900">
          {duplicate.itemName.trim() || "Barang ini"} dengan merek dan motor yang sama sudah ada di
          order ini.
          {sameUnit
            ? " Gabungkan atau biarkan?"
            : " Satuannya berbeda, biarkan sebagai item terpisah?"}
        </p>
        <div className="mt-1.5 flex gap-2">
          {sameUnit ? (
            <button
              type="button"
              onClick={onMerge}
              className="h-8 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white"
            >
              Gabung
            </button>
          ) : null}
          <button
            type="button"
            onClick={onKeep}
            className="h-8 rounded-lg border border-amber-200 px-3 text-xs font-semibold text-amber-900"
          >
            Biarkan
          </button>
        </div>
      </div>
    </div>
  );
}

type SheetProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

function Sheet({ title, onClose, children }: SheetProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex max-h-[80dvh] w-full max-w-2xl flex-col gap-3 rounded-t-3xl bg-white px-3.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-18px_50px_-20px_rgba(15,23,42,0.4)]"
      >
        <div className="mx-auto h-1 w-9 flex-none rounded-full bg-slate-300" aria-hidden="true" />
        <div className="flex flex-none items-center justify-between px-1">
          <h2 className="text-base font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500"
          >
            Tutup
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

type BklPickerSheetProps = {
  selectedId: number | null;
  onSelect: (option: BklOption) => void;
  onClose: () => void;
};

function BklPickerSheet({ selectedId, onSelect, onClose }: BklPickerSheetProps) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 250);
  const [bkls, setBkls] = useState<BklOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    searchBkls(debouncedQuery)
      .then((result) => {
        if (cancelled) {
          return;
        }

        setBkls(result);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return;
        }

        if (cause instanceof Error) {
          setError(cause.message);
        } else {
          setError("Gagal memuat BKL.");
        }

        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (!newName.trim()) {
      setFormError("Nama BKL wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      const created = await createBkl({
        name: newName.trim(),
        code: newCode.trim() || null,
      });
      onSelect(created);
    } catch (cause) {
      if (cause instanceof Error) {
        setFormError(cause.message);
      } else {
        setFormError("Gagal menambah BKL. Coba lagi.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet title="Pilih BKL" onClose={onClose}>
      <div className="relative flex-none">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          type="search"
          autoFocus
          placeholder="Cari kode atau nama BKL…"
          value={query}
          className="pl-10"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {loading ? <SheetMessage>Memuat BKL…</SheetMessage> : null}
        {!loading && error ? <SheetMessage tone="error">{error}</SheetMessage> : null}
        {!loading && !error && bkls.length === 0 ? (
          <SheetMessage>BKL tidak ditemukan.</SheetMessage>
        ) : null}
        {!loading && !error
          ? bkls.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelect(option)}
                className="flex items-center justify-between gap-3 border-t border-slate-200/75 px-1 py-3 text-left first:border-t-0"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[15px] font-semibold text-slate-900">
                    {option.code} · {option.name}
                  </span>
                  {option.phone ? (
                    <span className="text-xs text-slate-500">{option.phone}</span>
                  ) : null}
                </span>
                {option.id === selectedId ? (
                  <span className="flex-none rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Dipilih
                  </span>
                ) : null}
              </button>
            ))
          : null}
      </div>
      <div className="flex flex-none flex-col gap-2.5 border-t border-slate-200/75 px-1 pt-3">
        {adding ? (
          <form onSubmit={handleCreate} className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">Tambah BKL baru</span>
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setFormError(null);
                }}
                className="text-xs font-medium text-slate-500"
              >
                Batal
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                Nama BKL
              </span>
              <Input
                type="text"
                autoFocus
                required
                placeholder="Nama toko / BKL"
                value={newName}
                disabled={saving}
                onChange={(event) => setNewName(event.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500">
                Kode BKL (opsional)
              </span>
              <Input
                type="text"
                placeholder="Otomatis jika kosong, misal B-004"
                value={newCode}
                disabled={saving}
                onChange={(event) => setNewCode(event.target.value)}
              />
            </label>
            {formError ? <p className="text-xs font-medium text-red-600">{formError}</p> : null}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Menyimpan…" : "Simpan & Pilih"}
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <PlusIcon className="h-4 w-4" /> Tambah BKL baru
          </button>
        )}
      </div>
    </Sheet>
  );
}

function SheetMessage({ children, tone }: { children: ReactNode; tone?: "error" }) {
  const toneClass = tone === "error" ? "text-red-600" : "text-slate-500";

  return <p className={`px-1 py-4 text-center text-sm ${toneClass}`}>{children}</p>;
}

type SuccessScreenProps = {
  order: CreateOrderResult;
  onReset: () => void;
};

function SuccessScreen({ order, onReset }: SuccessScreenProps) {
  return (
    <div className="flex min-h-dvh justify-center bg-[linear-gradient(180deg,#eaf4ff_0%,#f7fbff_32%,#ffffff_70%)]">
      <div className="flex min-h-dvh w-full max-w-2xl flex-col">
        <AppBar title="Order tersimpan" />
        <main className="flex flex-1 flex-col items-center justify-center gap-2.5 px-6 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Order berhasil disimpan</h1>
          <p className="text-sm text-slate-500">Nomor order</p>
          <p className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-lg font-bold tracking-wide">
            {order.orderNumber}
          </p>
          <div className="mt-4 flex w-full max-w-xs flex-col gap-2.5">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Buat Order Lagi
            </button>
            <Link
              to="/"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

function itemSummary(item: DraftItem): string {
  const quantity = item.quantity.trim();
  const unit = item.unit;

  if (!quantity) {
    return `— ${unit}`;
  }

  return `${quantity} ${unit}`;
}

function duplicateSignature(item: DraftItem): string | null {
  const name = item.itemName.trim().toLowerCase();

  if (!name) {
    return null;
  }

  return `${name}|${item.brand.trim().toLowerCase()}|${item.motorName.trim().toLowerCase()}`;
}

function findEarlierDuplicate(items: DraftItem[], index: number): DraftItem | null {
  const current = items[index];

  if (!current) {
    return null;
  }

  const signature = duplicateSignature(current);

  if (!signature) {
    return null;
  }

  for (let i = 0; i < index; i += 1) {
    const other = items[i];

    if (other && duplicateSignature(other) === signature) {
      return other;
    }
  }

  return null;
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "h-3 w-3"}
      aria-hidden="true"
    >
      <path d="m2 4 4 4 4-4" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}
