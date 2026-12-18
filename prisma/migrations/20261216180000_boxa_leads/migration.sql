CREATE TABLE "BoxaLead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "nom" TEXT,
    "formationRef" TEXT,
    "formationNom" TEXT,
    "interet" TEXT,
    "contact" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "BoxaLead_sessionId_key" ON "BoxaLead"("sessionId");
