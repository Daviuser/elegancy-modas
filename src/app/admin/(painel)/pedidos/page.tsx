import type { Metadata } from "next";
import Link from "next/link";
import { OrderItemPhoto } from "@/components/admin/OrderItemPhoto";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Field, SelectField } from "@/components/ui/Field";
import { Pagination } from "@/components/ui/Pagination";
import { orderStatusLabels, orderStatusList, orderStatusTone } from "@/config/orders";
import { requireAdmin } from "@/lib/auth/dal";
import { formatOrderNumber } from "@/lib/order-format";
import { one, pageParam, type SearchParams } from "@/lib/search-params";
import { formatBRL, formatDateTime } from "@/lib/utils";
import { listOrders, ORDERS_PER_PAGE } from "@/services/order.service";

export const metadata: Metadata = { title: "Pedidos" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q);
  const rawStatus = one(sp.status);
  const status = orderStatusList.find(value => value === rawStatus);
  const from = one(sp.de);
  const to = one(sp.ate);
  const page = pageParam(sp.page);

  const { items, total } = await listOrders({ q, status, from, to, page });

  return (
    <>
      <PageHeader title="Pedidos" description="Pedidos recebidos pela loja. O estoque só é descontado na confirmação." />

      <form method="get" className="mb-6 grid gap-3 rounded-sm border border-beige-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-[1.5fr_1.5fr_1fr_1fr_auto] xl:items-end">
        <Field label="Pedido, cliente ou rastreio" name="q" defaultValue={q} placeholder="Nº, nome ou código" />
        <SelectField label="Situação" name="status" defaultValue={status ?? ""}>
          <option value="">Todas</option>
          {orderStatusList.map((s) => (
            <option key={s} value={s}>
              {orderStatusLabels[s]}
            </option>
          ))}
        </SelectField>
        <Field label="De" name="de" type="date" defaultValue={from} />
        <Field label="Até" name="ate" type="date" defaultValue={to} />
        <div className="flex gap-2">
          <button type="submit" className={buttonClass("primary", "flex-1")}>
            Filtrar
          </button>
          <Link href="/admin/pedidos" className={buttonClass("ghost", "px-4")}>
            Limpar
          </Link>
        </div>
      </form>

      {items.length === 0 ? (
        <div className="rounded-sm border border-dashed border-beige-300 p-10 text-center">
          <p className="font-display text-xl">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <ul className="divide-y divide-beige-200 rounded-sm border border-beige-200 bg-white">
          {items.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/pedidos/${o.id}`}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 p-4 transition-colors hover:bg-beige-100/50 sm:px-6 md:grid-cols-[5.5rem_10rem_minmax(0,1fr)_minmax(0,1.5fr)_auto] md:items-center"
              >
                <p className="max-[360px]:col-span-2 font-display text-xl">{formatOrderNumber(o.number)}</p>
                <div className="max-[360px]:col-span-2 min-[361px]:col-start-2 min-[361px]:row-start-1 min-[361px]:justify-self-end md:col-start-auto md:row-start-auto md:justify-self-start">
                  <Badge tone={orderStatusTone[o.status]}>{orderStatusLabels[o.status]}</Badge>
                </div>
                <div className="col-span-2 min-w-0 md:col-span-1 md:row-start-auto">
                  <p className="truncate">{o.customerName}</p>
                  <p className="text-sm text-ink-soft">{formatDateTime(o.createdAt)}</p>
                </div>
                <div className="col-span-2 my-2 flex min-w-0 items-center gap-3 md:col-span-1 md:my-0">
                  <OrderItemPhoto src={o.firstImageUrl} />
                  <div className="min-w-0 text-sm">
                    <p className="line-clamp-2 font-medium">{o.firstItem}</p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {o.extraItems > 0 ? `+${o.extraItems} · ` : ""}{o.itemCount} un.
                    </p>
                  </div>
                </div>
                <p className="col-span-2 md:col-span-1 md:text-right">{formatBRL(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-sm text-ink-soft">{total} pedido(s)</p>
      <Pagination page={page} total={total} perPage={ORDERS_PER_PAGE} basePath="/admin/pedidos" params={{ q, status, de: from, ate: to }} />
    </>
  );
}
