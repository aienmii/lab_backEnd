ALTER TABLE "Order"
    ADD COLUMN "checkoutKey" UUID;

CREATE UNIQUE INDEX "Order_checkoutKey_key"
    ON "Order"("checkoutKey");
