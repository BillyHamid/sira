ALTER TABLE "Session" ADD COLUMN "certificationRef" TEXT;
ALTER TABLE "AttestationAccount" ADD COLUMN "examResult" TEXT;
ALTER TABLE "AttestationAccount" ADD COLUMN "examAt" DATETIME;
CREATE TABLE "Reward" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nom" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "visuel" TEXT NOT NULL DEFAULT 'cadeau',
    "points" INTEGER NOT NULL DEFAULT 0,
    "rang" INTEGER,
    "annee" INTEGER,
    "stock" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "RewardClaim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rewardId" TEXT NOT NULL,
    "accountId" TEXT,
    "nom" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'EN_ATTENTE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RewardClaim_rewardId_fkey" FOREIGN KEY ("rewardId") REFERENCES "Reward" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RewardClaim_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "AttestationAccount" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "RewardClaim_accountId_idx" ON "RewardClaim"("accountId");
CREATE INDEX "RewardClaim_rewardId_idx" ON "RewardClaim"("rewardId");
