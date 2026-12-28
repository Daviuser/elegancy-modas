"use client";

import { DeliveryFields, type FieldErrors } from "./DeliveryFields";
import { checkoutSchema, addressLines, freightNotice, maskPhone, type CheckoutData } from "@/lib/delivery";
import { Emblem } from "@/components/brand/Emblem";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { createOrderAction } from "@/app/(loja)/actions";
import { useCart } from "@/components/store/CartProvider";
import { useCartLines } from "@/components/store/useCartLines";
import { buttonClass } from "@/components/ui/Button";
import { cn, formatBRL } from "@/lib/utils";

const KEY_STORE = "elegancy:checkout-key";

/** Chave de idempotência: o mesmo checkout nunca gera dois pedidos. */
function getIdempotencyKey() {
  try {
    const saved = sessionStorage.getItem(KEY_STORE);
    if (saved) return saved;
    const fresh = crypto.randomUUID();
    sessionStorage.setItem(KEY_STORE, fresh);
    return fresh;
  } catch {
    return crypto.randomUUID();
  }
}

export function CheckoutView() {
  const router = useRouter();
  const cart = useCart();
  const { lines, error, total, hasIssues, loading } = useCartLines();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [review, setReview] = useState<CheckoutData | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const pendingKey = useRef<string | null>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState(0);

  if (loading || !cart.ready) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_28rem]" role="status" aria-busy>
        <span className="sr-only">Carregando…</span>
        <div className="h-48 animate-pulse bg-paper-deep" />
        <div className="h-80 animate-pulse bg-paper-deep" />
      </div>
    );
  }
  if (error) return <p className="py-20 text-center text-sea" role="alert">{error}</p>;
  if (!lines || lines.length === 0) {
    return (
      <div className="animate-rise py-20 text-center">
        <Emblem size={90} className="mx-auto mb-5" />
        <p className="font-display text-5xl">Sua sacola está vazia</p>
        <Link href="/catalogo" className={buttonClass("primary", "mt-8 h-14 px-10")}>Explorar o catálogo</Link>
      </div>
    );
  }

  function edit() {
    setReview(null);
    setProblem(null);
    requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending || hasIssues || !form.current) return;
    if (!review) {
      const parsed = checkoutSchema.safeParse(Object.fromEntries(new FormData(form.current)));
      if (!parsed.success) {
        const messages: FieldErrors = {};
        for (const issue of parsed.error.issues) messages[issue.path[0] as keyof CheckoutData] ??= issue.message;
        setErrors(messages);
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
        return;
      }
      setErrors({});
      setReview(parsed.data);
      requestAnimationFrame(() => {
        summary.current?.focus({ preventScroll: true });
        summary.current?.scrollIntoView({ block: "start" });
      });
      return;
    }
    setProblem(null);
    setSending(true);
    try {
      pendingKey.current ??= getIdempotencyKey();
      const res = await createOrderAction({
        ...review, items: cart.items, idempotencyKey: pendingKey.current, subtotalCents: Math.round(total * 100),
      });
      if (!res.ok || !res.data) {
        setProblem(res.ok ? "Não foi possível registrar o pedido." : res.message);
        setErrorKey((k) => k + 1);
        setSending(false);
        return;
      }
      try {
        sessionStorage.removeItem(KEY_STORE);
      } catch {
        /* ignore */
      }
      cart.clear();
      router.push(`/pedido/${res.data.token}?novo=1`);
    } catch {
      setProblem("Falha de conexão. Seu pedido não foi perdido: tente novamente.");
      setErrorKey((k) => k + 1);
      setSending(false);
    }
  }

  return (
    <form ref={form} noValidate onSubmit={submit} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14">
      <div className="min-w-0">
        <div hidden={!!review}>
          <DeliveryFields errors={errors} onEdit={key => setErrors(prev => prev[key] ? { ...prev, [key]: undefined } : prev)} />
          <p className="mt-5 text-sm leading-relaxed text-ink-soft">
            Usamos seus dados para organizar a entrega e preparar a mensagem do pedido no WhatsApp.
          </p>
        </div>
        {review && (
          <section className="rounded-lg border border-line bg-white/60 p-5 sm:p-7">
            <h2 ref={summary} tabIndex={-1} className="font-display text-3xl focus:outline-none">Confira seus dados</h2>
            <div className="mt-4 space-y-1 text-sm">
              <p className="font-semibold">{review.customerName}</p>
              <p>{maskPhone(review.phone)}</p>
              {review.email && <p>{review.email}</p>}
            </div>
            <h3 className="mt-5 border-t border-line pt-5 font-display text-2xl">Entrega</h3>
            <address className="mt-2 space-y-1 text-sm not-italic">
              {addressLines(review).map((line, index) => <p key={index}>{line}</p>)}
            </address>
            <button type="button" disabled={sending} onClick={edit} className="mt-3 min-h-11 text-sm font-semibold underline underline-offset-4">
              Editar dados
            </button>
          </section>
        )}
        <Link href="/carrinho" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm">
          <ArrowLeft size={15} strokeWidth={1.5} /> Voltar para a sacola
        </Link>
      </div>

      <aside className="h-fit border-t-4 border-champagne bg-white/70 shadow-sm p-5 sm:p-8 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">Resumo do pedido</h2>
        <ul className="mt-2 divide-y divide-ink/10">
          {lines.map((l) => (
            <li key={l.variantId} className="grid grid-cols-[48px_minmax(0,1fr)_auto] gap-2 wrap-anywhere sm:grid-cols-[64px_1fr_auto] sm:gap-4 py-4">
              <div className="relative aspect-[3/4] overflow-hidden bg-paper">
                {l.imageUrl ? <Image src={l.imageUrl} alt="" fill sizes="64px" className="object-cover" /> : null}
              </div>
              <div className="min-w-0 text-sm">
                <p className="font-display text-lg leading-tight">{l.name}</p>
                <p className="mt-0.5 text-ink-soft">{l.colorName} · Tam. {l.size}</p>
                <p className="text-ink-soft">{l.quantity} × {formatBRL(l.unitPrice)}</p>
                {l.issue ? <p className="mt-1 text-sea">{l.issue}</p> : null}
              </div>
              <p className="text-sm">{formatBRL(l.unitPrice * l.quantity)}</p>
            </li>
          ))}
        </ul>

        <div className="mt-2 flex flex-wrap items-baseline justify-between border-t border-ink/15 pt-5">
          <span>Subtotal</span>
          <span className="font-display text-4xl">{formatBRL(total)}</span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{freightNotice}</p>

        {hasIssues ? (
          <p className="mt-4 text-sm text-sea" role="alert">
            Há itens indisponíveis. <Link href="/carrinho" className="underline underline-offset-4">Revise a sacola</Link>.
          </p>
        ) : null}
        {problem ? (
          <p key={errorKey} className="animate-shake mt-4 border border-sea/30 bg-sea-soft px-4 py-3 text-sm text-sea" role="alert">
            {problem}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={sending || hasIssues}
          aria-busy={sending}
          className={cn(
            "mt-5 inline-flex min-h-14 py-3 rounded-lg w-full items-center justify-center gap-3 px-4 text-[15px] font-semibold text-paper",
            "transition-[background-color,transform] duration-300 ease-soft active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
            sending ? "bg-sea" : "bg-ink hover:bg-sea",
          )}
        >
          {sending ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper border-r-transparent" aria-hidden />
              REGISTRANDO PEDIDO…
            </>
          ) : review ? (
            <>
              <MessageCircle size={18} strokeWidth={1.5} />
              Confirmar e abrir WhatsApp
            </>
          ) : "Revisar pedido"}
        </button>
        {review && <p className="mt-3 text-center text-xs text-ink-soft">No WhatsApp, toque em enviar para falar com a loja.</p>}
      </aside>
    </form>
  );
}
