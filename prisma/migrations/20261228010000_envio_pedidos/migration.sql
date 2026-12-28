BEGIN;

ALTER TYPE "OrderStatus" RENAME TO "OrderStatus_previous";
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'SHIPPED', 'CANCELLED');

ALTER TABLE "Order" ALTER COLUMN "status" DROP DEFAULT;
-- Preserve as baixas anteriores. Estados intermediários ainda aguardam envio.
ALTER TABLE "Order" ALTER COLUMN "status" TYPE "OrderStatus" USING (
  CASE "status"::text
    WHEN 'PREPARING' THEN 'CONFIRMED'
    WHEN 'READY_FOR_PICKUP' THEN 'CONFIRMED'
    WHEN 'COMPLETED' THEN 'SHIPPED'
    ELSE "status"::text
  END
)::"OrderStatus";
ALTER TABLE "Order"
  ALTER COLUMN "status" SET DEFAULT 'PENDING',
  ADD COLUMN "shippedAt" TIMESTAMP(3),
  ADD COLUMN "trackingCode" TEXT;
DROP TYPE "OrderStatus_previous";

COMMIT;
