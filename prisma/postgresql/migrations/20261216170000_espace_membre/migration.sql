ALTER TABLE "AttestationAccount" ADD COLUMN "memberId" TEXT;
ALTER TABLE "AttestationAccount" ADD COLUMN "boxNote" INTEGER;
ALTER TABLE "AttestationAccount" ADD COLUMN "boxComment" TEXT;
ALTER TABLE "QuizPlayer" ADD COLUMN "accountId" TEXT;
CREATE INDEX "AttestationAccount_memberId_idx" ON "AttestationAccount"("memberId");
CREATE INDEX "QuizPlayer_accountId_idx" ON "QuizPlayer"("accountId");
ALTER TABLE "QuizPlayer" ADD CONSTRAINT "QuizPlayer_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "AttestationAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
