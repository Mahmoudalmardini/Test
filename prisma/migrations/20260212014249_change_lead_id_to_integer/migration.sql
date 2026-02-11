-- AlterTable
-- This migration changes the leads table id column from TEXT (UUID) to INTEGER (autoincrement)
-- WARNING: This will drop and recreate the table, causing data loss

-- DropTable
DROP TABLE IF EXISTS "leads";

-- CreateTable
CREATE TABLE "leads" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "status" "LeadStatus" NOT NULL,
    "value" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

