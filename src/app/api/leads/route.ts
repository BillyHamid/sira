import { isAuthenticated } from '@/lib/auth'
import { listerLeads } from '@/lib/boxa/leads'

// Consultation des prospects captés par Box'A — réservée à l'administration connectée.
export async function GET() {
  if (!(await isAuthenticated())) {
    return Response.json({ error: 'Non autorisé.' }, { status: 401 })
  }
  return Response.json({ leads: await listerLeads() }, { headers: { 'Cache-Control': 'no-store' } })
}
