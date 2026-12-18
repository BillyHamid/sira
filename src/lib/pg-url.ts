// « sslmode=require » (adresses Supabase) : node-postgres l'interprète comme « vérifier le certificat »,
// ce qui échoue avec le certificat Supabase. uselibpqcompat lui rend son sens standard : connexion
// chiffrée, comme psql. Sans sslmode dans l'adresse, rien ne change.
export function pgConnectionString(raw: string): string {
  if (!/[?&]sslmode=require\b/.test(raw) || /[?&]uselibpqcompat=/.test(raw)) return raw;
  return `${raw}&uselibpqcompat=true`;
}
