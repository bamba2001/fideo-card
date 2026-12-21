import { fail, ok, readJson, str } from "@/lib/api";
import { normalizePhone } from "@/lib/auth";
import { now, run } from "@/lib/db";

export async function POST(request: Request) {
  const body = await readJson(request);
  const commerce = str(body.commerce, 80);
  const metier = str(body.metier, 60);
  const ville = str(body.ville, 80);
  const rawTel = str(body.telephone, 25);

  if (commerce.length < 2) return fail("Indiquez le nom de votre commerce.", 422);
  if (!metier) return fail("Choisissez votre métier.", 422);
  if (!ville) return fail("Indiquez votre ville ou quartier.", 422);
  const telephone = normalizePhone(rawTel) ?? rawTel;
  if (!/^\+?[0-9][0-9 ]{7,19}$/.test(telephone)) return fail("Entrez un numéro de téléphone valide.", 422);

  await run(
    "INSERT INTO preinscriptions (commerce, metier, telephone, ville, statut, created_at) VALUES (?, ?, ?, ?, 'nouveau', ?)",
    commerce, metier, telephone, ville, now(),
  );
  return ok();
}
