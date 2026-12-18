ALTER TABLE "Session" ADD COLUMN "certificationRef" TEXT;
ALTER TABLE "AttestationAccount" ADD COLUMN "examResult" TEXT;
ALTER TABLE "AttestationAccount" ADD COLUMN "examAt" TIMESTAMP(3);
CREATE TABLE "Reward" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "visuel" TEXT NOT NULL DEFAULT 'cadeau',
    "points" INTEGER NOT NULL DEFAULT 0,
    "rang" INTEGER,
    "annee" INTEGER,
    "stock" INTEGER,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Reward_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "RewardClaim" (
    "id" TEXT NOT NULL,
    "rewardId" TEXT NOT NULL,
    "accountId" TEXT,
    "nom" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'EN_ATTENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RewardClaim_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "RewardClaim_rewardId_fkey" FOREIGN KEY ("rewardId") REFERENCES "Reward" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RewardClaim_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "AttestationAccount" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "RewardClaim_accountId_idx" ON "RewardClaim"("accountId");
CREATE INDEX "RewardClaim_rewardId_idx" ON "RewardClaim"("rewardId");
