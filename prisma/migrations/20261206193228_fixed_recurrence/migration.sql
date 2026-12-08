-- AlterTable
ALTER TABLE "transaction" ADD COLUMN     "fixedOriginId" TEXT,
ADD COLUMN     "fixedUntil" DATE;

-- CreateIndex
CREATE INDEX "transaction_fixedOriginId_idx" ON "transaction"("fixedOriginId");
