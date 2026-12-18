CREATE TABLE "BoxaLead" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "nom" TEXT,
    "formationRef" TEXT,
    "formationNom" TEXT,
    "interet" TEXT,
    "contact" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BoxaLead_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "BoxaLead_sessionId_key" ON "BoxaLead"("sessionId");
