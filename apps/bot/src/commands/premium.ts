import { COLORS, errorReply, type Reply } from '../format';
import { mapError } from './errors';
import type { CommandDef } from './types';

/**
 * `/premium status` – Premium-Stand dieses Servers (alle Mitglieder mit verknüpftem Konto).
 * `/premium einloesen code` – Premium-Code einlösen (Recht `modules.manage` auf diesem Server, prüft die API).
 * Nach dem Einlösen registriert der Bot die Slash-Befehle des Servers neu, damit Premium-Befehle sofort erscheinen.
 */
interface PremiumStatus {
  server: string; active: boolean; permanent: boolean; expiresAt: string | null; daysLeft: number | null; expiringSoon: boolean;
  enforced: boolean; modules: { key: string; name: string; locked: boolean }[]; info: string | null; link: string | null;
  extras?: { key: string; name: string; locked: boolean }[]; freeLimits?: { label: string; max: number }[];
}
const ts = (iso: string, f: 'R' | 'f' | 'D' = 'R') => `<t:${Math.floor(Date.parse(iso) / 1000)}:${f}>`;

export function premiumStatusReply(s: PremiumStatus): Reply {
  const state = s.active
    ? s.permanent ? '💎 **Premium aktiv** – dauerhaft' : `💎 **Premium aktiv** bis ${ts(s.expiresAt!, 'D')} (${ts(s.expiresAt!)})`
    : s.expiresAt ? `⚪ **Kein Premium** – abgelaufen ${ts(s.expiresAt)}` : '⚪ **Kein Premium**';
  const fields: { name: string; value: string; inline?: boolean }[] = [];
  if (s.modules.length) {
    fields.push({
      name: 'Premium-Module',
      value: s.modules.map((m) => `${s.active || !s.enforced ? '✅' : '🔒'} ${m.name}`).join('\n').slice(0, 1024),
    });
  }
  if (s.extras?.length) {
    fields.push({ name: 'Nur mit Premium', value: s.extras.map((x) => `${x.locked ? '🔒' : '✅'} ${x.name}`).join('\n').slice(0, 1024) });
    if (!s.active && s.enforced && s.freeLimits?.length) fields.push({ name: 'Grenzen ohne Premium', value: s.freeLimits.map((l) => `${l.label}: höchstens ${l.max}`).join('\n').slice(0, 1024) });
  }
  if (!s.enforced) fields.push({ name: 'Hinweis', value: 'Zurzeit sind alle Module auch ohne Premium freigeschaltet.' });
  if (!s.active && (s.info || s.link)) fields.push({ name: 'Premium bekommen', value: [s.info, s.link].filter(Boolean).join('\n').slice(0, 1024) });
  if (s.expiringSoon) fields.push({ name: '⏳ Läuft bald ab', value: `Noch ${s.daysLeft === 1 ? '1 Tag' : `${s.daysLeft} Tage`}. Verlängern mit \`/premium einloesen\`.` });
  return { ephemeral: true, embeds: [{ title: `Premium · ${s.server}`.slice(0, 256), description: state, color: s.active ? 0xa855f7 : COLORS.neutral, fields }] };
}

export const PREMIUM_COMMANDS: CommandDef[] = [{
  name: 'premium', description: 'Premium dieses Servers: Status ansehen oder Code einlösen',
  subcommands: [
    { name: 'status', description: 'Zeigt, ob dieser Server Premium hat und welche Module dazugehören' },
    { name: 'einloesen', description: 'Premium-Code für diesen Server einlösen (nur Server-Admins)', options: [{ name: 'code', description: 'z. B. PREM-ABCD-EFGH-JKMN', type: 'string', required: true, maxLength: 40 }] },
  ],
  async run(c) {
    if (!c.guildId) return errorReply('Premium gilt je Server – bitte den Befehl auf dem Server benutzen.');
    try {
      if (c.opts._sub === 'einloesen') {
        const code = String(c.opts.code ?? '').trim();
        if (!code) return errorReply('Bitte den Premium-Code angeben.');
        const r = await c.api.asUser<{ expiresAt: string | null; permanent: boolean; added: string }>(c.discordId, 'POST', '/premium/redeem', { code });
        await c.runtime?.reregister(c.guildId).catch(() => undefined);
        return {
          ephemeral: true,
          embeds: [{ title: '💎 Premium freigeschaltet', color: 0xa855f7, description: r.permanent ? 'Dieser Server hat jetzt **dauerhaft** Premium.' : `**${r.added}** hinzugefügt – Premium läuft bis ${ts(r.expiresAt!, 'D')} (${ts(r.expiresAt!)}).`, fields: [{ name: 'Tipp', value: 'Neue Befehle erscheinen nach wenigen Sekunden; notfalls Discord neu laden.' }] }],
        };
      }
      return premiumStatusReply(await c.api.asUser<PremiumStatus>(c.discordId, 'GET', '/premium'));
    } catch (e) { return mapError(e); }
  },
}];
