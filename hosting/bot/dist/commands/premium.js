"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PREMIUM_COMMANDS = void 0;
exports.premiumStatusReply = premiumStatusReply;
const format_1 = require("../format");
const errors_1 = require("./errors");
const ts = (iso, f = 'R') => `<t:${Math.floor(Date.parse(iso) / 1000)}:${f}>`;
function premiumStatusReply(s) {
    const state = s.active
        ? s.permanent ? '💎 **Premium aktiv** – dauerhaft' : `💎 **Premium aktiv** bis ${ts(s.expiresAt, 'D')} (${ts(s.expiresAt)})`
        : s.expiresAt ? `⚪ **Kein Premium** – abgelaufen ${ts(s.expiresAt)}` : '⚪ **Kein Premium**';
    const fields = [];
    if (s.modules.length) {
        fields.push({
            name: 'Premium-Module',
            value: s.modules.map((m) => `${s.active || !s.enforced ? '✅' : '🔒'} ${m.name}`).join('\n').slice(0, 1024),
        });
    }
    if (s.extras?.length) {
        fields.push({ name: 'Nur mit Premium', value: s.extras.map((x) => `${x.locked ? '🔒' : '✅'} ${x.name}`).join('\n').slice(0, 1024) });
        if (!s.active && s.enforced && s.freeLimits?.length)
            fields.push({ name: 'Grenzen ohne Premium', value: s.freeLimits.map((l) => `${l.label}: höchstens ${l.max}`).join('\n').slice(0, 1024) });
    }
    if (!s.enforced)
        fields.push({ name: 'Hinweis', value: 'Zurzeit sind alle Module auch ohne Premium freigeschaltet.' });
    if (!s.active && (s.info || s.link))
        fields.push({ name: 'Premium bekommen', value: [s.info, s.link].filter(Boolean).join('\n').slice(0, 1024) });
    if (s.expiringSoon)
        fields.push({ name: '⏳ Läuft bald ab', value: `Noch ${s.daysLeft === 1 ? '1 Tag' : `${s.daysLeft} Tage`}. Verlängern mit \`/premium einloesen\`.` });
    return { ephemeral: true, embeds: [{ title: `Premium · ${s.server}`.slice(0, 256), description: state, color: s.active ? 0xa855f7 : format_1.COLORS.neutral, fields }] };
}
exports.PREMIUM_COMMANDS = [{
        name: 'premium', description: 'Premium dieses Servers: Status ansehen oder Code einlösen',
        subcommands: [
            { name: 'status', description: 'Zeigt, ob dieser Server Premium hat und welche Module dazugehören' },
            { name: 'einloesen', description: 'Premium-Code für diesen Server einlösen (nur Server-Admins)', options: [{ name: 'code', description: 'z. B. PREM-ABCD-EFGH-JKMN', type: 'string', required: true, maxLength: 40 }] },
        ],
        async run(c) {
            if (!c.guildId)
                return (0, format_1.errorReply)('Premium gilt je Server – bitte den Befehl auf dem Server benutzen.');
            try {
                if (c.opts._sub === 'einloesen') {
                    const code = String(c.opts.code ?? '').trim();
                    if (!code)
                        return (0, format_1.errorReply)('Bitte den Premium-Code angeben.');
                    const r = await c.api.asUser(c.discordId, 'POST', '/premium/redeem', { code });
                    await c.runtime?.reregister(c.guildId).catch(() => undefined);
                    return {
                        ephemeral: true,
                        embeds: [{ title: '💎 Premium freigeschaltet', color: 0xa855f7, description: r.permanent ? 'Dieser Server hat jetzt **dauerhaft** Premium.' : `**${r.added}** hinzugefügt – Premium läuft bis ${ts(r.expiresAt, 'D')} (${ts(r.expiresAt)}).`, fields: [{ name: 'Tipp', value: 'Neue Befehle erscheinen nach wenigen Sekunden; notfalls Discord neu laden.' }] }],
                    };
                }
                return premiumStatusReply(await c.api.asUser(c.discordId, 'GET', '/premium'));
            }
            catch (e) {
                return (0, errors_1.mapError)(e);
            }
        },
    }];
//# sourceMappingURL=premium.js.map