/** Jeton QR dynamique de carte client : change toutes les minutes. */
export function qrToken(membershipId: number, window = Math.floor(Date.now() / 60000)): string {
  return `FIDEO:${membershipId}:${window}`;
}

export function verifyQrToken(token: string): { membershipId: number } | null {
  const m = /^FIDEO:(\d+):(\d+)$/.exec(token.trim());
  if (!m) return null;
  const win = Number(m[2]);
  const cur = Math.floor(Date.now() / 60000);
  if (Math.abs(cur - win) > 1) return null;
  return { membershipId: Number(m[1]) };
}
