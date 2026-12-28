"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { changeOrderStatusAction } from "@/app/admin/(painel)/pedidos/actions";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { Field } from "@/components/ui/Field";
import type { OrderStatusValue } from "@/config/orders";

export function OrderStatusActions({ orderId, status }: { orderId: string; status: OrderStatusValue }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState<OrderStatusValue | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [trackingCode, setTrackingCode] = useState("");
  if (status === "SHIPPED" || status === "CANCELLED") return null;
  const shipping = status === "CONFIRMED";
  const cancelling = confirming === "CANCELLED";
  const action = shipping ? "Confirmar envio" : "Confirmar pedido";

  function open(target: OrderStatusValue) {
    setError(null);
    setTrackingCode("");
    setConfirming(target);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!confirming || pending) return;
    setError(null);
    start(async () => {
      const res = await changeOrderStatusAction(orderId, confirming, confirming === "SHIPPED" ? trackingCode : undefined);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setConfirming(null);
      toast.push(res.message ?? "Atualizado.");
      router.refresh();
    });
  }

  return (
    <>
      <Button className="min-h-12 w-full sm:w-auto" disabled={pending} onClick={() => open(shipping ? "SHIPPED" : "CONFIRMED")}>
        {action}
      </Button>
      <div className="mt-5 border-t border-line pt-2">
        <button type="button" className="min-h-11 text-sm text-red-800 underline underline-offset-4"
          disabled={pending} onClick={() => open("CANCELLED")}>Cancelar pedido</button>
      </div>
      <Modal open={!!confirming} onClose={() => setConfirming(null)} title={cancelling ? "Cancelar pedido?" : action}>
        <form onSubmit={submit} className="space-y-5">
          <p className="text-sm text-ink-soft">
            {cancelling
              ? shipping
                ? "O pedido será cancelado. As peças descontadas na confirmação voltarão ao estoque."
                : "O pedido será cancelado sem alterar o estoque."
              : shipping
                ? "Confirme somente após a postagem. O pedido será finalizado sem nova baixa no estoque."
                : "Vamos conferir a disponibilidade das peças e descontar as quantidades do estoque."}
          </p>
          {confirming === "SHIPPED" && (
            <Field label="Rastreamento dos Correios (opcional)" value={trackingCode}
              onChange={e => setTrackingCode(e.target.value)} placeholder="Ex.: AB123456789BR"
              maxLength={40} autoCapitalize="characters" autoComplete="off" disabled={pending} />
          )}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setConfirming(null)} disabled={pending}>Voltar</Button>
            <Button type="submit" variant={cancelling ? "danger" : "primary"} loading={pending}>
              {cancelling ? "Sim, cancelar pedido" : action}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
