import { z } from "zod";

export const states = "AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO".split(" ");
export const freightNotice = "O frete será calculado pela loja durante o atendimento.";

export function maskCep(value: string) {
  return value.replace(/\D/g, "").slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
}

export function maskPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  digits = digits.slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 2) return "(" + digits;
  const local = digits.slice(2).replace(/^(\d{4,5})(\d{4})$/, "$1-$2");
  return "(" + digits.slice(0, 2) + ") " + local;
}

const line = (max: number) => z.string().trim().max(max, "Texto muito longo.")
  .regex(/^[^\p{Cc}\u2028\u2029]*$/u, "Use apenas uma linha.").transform(s => s.replace(/\s+/g, " "));
const required = (max: number, message: string) => line(max).refine(s => /[\p{L}\d]/u.test(s), message);

const addressSchema = z.object({
  email: z.string().trim().max(160, "E-mail muito longo.").email("Confira o e-mail.").or(z.literal("")).default(""),
  cep: z.string().regex(/^\d{5}-?\d{3}$/, "Informe os 8 dígitos do CEP.").refine(v => v.replace("-", "") !== "00000000", "Confira o CEP.").transform(maskCep),
  street: required(120, "Informe a rua ou o logradouro."),
  number: required(20, "Informe o número ou S/N."),
  complement: line(100).default(""),
  district: required(80, "Informe o bairro."),
  city: line(80).refine(v => /\p{L}/u.test(v), "Informe a cidade."),
  uf: z.string().trim().toUpperCase().refine(v => states.includes(v), "Selecione o estado."),
  reference: line(120).default(""),
});

export const checkoutSchema = addressSchema.extend({
  customerName: line(80).refine(v => v.split(" ").filter(part => /\p{L}/u.test(part)).length >= 2, "Informe nome e sobrenome."),
  phone: z.string().max(24).regex(/^[+()\d .-]+$/, "Informe o WhatsApp com DDD.")
    .transform(v => v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, ""))
    .refine(v => /^(?:1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])(?:9\d{8}|[2-5]\d{7})$/.test(v),
      "Confira o DDD e o número do WhatsApp."),
});
export type CheckoutData = z.output<typeof checkoutSchema>;
export type Delivery = Omit<CheckoutData, "customerName">;

export function addressLines(d: Delivery) {
  return [
    d.street + ", " + d.number,
    d.complement && "Complemento: " + d.complement,
    d.district + " · " + d.city + " / " + d.uf,
    "CEP " + d.cep,
    d.reference && "Referência: " + d.reference,
  ].filter(Boolean);
}

// A marca de versão distingue entregas de observações livres de pedidos antigos.
const prefix = "delivery:v1:";
export function deliveryNote(data: CheckoutData) {
  return prefix + JSON.stringify(addressSchema.parse(data));
}

export function readDelivery(order: { customerPhone: string | null; customerNote: string | null }): Delivery | undefined {
  if (!order.customerPhone || !order.customerNote?.startsWith(prefix)) return;
  try {
    const fields = addressSchema.parse(JSON.parse(order.customerNote.slice(prefix.length)));
    return { ...fields, phone: order.customerPhone };
  } catch {
    return undefined;
  }
}
