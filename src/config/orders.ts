export const orderStages = ["PENDING", "CONFIRMED", "SHIPPED"] as const;
export const orderStatusList = [...orderStages, "CANCELLED"] as const;
export type OrderStatusValue = (typeof orderStatusList)[number];

export const orderStatusLabels = {
  PENDING: "Aguardando confirmação",
  CONFIRMED: "Confirmado",
  SHIPPED: "Enviado",
  CANCELLED: "Cancelado",
} as const;

export const orderStatusTone = {
  PENDING: "neutral",
  CONFIRMED: "gold",
  SHIPPED: "muted",
  CANCELLED: "danger",
} as const;

export const orderTransitions: Record<OrderStatusValue, OrderStatusValue[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: [],
};
