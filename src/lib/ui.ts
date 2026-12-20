export function fcfa(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n)) + " FCFA";
}

export function num(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n);
}

export function dateFr(iso: string | null | undefined, withTime = false): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const date = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  if (!withTime) return date;
  return `${date} · ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "jamais";
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "à l'instant";
  if (h < 24) return `il y a ${h} h`;
  const j = Math.floor(h / 24);
  if (j === 1) return "hier";
  if (j < 30) return `il y a ${j} jours`;
  const m = Math.floor(j / 30);
  return m === 1 ? "il y a 1 mois" : `il y a ${m} mois`;
}

export function phoneFr(phone: string): string {
  const m = /^\+221(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(phone);
  return m ? `+221 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function withinLastDays(iso: string | null | undefined, days: number): boolean {
  if (!iso) return true;
  return Date.now() - new Date(iso).getTime() < days * 24 * 60 * 60 * 1000;
}

export function canCancelVisit(statut: string, createdAt: string): boolean {
  return statut === "valid" && withinLastDays(createdAt, 10 / 1440);
}

export function waLink(phone: string, text?: string): string {
  const p = phone.replace(/\D/g, "");
  return `https://wa.me/${p}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
