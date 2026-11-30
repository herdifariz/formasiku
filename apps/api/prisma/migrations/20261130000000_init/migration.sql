-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "agencies" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formations" (
    "id" SERIAL NOT NULL,
    "source_id" TEXT NOT NULL,
    "agency_id" INTEGER NOT NULL,
    "procurement_type" TEXT NOT NULL,
    "formation_type" TEXT NOT NULL,
    "position_code" TEXT,
    "position_name" TEXT NOT NULL,
    "education_group" TEXT,
    "education_name" TEXT,
    "placement" TEXT,
    "quantity" INTEGER,
    "min_age" INTEGER,
    "max_age" INTEGER,
    "min_income" INTEGER,
    "max_income" INTEGER,
    "job_description" TEXT,
    "is_disability" BOOLEAN NOT NULL DEFAULT false,
    "need_str" JSONB,
    "requirements" JSONB,
    "raw_data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "formations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "agencies_name_key" ON "agencies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "formations_source_id_key" ON "formations"("source_id");

-- CreateIndex
CREATE INDEX "formations_agency_id_idx" ON "formations"("agency_id");

-- CreateIndex
CREATE INDEX "formations_formation_type_idx" ON "formations"("formation_type");

-- CreateIndex
CREATE INDEX "formations_position_name_idx" ON "formations"("position_name");

-- AddForeignKey
ALTER TABLE "formations" ADD CONSTRAINT "formations_agency_id_fkey" FOREIGN KEY ("agency_id") REFERENCES "agencies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
