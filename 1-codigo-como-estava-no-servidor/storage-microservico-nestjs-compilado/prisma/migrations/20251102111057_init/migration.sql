-- CreateEnum
CREATE TYPE "public"."StorageDriver" AS ENUM ('local', 's3');

-- CreateTable
CREATE TABLE "public"."File" (
    "id" TEXT NOT NULL,
    "driver" "public"."StorageDriver" NOT NULL,
    "bucket" TEXT,
    "key" TEXT NOT NULL,
    "path" TEXT,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "etag" TEXT,
    "checksum" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "File_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "File_key_key" ON "public"."File"("key");
