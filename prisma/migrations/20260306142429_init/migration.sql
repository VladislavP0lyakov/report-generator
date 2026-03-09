-- CreateTable
CREATE TABLE "report_state" (
    "id" SMALLSERIAL NOT NULL,
    "name" VARCHAR(15) NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "report_state_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report" (
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "state_id" SMALLINT NOT NULL,
    "data" JSON NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "updated_by" VARCHAR(50) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "report_pkey" PRIMARY KEY ("uuid")
);

-- CreateTable
CREATE TABLE "template_type" (
    "id" SMALLSERIAL NOT NULL,
    "name_output" VARCHAR(15) NOT NULL,
    "name_input" VARCHAR(15) NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "template_type_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "template" (
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(50) NOT NULL,
    "type_id" SMALLINT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(50) NOT NULL,
    "updated_by" VARCHAR(50) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "template_pkey" PRIMARY KEY ("uuid")
);

-- CreateTable
CREATE TABLE "report_template" (
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "report_id" UUID NOT NULL,
    "template_id" UUID NOT NULL,
    "generated" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "report_template_pkey" PRIMARY KEY ("uuid")
);

-- AddForeignKey
ALTER TABLE "report" ADD CONSTRAINT "report_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "report_state"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "template" ADD CONSTRAINT "template_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "template_type"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_template" ADD CONSTRAINT "report_template_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "report"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_template" ADD CONSTRAINT "report_template_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "template"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;
