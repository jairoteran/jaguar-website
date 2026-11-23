-- Actualización aditiva para una base existente. Ejecutar antes de desplegar el panel.
BEGIN;
DO $$ BEGIN
  CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'COMPLETED', 'NO_SHOW', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "status" "BookingStatus" NOT NULL DEFAULT 'PENDING';
UPDATE "Booking" SET "status" = 'COMPLETED' WHERE "completed" = true;
COMMIT;
