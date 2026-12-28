import Link from "next/link";
import { orderStages, orderStatusLabels } from "@/config/orders";
import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { requireAdmin } from "@/lib/auth/dal";
import { getDashboardStats, LOW_STOCK_THRESHOLD } from "@/services/dashboard.service";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const stats = await getDashboardStats();

  return (
    <>
      <PageHeader title={`Olá, ${admin.name.split(" ")[0]}`} description="Resumo atual da loja." />
      <section className="mb-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link href="/admin/pedidos" className="font-display text-3xl">Pedidos</Link>
          <Link href="/admin/pedidos?status=CANCELLED" className="inline-flex min-h-11 items-center text-sm text-ink-soft underline underline-offset-4">
            Cancelados ({stats.orders.find(o => o.status === "CANCELLED")?._count ?? 0})
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {orderStages.map(status => (
            <Link key={status} href={`/admin/pedidos?status=${status}`}
              className="flex items-center justify-between gap-3 rounded-sm bg-ink px-5 py-4 text-sm text-paper transition-colors hover:bg-sea sm:flex-col sm:items-start">
              {orderStatusLabels[status]}
              <span className="font-display text-4xl text-champagne">{stats.orders.find(o => o.status === status)?._count ?? 0}</span>
            </Link>
          ))}
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Produtos" value={stats.products} />
        <StatCard label="Categorias" value={stats.categories} />
        <StatCard
          label="Estoque baixo"
          value={stats.lowStockVariants}
          hint={`Variações com até ${LOW_STOCK_THRESHOLD} unidades`}
        />
      </div>
    </>
  );
}
