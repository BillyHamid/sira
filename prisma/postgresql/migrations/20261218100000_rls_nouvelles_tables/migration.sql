-- Même protection que les autres tables : rien n'est lisible via l'API publique de Supabase.
-- Le site passe par Prisma (propriétaire des tables), qui n'est pas concerné par ces règles.
ALTER TABLE "BoxaLead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Reward" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RewardClaim" ENABLE ROW LEVEL SECURITY;
