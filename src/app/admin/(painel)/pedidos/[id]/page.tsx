import type { Metadata } from "next";
import Link from "next/link";
import { addressLines, maskPhone } from "@/lib/delivery";
import { notFound } from "next/navigation";
import { OrderStatusActions } from "@/components/admin/OrderStatusActions";
import { OrderItemPhoto } from "@/components/admin/OrderItemPhoto";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { orderStages, orderStatusLabels, orderStatusTone } from "@/config/orders";
import { requireAdmin } from "@/lib/auth/dal";
import { formatOrderNumber } from "@/lib/order-format";
import { formatBRL, formatDateTime } from "@/lib/utils";
import { getOrderDetail } from "@/services/order.service";

export const metadata: Metadata = { title: "Pedido" };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await getOrderDetail(id);
  if (!order) notFound();

  return (
    <>
      <PageHeader
        title={`Pedido ${formatOrderNumber(order.number)}`}
        description={`${order.customerName} · ${formatDateTime(order.createdAt)}`}
        action={<Badge tone={orderStatusTone[order.status]}>{orderStatusLabels[order.status]}</Badge>}
      />

      {order.status !== "CANCELLED" && (
        <ol aria-label="Progresso do pedido" className="mb-6 grid grid-cols-3 gap-2 text-center text-xs sm:text-sm">
          {orderStages.map((stage, index) => {
            const reached = index <= orderStages.findIndex(s => s === order.status);
            return (
              <li key={stage} aria-current={stage === order.status ? "step" : undefined}
                className={reached ? "border-t-4 border-sea pt-3 font-semibold" : "border-t-4 border-line pt-3 text-mute"}>
                {orderStatusLabels[stage]}
              </li>
            );
          })}
        </ol>
      )}
      <section className="rounded-sm border border-beige-200 bg-white">
        <ul className="divide-y divide-beige-200">
          {order.items.map((i) => (
            <li key={i.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-6">
              <div className="row-span-2 sm:row-span-1"><OrderItemPhoto src={i.imageUrl} large /></div>
              <div className="min-w-0">
                {i.productId ? (
                  <Link href={`/admin/produtos/${i.productId}`} className="font-display text-xl hover:text-gold-600">
                    {i.productName}
                  </Link>
                ) : (
                  <p className="font-display text-xl">{i.productName}</p>
                )}
                <p className="text-sm text-ink-soft">
                  Tamanho {i.size} · {i.colorName}
                  {i.productSku ? ` · ${i.productSku}` : ""}
                </p>
              </div>
              <p className="text-sm text-ink-soft">
                {i.quantity} × {formatBRL(i.unitPrice)} = <span className="text-ink">{formatBRL(i.lineTotal)}</span>
              </p>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-beige-200 p-4 font-display text-2xl sm:px-6">
          <span>{order.delivery ? "Subtotal" : "Total"}</span>
          <span>{formatBRL(order.total)}</span>
        </div>
      </section>

      <section className="mt-6 space-y-2 rounded-sm border border-beige-200 bg-white p-5 text-sm text-ink-soft sm:px-6">
        <p>Preços registrados no momento do pedido.</p>
        {order.stockDeductedAt ? <p>Estoque descontado em {formatDateTime(order.stockDeductedAt)}.</p> : <p>Estoque ainda não descontado.</p>}
        {order.stockRestoredAt ? <p>Estoque devolvido em {formatDateTime(order.stockRestoredAt)}.</p> : null}
      </section>

      {order.delivery ? (
        <section className="mt-6 space-y-1 rounded-sm border border-beige-200 bg-white p-5 text-sm sm:px-6">
          <h2 className="mb-3 font-display text-2xl">Contato e entrega</h2>
          <p>WhatsApp: {maskPhone(order.delivery.phone)}</p>
          {order.delivery.email && <p>E-mail: {order.delivery.email}</p>}
          <address className="mt-3 not-italic">
            {addressLines(order.delivery).map((line, index) => <p key={index}>{line}</p>)}
          </address>

        </section>
      ) : (
        <p className="mt-6 text-sm text-ink-soft">Este pedido não tem endereço de entrega registrado.</p>
      )}

      {order.status === "SHIPPED" ? (
        <section className="mt-6 border-t-2 border-champagne bg-white p-5">
          <h2 className="font-display text-2xl">Pedido enviado</h2>
          {order.shippedAt && <p className="mt-2 text-sm">{formatDateTime(order.shippedAt)}</p>}
          <p className="mt-2 text-sm">Rastreamento dos Correios: <strong>{order.trackingCode ?? "Não informado"}</strong></p>
        </section>
      ) : order.status === "CANCELLED" ? (
        <p className="mt-6 text-sm">Pedido cancelado{order.cancelledAt && " em " + formatDateTime(order.cancelledAt)}.</p>
      ) : (
        <section className="mt-8">
          <OrderStatusActions orderId={order.id} status={order.status} />
        </section>
      )}

      <p className="mt-10 text-sm">
        <Link href="/admin/pedidos" className="text-gold-600 underline underline-offset-4">
          ← Voltar aos pedidos
        </Link>
      </p>
    </>
  );
}
