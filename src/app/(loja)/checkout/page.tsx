import type { Metadata } from "next";
import { CheckoutSteps } from "@/components/store/CheckoutSteps";
import { CheckoutView } from "@/components/store/CheckoutView";

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[90rem] px-4 pb-8 pt-5 sm:pt-10 sm:px-8 lg:pt-16">
      <CheckoutSteps current={2} />
      <h1 className="mb-6 font-display text-[clamp(2.2rem,10vw,3rem)] leading-none sm:text-7xl">Finalizar pedido</h1>
      <CheckoutView />
    </div>
  );
}
