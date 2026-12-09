-- CreateTable
CREATE TABLE "Category" (
    "code" VARCHAR(4) NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" INTEGER NOT NULL,
    "code" VARCHAR(10) NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,
    "date" TIMESTAMPTZ(3) NOT NULL,
    "nameSortKey" TEXT NOT NULL,
    "categoryCode" VARCHAR(4) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_code_key" ON "Product"("code");

-- CreateIndex
CREATE INDEX "Product_categoryCode_nameSortKey_id_idx" ON "Product"("categoryCode", "nameSortKey", "id");

-- CreateIndex
CREATE INDEX "Product_categoryCode_date_id_idx" ON "Product"("categoryCode", "date" DESC, "id");

-- CreateIndex
CREATE INDEX "Product_amount_idx" ON "Product"("amount");

-- Prisma does not yet model CHECK constraints or PostgreSQL collation.
ALTER TABLE "Category"
    ADD CONSTRAINT "category_code_allowed"
    CHECK ("code" IN ('cpu', 'gpu', 'ram', 'disk')),
    ADD CONSTRAINT "category_name_nonempty"
    CHECK (btrim("name") <> '');

ALTER TABLE "Product"
    ALTER COLUMN "nameSortKey" TYPE TEXT COLLATE "C",
    ADD CONSTRAINT "product_id_positive" CHECK ("id" > 0),
    ADD CONSTRAINT "product_code_format" CHECK ("code" ~ '^[A-Z0-9]{10}$'),
    ADD CONSTRAINT "product_name_nonempty" CHECK (btrim("name") <> ''),
    ADD CONSTRAINT "product_price_nonnegative" CHECK ("price" >= 0),
    ADD CONSTRAINT "product_amount_nonnegative" CHECK ("amount" >= 0);

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryCode_fkey" FOREIGN KEY ("categoryCode") REFERENCES "Category"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
