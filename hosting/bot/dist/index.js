"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const discord_tickets_1 = require("./discord-tickets");
const messages_1 = require("./messages");
const staff_lists_1 = require("./staff-lists");
const radio_roles_1 = require("./radio-roles");
const guilds_1 = require("./guilds");
const presence_1 = require("./presence");
const api_1 = require("./api");
const commands_1 = require("./commands");
const features_1 = require("./commands/features");
const qualifications_1 = require("./commands/qualifications");
const config_1 = require("./config");
const format_1 = require("./format");
const live_1 = require("./live");
const outbox_1 = require("./outbox");
const owner_report_1 = require("./owner-report");
const owner_gate_1 = require("./owner-gate");
const roblox_1 = require("./roblox");
const welcome_1 = require("./welcome");
const backup_1 = require("./backup");
const voice_support_1 = require("./voice-support");
const verify_1 = require("./verify");
const message_builder_1 = require("./message-builder");
const message_builder_discord_1 = require("./message-builder-discord");
const format_2 = require("./format");
const reminders_1 = require("./commands/reminders");
const shared_1 = require("@enrp/shared");
const guild_config_1 = require("./guild-config");
const bot_backup_1 = require("./bot-backup");
const access_1 = require("./access");
const branding_1 = require("./branding");
const safety_1 = require("./safety");
const cooldown_1 = require("./cooldown");
const bot_profile_1 = require("./commands/bot-profile");
(0, config_1.loadDotEnv)();
const cfg = (0, config_1.loadConfig)();
// Tokens nie in Logs: bekannte Geheimnisse + typische Token-Muster werden geschwärzt
(0, safety_1.registerSecrets)([cfg.DISCORD_TOKEN, cfg.BOT_API_TOKEN]);
(0, safety_1.installLogRedaction)();
const api = new api_1.HttpApi(cfg.API_URL, cfg.BOT_API_TOKEN);
/** Wartezeit je Nutzer und Slash-Befehl (COMMAND_COOLDOWN_SECONDS, 0 = aus). */
const cooldowns = (0, cooldown_1.createCooldowns)(cfg.COMMAND_COOLDOWN_SECONDS);
/** Einstellungen je Server (/setup) und Bot-Sicherungen (Datei außerhalb des Bot-Ordners + Kopie in der Datenbank). */
const guildConfig = new guild_config_1.GuildConfigStore((0, guild_config_1.apiKeyValue)(api));
const backupDir = cfg.BOT_BACKUP_DIR ? (0, bot_backup_1.defaultBackupDir)({ BOT_BACKUP_DIR: cfg.BOT_BACKUP_DIR }) : (0, bot_backup_1.defaultBackupDir)({});
const backupDirWarning = (0, bot_backup_1.insideProduction)(backupDir, [process.cwd(), ...(typeof __dirname === 'string' ? [__dirname] : [])])
    ? `Der Sicherungsordner ${backupDir} liegt im Bot-/Produktionsordner. Bitte BOT_BACKUP_DIR auf einen Ordner außerhalb setzen (die Kopie in der Datenbank besteht trotzdem).` : null;
const botBackups = new bot_backup_1.BotBackupService(guildConfig, (0, bot_backup_1.fsBackupFiles)(backupDir), (0, guild_config_1.apiKeyValue)(api));
const makeClient = (i) => new discord_js_1.Client({
    intents: [discord_js_1.GatewayIntentBits.Guilds, discord_js_1.GatewayIntentBits.DirectMessages, discord_js_1.GatewayIntentBits.GuildMessages, discord_js_1.GatewayIntentBits.GuildVoiceStates,
        ...(i.content ? [discord_js_1.GatewayIntentBits.MessageContent] : []), ...(i.members ? [discord_js_1.GatewayIntentBits.GuildMembers] : []), ...(i.presences ? [discord_js_1.GatewayIntentBits.GuildPresences] : [])],
    partials: [discord_js_1.Partials.Channel, discord_js_1.Partials.GuildMember], // GuildMember: Austritt auch von Mitgliedern, die nicht im Cache sind
});
/** Reihenfolge der Versuche, falls privilegierte Intents im Developer Portal aus sind. */
const INTENT_STEPS = [
    { content: true, members: true, presences: true }, { content: true, members: true, presences: false },
    { content: true, members: false, presences: false }, { content: false, members: true, presences: true }, { content: false, members: false, presences: false },
];
let intents = INTENT_STEPS[0];
let client = makeClient(intents);
const tickets = (0, discord_tickets_1.createTicketRuntime)(() => client, api);
const toEmbed = (e) => {
    const b = new discord_js_1.EmbedBuilder();
    if (e.title)
        b.setTitle(e.title); // ohne Titel: nur Kopfzeile + Text (z. B. „Shift Management“ wie bei Trident)
    if (e.description)
        b.setDescription(e.description);
    if (e.color !== undefined)
        b.setColor(e.color);
    if (e.fields?.length)
        b.addFields(e.fields.map((f) => ({ name: f.name, value: f.value, inline: f.inline ?? false })));
    if (e.footer)
        b.setFooter({ text: e.footer });
    if (e.thumbnail && /^https:\/\//.test(e.thumbnail))
        b.setThumbnail(e.thumbnail);
    if (e.image && /^(https|attachment):\/\//.test(e.image))
        b.setImage(e.image);
    if (e.author?.name)
        b.setAuthor({ name: e.author.name.slice(0, 256), ...(e.author.iconUrl && /^https:\/\//.test(e.author.iconUrl) ? { iconURL: e.author.iconUrl } : {}) });
    b.setTimestamp(new Date()); // Datum/Uhrzeit unten in jeder Bot-Nachricht (Discord zeigt sie in der Zeitzone des Lesers)
    return b;
};
const STYLE = { primary: discord_js_1.ButtonStyle.Primary, secondary: discord_js_1.ButtonStyle.Secondary, success: discord_js_1.ButtonStyle.Success, danger: discord_js_1.ButtonStyle.Danger };
/** Buttons in Reihen zu je max. 5 (Discord-Limit). */
const toRows = (buttons = []) => {
    const rows = [];
    for (let i = 0; i < buttons.length && rows.length < 5; i += 5) {
        rows.push(new discord_js_1.ActionRowBuilder().addComponents(buttons.slice(i, i + 5).map((b) => {
            const x = b.url ? new discord_js_1.ButtonBuilder().setURL(b.url).setLabel(b.label).setStyle(discord_js_1.ButtonStyle.Link) : new discord_js_1.ButtonBuilder().setCustomId(b.id).setLabel(b.label).setStyle(STYLE[b.style]);
            if (b.emoji)
                x.setEmoji(b.emoji);
            if (b.disabled)
                x.setDisabled(true);
            return x;
        })));
    }
    return rows;
};
/**
 * Kasten ohne Farbstreifen (Discord-Komponenten): Titel, Trennlinie, Text, Buttons, Datum/Uhrzeit – wie das Panel des alten Bots.
 * Pings stehen als eigene Zeile über dem Kasten. Nachrichten mit Komponenten haben keinen `content` und keine Embeds.
 */
const sep = () => new discord_js_1.SeparatorBuilder().setDivider(true).setSpacing(discord_js_1.SeparatorSpacingSize.Large);
const toBox = (list, buttons, ping) => [
    ...(ping ? [new discord_js_1.TextDisplayBuilder().setContent(ping)] : []),
    ...list.map((e, i) => {
        const c = new discord_js_1.ContainerBuilder();
        if (e.author?.name)
            c.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(`**${e.author.name}**`));
        c.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(e.heading === 'small' ? `### ${e.title}` : e.heading ? `# ${e.title}` : `**${e.title}**`));
        if (e.description) {
            if (e.heading === true)
                c.addSeparatorComponents(sep());
            c.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(e.description));
        }
        for (const f of e.fields ?? [])
            c.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(`**${f.name}**\n${f.value}`));
        const rows = i === list.length - 1 ? toRows(buttons) : [];
        if (rows.length)
            c.addSeparatorComponents(sep()).addActionRowComponents(...rows);
        if (e.stamp && !Number.isNaN(Date.parse(e.stamp)))
            c.addSeparatorComponents(sep()).addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(`<t:${Math.floor(Date.parse(e.stamp) / 1000)}:f>`));
        return c;
    }),
];
/** Auswahlmenüs als eigene Reihen über den Buttons. */
const toComponents = (buttons, select, selects = []) => (0, discord_tickets_1.componentsOf)(buttons, [...(select ? [select] : []), ...selects]);
const toModal = (m) => (0, discord_tickets_1.modalOf)(m);
const filesOf = (r) => (r.files?.length ? { files: r.files.map((f) => ({ attachment: Buffer.from(f.data, 'utf8'), name: f.name })) } : {});
const replyPayload = (r) => (r.embeds?.[0]?.box
    // Kasten wie bei Trident: Buttons darunter, außerhalb des Kastens
    ? { components: [...toBox(r.embeds), ...toComponents(r.buttons, r.select, r.selects)], flags: discord_js_1.MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } }
    : { content: r.content ?? '', embeds: (r.embeds ?? []).map(toEmbed), components: toComponents(r.buttons, r.select, r.selects), allowedMentions: { parse: [] }, ...filesOf(r) });
const TICKET_PREFIX = 'ticket-';
const ticketName = (userName, userId) => `${TICKET_PREFIX}${userName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || userId}`;
/** Echte Discord-Umsetzung der Plattform-Aktionen (in Tests ein Fake). */
const platform = {
    async setRole(guildId, userId, roleId, on) {
        const member = await (await client.guilds.fetch(guildId)).members.fetch(userId);
        if (on)
            await member.roles.add(roleId, 'EN Polizei');
        else
            await member.roles.remove(roleId, 'EN Polizei');
    },
    async createTicketChannel({ guildId, userId, userName, categoryId, staffRoleId, extraUserIds = [] }) {
        const guild = await client.guilds.fetch(guildId);
        const channels = await guild.channels.fetch();
        // Ein offenes Ticket pro Person: erkannt an der Benutzer-ID im Channel-Thema
        const existing = channels.find((c) => c?.type === discord_js_1.ChannelType.GuildText && c.name.startsWith(TICKET_PREFIX) && c.topic?.includes(`(${userId})`));
        if (existing)
            return { channelId: existing.id, existing: true };
        const view = [discord_js_1.PermissionFlagsBits.ViewChannel, discord_js_1.PermissionFlagsBits.SendMessages, discord_js_1.PermissionFlagsBits.ReadMessageHistory, discord_js_1.PermissionFlagsBits.AttachFiles];
        const ch = await guild.channels.create({
            name: ticketName(userName, userId), type: discord_js_1.ChannelType.GuildText, topic: `Support-Ticket von ${userName} (${userId})`,
            ...(categoryId && channels.get(categoryId)?.type === discord_js_1.ChannelType.GuildCategory ? { parent: categoryId } : {}),
            permissionOverwrites: [
                { id: guild.roles.everyone.id, type: discord_js_1.OverwriteType.Role, deny: [discord_js_1.PermissionFlagsBits.ViewChannel] },
                { id: userId, type: discord_js_1.OverwriteType.Member, allow: view },
                { id: client.user.id, type: discord_js_1.OverwriteType.Member, allow: [...view, discord_js_1.PermissionFlagsBits.ManageChannels] },
                ...(staffRoleId ? [{ id: staffRoleId, type: discord_js_1.OverwriteType.Role, allow: view }] : []),
                ...extraUserIds.filter((id) => id !== userId).map((id) => ({ id, type: discord_js_1.OverwriteType.Member, allow: view })),
            ],
        });
        return { channelId: ch.id, existing: false };
    },
    async deleteChannel(channelId, delayMs = 0) {
        const ch = await client.channels.fetch(channelId);
        // Sicherheitsnetz: der Bot löscht ausschließlich eigene Ticket-Channels
        if (!ch || ch.type !== discord_js_1.ChannelType.GuildText || !ch.name.startsWith(TICKET_PREFIX))
            throw new Error('not a ticket channel');
        setTimeout(() => void ch.delete('Support-Ticket geschlossen').catch((e) => console.error('ticket delete failed:', e instanceof Error ? e.message : e)), delayMs);
    },
    async sendDirectMessage(userId, text) {
        await (await client.users.fetch(userId)).send({ content: text, allowedMentions: { parse: [] } });
    },
    async sendDm(userId, { embed, buttons, select }) {
        const m = await (await client.users.fetch(userId)).send({ embeds: [toEmbed(embed)], components: toComponents(buttons, select), allowedMentions: { parse: [] } });
        return { channelId: m.channelId, messageId: m.id };
    },
    async postOrEdit({ channelId, messageId, embed, buttons }) {
        const ch = await client.channels.fetch(channelId);
        if (!ch?.isSendable() || !('messages' in ch))
            throw new Error(`channel ${channelId} is not a text channel the bot can post in`);
        if (embed.box) {
            const box = { components: toBox([embed], buttons), flags: discord_js_1.MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
            const old = messageId ? await ch.messages.fetch(messageId).catch(() => null) : null;
            if (old?.flags.has(discord_js_1.MessageFlags.IsComponentsV2)) {
                await old.edit(box);
                return old.id;
            }
            // ältere Embed-Nachricht lässt sich nicht in einen Kasten umbauen → ersetzen
            if (old)
                await old.delete().catch(() => undefined);
            return (await ch.send(box)).id;
        }
        const payload = { embeds: [toEmbed(embed)], components: toRows(buttons), allowedMentions: { parse: [] } };
        if (messageId) {
            const old = await ch.messages.fetch(messageId).catch(() => null); // gelöscht → neu senden
            if (old) {
                await old.edit(payload);
                return old.id;
            }
        }
        return (await ch.send(payload)).id;
    },
    async deleteMessage(channelId, messageId) {
        const ch = await client.channels.fetch(channelId);
        if (ch?.isSendable() && 'messages' in ch)
            await ch.messages.delete(messageId);
    },
    async postPanel({ channelId, embed, buttons, select }) {
        const ch = await client.channels.fetch(channelId);
        if (!ch?.isSendable())
            throw new Error(`channel ${channelId} is not a text channel the bot can post in`);
        await ch.send({ embeds: [toEmbed(embed)], components: toComponents(buttons, select), allowedMentions: { parse: [] } });
    },
};
const live = (0, live_1.createLive)(api, platform);
const staffLists = (0, staff_lists_1.createStaffLists)(() => client, api);
/** Funk-Whitelist: Discord-Rollenstände an die API melden (die Regeln wendet nur das System an). */
const radioRoles = (0, radio_roles_1.createRadioRoleSync)(api, {
    async members(guildId) {
        const g = await client.guilds.fetch(guildId);
        // ohne Intent „Server Members“ nur der Cache – das System bekommt dann nur, was der Bot kennt
        const list = await g.members.fetch().catch(() => g.members.cache);
        return [...list.values()].filter((m) => !m.user.bot).map((m) => ({ id: m.id, name: m.displayName, roleIds: [...m.roles.cache.keys()].filter((r) => r !== g.id) }));
    },
});
/** Willkommen & Abschied, Aktion beim Verlassen (braucht den „Server Members“-Intent). */
const welcome = (0, welcome_1.createWelcome)(api, {
    async post(channelId, m) {
        const ch = await client.channels.fetch(channelId);
        if (!ch?.isSendable())
            throw new Error(`channel ${channelId} is not a text channel the bot can post in`);
        await ch.send({ ...(m.content ? { content: m.content } : {}), embeds: [toEmbed(m.embed)], ...(m.file ? { files: [{ attachment: m.file.data, name: m.file.name }] } : {}), allowedMentions: { parse: [], users: m.mentionUserIds ?? [] } });
    },
    async dm(userId, text) { await platform.sendDirectMessage(userId, text); },
    async addRoles(guildId, userId, roleIds) {
        const guild = await client.guilds.fetch(guildId);
        const ids = roleIds.filter((r) => guild.roles.cache.has(r));
        if (ids.length)
            await (await guild.members.fetch(userId)).roles.add(ids, 'EN Polizei: Willkommen');
    },
}, console.error, async (guildId, kind) => (0, guild_config_1.setupWelcome)(await guildConfig.get(guildId), kind));
/** Roblox-Verifizierung: Rollen und Nickname setzen (nur was nötig ist); liefert verständliche Hinweise, was nicht ging. */
async function applyVerify(guildId, userId, a) {
    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(userId);
    const me = guild.members.me ?? await guild.members.fetchMe();
    const problems = [];
    const usable = (ids) => ids.filter((r) => {
        const role = guild.roles.cache.get(r);
        if (!role)
            return false;
        if (role.position >= me.roles.highest.position) {
            problems.push(`Rolle „${role.name}“ steht über der Bot-Rolle`);
            return false;
        }
        return true;
    });
    const remove = usable(a.remove.filter((r) => member.roles.cache.has(r)));
    const add = usable(a.add.filter((r) => !member.roles.cache.has(r)));
    try {
        if (remove.length)
            await member.roles.remove(remove, 'EN Polizei: Roblox-Verifizierung');
        if (add.length)
            await member.roles.add(add, 'EN Polizei: Roblox-Verifizierung');
    }
    catch {
        problems.push('Rollen konnten nicht gesetzt werden (fehlt dem Bot „Rollen verwalten“?)');
    }
    if (a.nickname && member.nickname !== a.nickname && member.displayName !== a.nickname) {
        if (member.id === guild.ownerId)
            problems.push('Den Server-Besitzer kann der Bot nicht umbenennen');
        else if (!member.manageable)
            problems.push('Nickname nicht geändert (deine Rolle steht über der Bot-Rolle)');
        else
            await member.setNickname(a.nickname, 'EN Polizei: Roblox-Verifizierung').catch(() => problems.push('Nickname nicht geändert (fehlt dem Bot „Spitznamen verwalten“?)'));
    }
    return [...new Set(problems)];
}
const verify = (0, verify_1.createVerify)(api, {
    apply: applyVerify,
    async guildsOf(userId) {
        const out = [];
        for (const g of client.guilds.cache.values()) {
            const m = await g.members.fetch(userId).catch(() => null);
            if (m)
                out.push({ guildId: g.id, displayName: m.user.username });
        }
        return out;
    },
});
/** Sprach-Support: Warteraum → Support-Fall → eigener Sprachkanal (braucht GuildVoiceStates, „Kanäle verwalten“, „Mitglieder verschieben“). */
const VOICE_TALK = [discord_js_1.PermissionFlagsBits.ViewChannel, discord_js_1.PermissionFlagsBits.Connect, discord_js_1.PermissionFlagsBits.Speak, discord_js_1.PermissionFlagsBits.Stream, discord_js_1.PermissionFlagsBits.UseVAD];
const voiceSupport = (0, voice_support_1.createVoiceSupport)(api, {
    async post(channelId, m) {
        const ch = await client.channels.fetch(channelId);
        if (!ch?.isSendable())
            throw new Error(`channel ${channelId} is not a text channel the bot can post in`);
        return (await ch.send((0, discord_tickets_1.payloadOf)(m))).id;
    },
    async edit(channelId, messageId, m) {
        const ch = await client.channels.fetch(channelId);
        if (!ch?.isTextBased() || !('messages' in ch))
            return;
        const msg = await ch.messages.fetch(messageId).catch(() => null);
        if (msg)
            await msg.edit({ ...(0, discord_tickets_1.payloadOf)(m), content: m.content ?? '' });
    },
    async dm(userId, m) { await (await client.users.fetch(userId)).send((0, discord_tickets_1.payloadOf)(m)); },
    members(channelId) {
        const ch = client.channels.cache.get(channelId);
        return ch?.isVoiceBased() ? [...ch.members.keys()] : [];
    },
    voiceChannelOf(guildId, userId) { return client.guilds.cache.get(guildId)?.voiceStates.cache.get(userId)?.channelId ?? null; },
    async createVoice({ guildId, name, nearChannelId, userId, teamRoleId }) {
        const guild = await client.guilds.fetch(guildId);
        const near = await guild.channels.fetch(nearChannelId).catch(() => null);
        const ch = await guild.channels.create({
            name, type: discord_js_1.ChannelType.GuildVoice, ...(near?.parentId ? { parent: near.parentId } : {}), reason: 'EN Polizei: Sprach-Support',
            permissionOverwrites: [
                { id: guild.roles.everyone.id, type: discord_js_1.OverwriteType.Role, deny: [discord_js_1.PermissionFlagsBits.ViewChannel, discord_js_1.PermissionFlagsBits.Connect] },
                { id: userId, type: discord_js_1.OverwriteType.Member, allow: VOICE_TALK },
                ...(guild.roles.cache.has(teamRoleId) ? [{ id: teamRoleId, type: discord_js_1.OverwriteType.Role, allow: [...VOICE_TALK, discord_js_1.PermissionFlagsBits.MoveMembers] }] : []),
                { id: client.user.id, type: discord_js_1.OverwriteType.Member, allow: [discord_js_1.PermissionFlagsBits.ViewChannel, discord_js_1.PermissionFlagsBits.Connect, discord_js_1.PermissionFlagsBits.MoveMembers, discord_js_1.PermissionFlagsBits.ManageChannels] },
            ],
        });
        return ch.id;
    },
    async move(guildId, userId, channelId) {
        const member = await (await client.guilds.fetch(guildId)).members.fetch(userId).catch(() => null);
        if (!member?.voice.channelId)
            return false;
        await member.voice.setChannel(channelId, 'EN Polizei: Sprach-Support');
        return true;
    },
    async deleteChannel(channelId) {
        const ch = await client.channels.fetch(channelId).catch(() => null);
        // Sicherheitsnetz: nur Sprachkanäle (die das System als selbst angelegt meldet)
        if (ch?.type === discord_js_1.ChannelType.GuildVoice)
            await ch.delete('EN Polizei: Support-Fall geschlossen');
    },
    async thread(channelId, messageId, name) {
        const ch = await client.channels.fetch(channelId);
        if (!ch?.isTextBased() || !('messages' in ch))
            return null;
        const msg = await ch.messages.fetch(messageId);
        return (await msg.startThread({ name: name.slice(0, 100), autoArchiveDuration: 1440 })).id;
    },
    async threadPost(threadId, text) {
        const ch = await client.channels.fetch(threadId);
        if (ch?.isSendable())
            await ch.send({ content: text.slice(0, 2000), allowedMentions: { parse: [] } });
    },
});
/** Rollen/Rechte frisch von Discord (nicht aus der Interaktion) – kurz gemerkt, damit eine Interaktion nur einmal lädt. */
const memberMemo = new Map();
const access = {
    async member(guildId, userId) {
        const key = `${guildId}:${userId}`;
        const hit = memberMemo.get(key);
        if (hit && Date.now() - hit.at < 3_000)
            return hit.m;
        const guild = await client.guilds.fetch(guildId);
        const m = await guild.members.fetch({ user: userId, force: true }).catch((e) => { if (e?.code === 10007 || e?.code === 10013)
            return null; throw e; });
        const out = m ? { userId, roleIds: [...m.roles.cache.keys()].filter((r) => r !== guild.id), isOwner: guild.ownerId === userId, administrator: m.permissions.has(discord_js_1.PermissionFlagsBits.Administrator), manageGuild: m.permissions.has(discord_js_1.PermissionFlagsBits.ManageGuild) } : null;
        if (memberMemo.size > 500)
            memberMemo.clear();
        memberMemo.set(key, { at: Date.now(), m: out });
        return out;
    },
    config: (guildId) => guildConfig.get(guildId),
};
/** Rechte des Bots, Kanäle und Rollen eines Servers (Diagnose, Wiederherstellungsplan). */
async function guildSnapshot(guildId) {
    const g = await client.guilds.fetch(guildId).catch(() => null);
    if (!g)
        return null;
    const me = g.members.me ?? await g.members.fetchMe().catch(() => null);
    if (!me)
        return null;
    await g.channels.fetch().catch(() => undefined);
    const kindOf = (t) => (t === discord_js_1.ChannelType.GuildText || t === discord_js_1.ChannelType.GuildAnnouncement ? 'text' : t === discord_js_1.ChannelType.GuildVoice || t === discord_js_1.ChannelType.GuildStageVoice ? 'voice' : t === discord_js_1.ChannelType.GuildCategory ? 'category' : 'other');
    return {
        id: g.id, name: g.name, botPermissions: me.permissions.bitfield, botTopRolePosition: me.roles.highest.position,
        channels: [...g.channels.cache.values()].filter((c) => !c.isThread()).slice(0, 500).map((c) => ({ id: c.id, name: c.name, kind: kindOf(c.type), perms: ('permissionsFor' in c ? c.permissionsFor(me)?.bitfield : undefined) ?? 0n })),
        roles: [...g.roles.cache.values()].filter((r) => r.id !== g.id).map((r) => ({ id: r.id, name: r.name, position: r.position, managed: r.managed })),
    };
}
/** Slash-Befehle eines Servers neu registrieren (gesetzt, sobald der Bot bereit ist). */
let registerGuild = null;
const runtime = {
    guildConfig, backups: botBackups, access, backupDirWarning,
    status: () => ({ ready: client.isReady(), wsPing: Math.round(client.ws.ping), uptimeSec: Math.round(process.uptime()), guilds: client.guilds.cache.size, intents: { ...intents } }),
    snapshot: guildSnapshot,
    async apiHealth() {
        const t0 = Date.now();
        const res = await fetch(`${cfg.API_URL}/health`, { signal: AbortSignal.timeout(5000) }).catch(() => null);
        const ms = Date.now() - t0;
        if (!res)
            return { reachable: false, status: 0, ms, authOk: null };
        // Bot-Zugang prüfen, ohne ihn anzuzeigen: eine harmlose Dienst-Route lesen
        const authOk = await api.service('GET', '/bot/config').then(() => true, (e) => (e?.status === 401 || e?.status === 403 ? false : null));
        return { reachable: res.ok, status: res.status, ms, authOk };
    },
    async robloxReachable() {
        // dokumentierte öffentliche Roblox-API (dieselbe wie bei der Namenssuche)
        const res = await fetch('https://users.roblox.com/v1/usernames/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ usernames: ['Roblox'], excludeBannedUsers: false }), signal: AbortSignal.timeout(6000) }).catch(() => null);
        return !!res?.ok;
    },
    async setNickname(guildId, nick) {
        const g = await client.guilds.fetch(guildId).catch(() => null);
        const me = g ? g.members.me ?? await g.members.fetchMe().catch(() => null) : null;
        if (!me)
            return 'Server nicht gefunden.';
        return me.setNickname(nick, 'EN Polizei: Anzeigename aus /setup').then(() => null, () => 'dem Bot fehlt das Recht „Nickname ändern“.');
    },
    async reregister(guildId) { await registerGuild?.(guildId); },
};
/** Gespeicherter Bot-Status (Discord merkt sich die Presence eines Bots nicht). */
const PRESENCE_KEY = 'botpresence';
const botState = (0, guild_config_1.apiKeyValue)(api);
/** /botprofil: Name, Profilbild und Status über die Discord-API (discord.js). */
const botProfile = {
    async isBotOwner(userId) {
        const app = await client.application.fetch();
        const owner = app.owner;
        if (!owner)
            return false;
        return 'members' in owner ? owner.members.has(userId) : owner.id === userId;
    },
    async canChangeNickname(guildId) {
        const g = await client.guilds.fetch(guildId);
        const me = g.members.me ?? await g.members.fetchMe();
        return me.permissions.has(discord_js_1.PermissionFlagsBits.ChangeNickname);
    },
    async setServerNick(guildId, nick) { const g = await client.guilds.fetch(guildId); await g.members.editMe({ nick, reason: 'EN Polizei: /botprofil name' }); },
    async setGlobalName(name) { await client.user.setUsername(name); },
    async download(url, maxBytes) {
        // nur Anhänge von Discord laden (keine beliebigen Adressen)
        const u = new URL(url);
        if (u.protocol !== 'https:' || !/^(cdn\.discordapp\.com|media\.discordapp\.net)$/.test(u.hostname))
            throw new Error('not a Discord attachment');
        const res = await fetch(u, { signal: AbortSignal.timeout(15_000) });
        if (!res.ok || !res.body)
            throw new Error(`HTTP ${res.status}`);
        const tooLarge = () => Object.assign(new Error('too large'), { code: 'TOO_LARGE' });
        if (Number(res.headers.get('content-length') ?? 0) > maxBytes)
            throw tooLarge();
        const parts = [];
        let size = 0;
        for await (const chunk of res.body) {
            size += chunk.length;
            if (size > maxBytes)
                throw tooLarge();
            parts.push(Buffer.from(chunk));
        }
        return Buffer.concat(parts);
    },
    async setServerAvatar(guildId, image) { const g = await client.guilds.fetch(guildId); await g.members.editMe({ avatar: image, reason: 'EN Polizei: /botprofil avatar' }); },
    async setGlobalAvatar(image) { await client.user.setAvatar(image); },
    async setPresence(p) { currentPresence = p; client.user.setPresence((0, bot_profile_1.toPresenceData)(p)); },
    loadPresence: async () => (await botState.get(PRESENCE_KEY)),
    savePresence: (p) => botState.put(PRESENCE_KEY, p),
};
/** Zuletzt gesetzter Status – nach einer neuen Verbindung wieder setzen. */
let currentPresence = null;
/** Owner-Bereich im Dashboard: Live-Feed + Bot-Status (startet mit dem Bot). */
let ownerFeed = null;
/** Sperren & Wartung des Bot-Owners (Stand alle 30 s von der API). */
const ownerGate = new owner_gate_1.OwnerGate(api, () => (client.isReady() ? client : null));
let stopGate = null;
const DENIED = (0, format_1.errorReply)('Die Rechteprüfung ist fehlgeschlagen – Aktion aus Sicherheitsgründen abgelehnt. Bitte erneut versuchen.');
/** Modul eines Buttons/Menüs (Präfix) – für ausgeblendete Module im Bot. */
const INTERACTION_MODULES = { duty: 'shift_logs', shift: 'shift_logs', leave: 'personnel', trn: 'personnel', exam: 'personnel', quali: 'applications', support: 'support', tk: 'support', cad: 'cad', rwreq: 'communication', drep: 'reports' };
/**
 * Zentrale Vorprüfung jeder Interaktion: im Bot ausgeblendetes Modul → Hinweis (Daten bleiben), dann Stufen-Richtlinie
 * (frische Discord-Rollen). Die Rechte im System prüft die API zusätzlich bei jedem Aufruf.
 */
async function preflight(guildId, userId, key, module) {
    if (guildId && module !== 'core') {
        const gc = await guildConfig.get(guildId).catch(() => null);
        if (gc?.modules.disabled.includes(module))
            return (0, format_1.errorReply)(`Das Modul „${guild_config_1.TOGGLE_MODULES.find((m) => m.key === module)?.name ?? module}“ ist auf diesem Server im Bot ausgeblendet. Die Daten bleiben erhalten – ein Serveradministrator kann es unter \`/setup\` → Module wieder einschalten.`);
    }
    return (0, access_1.authorize)(access, { guildId: guildId ?? undefined, userId }, key);
}
/** Mitglied (auch teilweise geladen) → Daten für Platzhalter. */
function memberEvent(m) {
    if (!m.user)
        return null;
    return { id: m.id, guildId: m.guild.id, bot: m.user.bot, username: m.user.username, displayName: m.displayName ?? m.user.username, server: m.guild.name, memberCount: m.guild.memberCount, createdAt: m.user.createdAt, avatar: m.user.displayAvatarURL({ size: 256 }) };
}
function addOptions(b, options = []) {
    for (const o of options) {
        const common = (x) => { x.setName(o.name); x.setDescription(o.description); x.setRequired(!!o.required); };
        if (o.type === 'string')
            b.addStringOption((x) => { common(x); if (o.maxLength)
                x.setMaxLength(o.maxLength); if (o.autocomplete)
                x.setAutocomplete(true);
            else if (o.choices)
                x.addChoices(...o.choices); return x; });
        else if (o.type === 'integer')
            b.addIntegerOption((x) => { common(x); if (o.min !== undefined)
                x.setMinValue(o.min); if (o.max !== undefined)
                x.setMaxValue(o.max); return x; });
        else if (o.type === 'boolean')
            b.addBooleanOption((x) => { common(x); return x; });
        else if (o.type === 'user')
            b.addUserOption((x) => { common(x); return x; });
        else if (o.type === 'role')
            b.addRoleOption((x) => { common(x); return x; });
        else if (o.type === 'attachment')
            b.addAttachmentOption((x) => { common(x); return x; });
        else
            b.addNumberOption((x) => { common(x); if (o.min !== undefined)
                x.setMinValue(o.min); if (o.max !== undefined)
                x.setMaxValue(o.max); return x; });
    }
}
function toBuilder(def) {
    const b = new discord_js_1.SlashCommandBuilder().setName(def.name).setDescription(def.description);
    if (def.subcommands?.length)
        for (const sc of def.subcommands)
            b.addSubcommand((x) => { x.setName(sc.name).setDescription(sc.description); addOptions(x, sc.options); return x; });
    else
        addOptions(b, def.options);
    return b.toJSON();
}
/** Server-Beitritt des Mitglieds (voller GuildMember oder rohe API-Daten). */
function joinedAtOf(m) {
    const x = m;
    const t = x?.joinedTimestamp ?? (x?.joined_at ? Date.parse(x.joined_at) : NaN);
    return typeof t === 'number' && Number.isFinite(t) ? new Date(t).toISOString() : undefined;
}
/** Nach einer Entscheidung: Bewerbungs-Nachricht einfärben, Feld „Entscheidung“ anhängen, Entscheidungs-Buttons entfernen. */
async function markDecided(message, d) {
    const embeds = message.embeds.map((e, i, all) => {
        const b = discord_js_1.EmbedBuilder.from(e).setColor(d.color);
        if (i === all.length - 1)
            b.setFields([...(e.fields ?? []).filter((f) => f.name !== 'Entscheidung'), { name: 'Entscheidung', value: d.text.slice(0, 1024) }]); // nur einmal, auch wenn Button und Dashboard beide melden
        return b;
    });
    // Entscheidungs-Buttons weg; mit `badge` stattdessen ein ausgegrauter Button wie bei Trident („Angenommen“)
    const badge = d.badge ? new discord_js_1.ButtonBuilder().setCustomId('decided').setLabel(d.badge.label).setStyle(STYLE[d.badge.style]).setDisabled(true) : null;
    if (badge && d.badge?.emoji)
        badge.setEmoji(d.badge.emoji);
    const rows = [];
    for (const row of message.components) {
        if (!('components' in row))
            continue;
        const kept = row.components.filter((c) => c.type === discord_js_1.ComponentType.Button && !/^(quali|leave):x?(decide|reason):|^rwreq:(approve|reject):/.test(c.customId ?? '') && !(badge && c.customId === 'decided'));
        if (kept.length)
            rows.push(new discord_js_1.ActionRowBuilder().addComponents(kept.map((c) => discord_js_1.ButtonBuilder.from(c))));
    }
    if (badge) {
        if (rows[0] && rows[0].components.length < 5)
            rows[0].components.unshift(badge);
        else
            rows.unshift(new discord_js_1.ActionRowBuilder().addComponents(badge));
    }
    await message.edit({ ...(d.note ? { content: d.note.slice(0, 2000) } : {}), embeds, components: rows, allowedMentions: { parse: [] } });
}
/** Gemeinsamer Kontext für Befehle, Buttons und Formulare. */
function baseCtx(i) {
    const perms = i.memberPermissions;
    return {
        discordId: i.user.id, interactionId: i.id, api, platform, userName: i.user.username, userAvatar: i.user.displayAvatarURL({ size: 64 }), memberJoinedAt: joinedAtOf(i.member),
        guildId: i.guildId ?? undefined, channelId: i.channelId ?? undefined,
        ...(i.guild ? { guildName: i.guild.name, ...(i.guild.iconURL({ size: 64 }) ? { guildIcon: i.guild.iconURL({ size: 64 }) } : {}) } : {}),
        isGuildAdmin: !!perms && (perms.has(discord_js_1.PermissionFlagsBits.ManageGuild) || perms.has(discord_js_1.PermissionFlagsBits.Administrator)),
        config: () => api.service('GET', '/bot/config'),
        refreshLive: (kind, o) => live.refresh(kind, o),
        robloxLookup: (name) => (0, roblox_1.robloxLookup)(name),
        memberRoleIds: rolesOf(i.member),
        applyEffects: (effects) => tickets.apply(effects),
        listCategories: (guildId) => tickets.listCategories(guildId),
        userNameOf: (id) => client.users.fetch(id).then((u) => u.username, () => null),
        userAvatarOf: (id) => client.users.fetch(id).then((u) => u.displayAvatarURL({ size: 64 }), () => null),
        voiceSupport,
        runtime,
        botProfile,
        verifyApply: (guildId, userId, a) => applyVerify(guildId, userId, a),
        userDisplayName: displayNameOf(i.member) ?? i.user.globalName ?? i.user.username,
        discord: {
            post: (channelId, message, asUser) => (asUser ? (0, messages_1.postAsUser)(client, api, channelId, message, asUser) : (0, messages_1.postOrUpdate)(client, api, { channelId, message, forceNew: true })),
            deleteMessage: (channelId, messageId) => (0, messages_1.deleteMessage)(client, channelId, messageId),
            addRoles: async (guildId, userId, roleIds) => {
                const g = client.guilds.cache.get(guildId);
                const m = await g?.members.fetch(userId).catch(() => null);
                const add = roleIds.filter((r) => g?.roles.cache.has(r) && !m?.roles.cache.has(r));
                if (m && add.length)
                    await m.roles.add(add, 'EN Polizei: Formular-Panel');
            },
            setRole: async (guildId, userId, roleId, mode) => {
                const g = await client.guilds.fetch(guildId);
                const role = g.roles.cache.get(roleId) ?? await g.roles.fetch(roleId).catch(() => null);
                if (!role || role.managed)
                    throw new Error('Die Rolle gibt es nicht (mehr).');
                const m = await g.members.fetch(userId);
                const has = m.roles.cache.has(roleId);
                if ((mode === 'toggle' && has) || mode === 'remove') {
                    if (!has)
                        return 'unchanged';
                    await m.roles.remove(roleId, 'EN Polizei: Message-Builder-Button');
                    return 'removed';
                }
                if (has)
                    return 'unchanged';
                await m.roles.add(roleId, 'EN Polizei: Message-Builder-Button');
                return 'added';
            },
        },
    };
}
/** Anzeigename des Mitglieds auf dem Server (voller GuildMember oder rohe API-Daten). */
function displayNameOf(m) {
    const x = m;
    return x?.displayName ?? x?.nick ?? undefined;
}
/** Rollen-IDs des Mitglieds (voller GuildMember oder rohe API-Daten). */
function rolesOf(m) {
    const x = m;
    if (!x?.roles)
        return [];
    return Array.isArray(x.roles) ? x.roles : [...(x.roles.cache?.keys() ?? [])];
}
async function safeRun(label, fn) {
    let r;
    try {
        r = await fn();
    }
    catch (e) {
        console.error(`${label} failed:`, e instanceof Error ? e.message : e);
        return (0, commands_1.mapError)(e);
    }
    // „Farben auf alle Bot-Antworten anwenden“ (/setup)
    const g = api_1.guildScope.getStore();
    return g ? (0, branding_1.brandReply)(r, await guildConfig.get(g).catch(() => null)) : r;
}
async function handleCommand(i) {
    const def = (0, commands_1.byName)(i.commandName);
    if (!def)
        return;
    const opts = {};
    const sub = def.subcommands?.length ? i.options.getSubcommand(false) ?? undefined : undefined;
    if (sub)
        opts._sub = sub;
    const attachments = {};
    for (const o of (sub ? def.subcommands?.find((x) => x.name === sub)?.options : def.options) ?? []) {
        if (o.type === 'attachment') {
            const a = i.options.getAttachment(o.name);
            if (a)
                attachments[o.name] = { url: a.url, name: a.name, contentType: a.contentType, size: a.size };
            continue;
        }
        const v = i.options.get(o.name)?.value;
        opts[o.name] = typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : undefined;
    }
    const policyKey = sub ? `${def.name} ${sub}` : def.name;
    const wait = cooldowns.hit(i.user.id, policyKey);
    if (wait !== null) {
        await i.reply({ content: (0, cooldown_1.cooldownText)(wait), flags: discord_js_1.MessageFlags.Ephemeral, allowedMentions: { parse: [] } });
        return;
    }
    if (def.opensModal) {
        // Formulare müssen die erste Antwort sein – kein deferReply vorher.
        const reply = (await preflight(i.guildId, i.user.id, policyKey, (0, branding_1.moduleOfCommand)(def.name)).catch(() => DENIED)) ?? await safeRun(`command ${def.name}`, () => def.run({ ...baseCtx(i), opts, attachments }));
        if (reply.modal)
            await i.showModal(toModal(reply.modal));
        else {
            const p = replyPayload(reply);
            await i.reply({ ...p, flags: ('flags' in p ? (p.flags ?? 0) : 0) | discord_js_1.MessageFlags.Ephemeral });
        }
        return;
    }
    // Antworten sind nur für den Aufrufer sichtbar (Daten gehören nicht in öffentliche Channels) – außer bei ausdrücklich öffentlichen Befehlen
    const pub = !!def.publicReply?.(opts);
    await i.deferReply(pub ? {} : { flags: discord_js_1.MessageFlags.Ephemeral });
    const reply = (await preflight(i.guildId, i.user.id, policyKey, (0, branding_1.moduleOfCommand)(def.name)).catch(() => DENIED)) ?? await safeRun(`command ${def.name}`, () => def.run({ ...baseCtx(i), opts, attachments }));
    if (pub && reply.ephemeral) {
        // Fehler o. Ä. eines öffentlichen Befehls: öffentliche „denkt nach“-Antwort weg, Hinweis nur für den Aufrufer
        await i.deleteReply().catch(() => undefined);
        const p = replyPayload(reply);
        await i.followUp({ ...p, flags: ('flags' in p ? (p.flags ?? 0) : 0) | discord_js_1.MessageFlags.Ephemeral });
        return;
    }
    await i.editReply(replyPayload(reply));
}
/** Vorschläge beim Tippen (z. B. Schichtart bei `/shift manage`). */
async function handleAutocomplete(i) {
    const def = (0, commands_1.byName)(i.commandName);
    const focused = i.options.getFocused(true);
    const sub = def?.subcommands?.length ? i.options.getSubcommand(false) ?? undefined : undefined;
    const list = def?.complete ? await def.complete({ ...baseCtx(i), opts: sub ? { _sub: sub } : {} }, focused.name, String(focused.value ?? '')).catch(() => []) : [];
    await i.respond(list.slice(0, 25).map((c) => ({ name: c.name.slice(0, 100), value: c.value.slice(0, 100) })));
}
/**
 * Auswahlmenü in einer öffentlichen Nachricht (Panels): Discord lässt die gewählte Option sonst stehen
 * („K9“ bleibt ausgewählt) – Nachricht mit denselben Komponenten neu speichern, damit das Menü wieder leer ist.
 */
async function resetSelect(i) {
    if (i.message.flags.has(discord_js_1.MessageFlags.Ephemeral))
        return;
    await i.message.edit({ components: i.message.components }).catch((e) => console.error('could not reset select menu:', e instanceof Error ? e.message : e));
}
async function handleComponent(i) {
    const hit = (0, features_1.interactionFor)(i.customId);
    if (!hit)
        return;
    const check = () => preflight(i.guildId, i.user.id, `${hit.def.prefix}:${hit.args[0] ?? ''}`, INTERACTION_MODULES[hit.def.prefix] ?? 'core').catch(() => DENIED);
    if ((i.isButton() || i.isAnySelectMenu()) && hit.def.opensModal?.(hit.args, i.isAnySelectMenu() ? i.values : undefined)) {
        // Formulare müssen die erste Antwort sein – kein deferReply vorher.
        const reply = (await check()) ?? await safeRun(`interaction ${i.customId}`, () => hit.def.run({ ...baseCtx(i), opts: {}, args: hit.args, ...(i.isAnySelectMenu() ? { values: i.values } : {}) }));
        if (reply.modal)
            await i.showModal(toModal(reply.modal));
        else {
            const p = replyPayload(reply);
            await i.reply({ ...p, flags: ('flags' in p ? (p.flags ?? 0) : 0) | discord_js_1.MessageFlags.Ephemeral });
        }
        if (i.isAnySelectMenu())
            await resetSelect(i);
        return;
    }
    if (hit.def.panel?.(hit.args) && (i.isButton() || i.isAnySelectMenu() || (i.isModalSubmit() && i.isFromMessage()))) {
        // Assistent/Prüfungsseite an Ort und Stelle neu zeichnen; Fehler o. Ä. als eigene, private Antwort
        await i.deferUpdate();
        const fields = i.isModalSubmit() ? Object.fromEntries(i.fields.fields.map((f, id) => [id, 'value' in f ? String(f.value) : ''])) : undefined;
        const reply = (await check()) ?? await safeRun(`interaction ${i.customId}`, () => hit.def.run({ ...baseCtx(i), opts: {}, args: hit.args, ...(fields ? { fields } : {}), ...(i.isModalSubmit() ? { modal: (0, discord_tickets_1.modalValuesOf)(i) } : {}), ...(i.isAnySelectMenu() ? { values: i.values } : {}) }));
        const p = replyPayload(reply);
        if (reply.panel)
            await i.editReply(p);
        else
            await i.followUp({ ...p, flags: ('flags' in p ? (p.flags ?? 0) : 0) | discord_js_1.MessageFlags.Ephemeral });
        return;
    }
    if (i.isButton() && hit.def.updatesMessage?.(hit.args)) {
        // Panel an Ort und Stelle neu zeichnen (wie bei Trident); Fehler o. Ä. ohne Kasten als eigene Antwort
        await i.deferUpdate();
        const reply = (await check()) ?? await safeRun(`interaction ${i.customId}`, () => hit.def.run({ ...baseCtx(i), opts: {}, args: hit.args }));
        const p = replyPayload(reply);
        // Panel als Embed auf einer älteren Kasten-Nachricht: Discord kann Komponenten-Nachrichten nicht zurück in Embeds wandeln → neu posten
        if (reply.panel && !reply.embeds?.[0]?.box && i.message.flags.has(discord_js_1.MessageFlags.IsComponentsV2)) {
            await i.message.delete().catch(() => undefined);
            await i.followUp(p);
        }
        else if (reply.embeds?.[0]?.box || reply.panel)
            await i.editReply(p);
        else
            await i.followUp({ ...p, flags: ('flags' in p ? (p.flags ?? 0) : 0) | discord_js_1.MessageFlags.Ephemeral });
        return;
    }
    await i.deferReply({ flags: discord_js_1.MessageFlags.Ephemeral });
    const fields = i.isModalSubmit() ? Object.fromEntries(i.fields.fields.map((f, id) => [id, 'value' in f ? String(f.value) : ''])) : undefined;
    const modal = i.isModalSubmit() ? (0, discord_tickets_1.modalValuesOf)(i) : undefined;
    const values = i.isAnySelectMenu() ? i.values : undefined;
    const reply = (await check()) ?? await safeRun(`interaction ${i.customId}`, () => hit.def.run({ ...baseCtx(i), opts: {}, args: hit.args, fields, values, modal }));
    await i.editReply(replyPayload(reply));
    const source = i.isModalSubmit() ? (i.isFromMessage() ? i.message : null) : i.message;
    if (reply.decided && source)
        await markDecided(source, reply.decided).catch((e) => console.error('could not update the application message:', e instanceof Error ? e.message : e));
    if (reply.update && source)
        await source.edit({ embeds: (reply.update.embeds ?? []).map(toEmbed), components: toComponents(reply.update.buttons), allowedMentions: { parse: [] } }).catch((e) => console.error('could not update message:', e instanceof Error ? e.message : e));
    else if (i.isAnySelectMenu() && !reply.decided)
        await resetSelect(i);
}
function wire(c) {
    // Verbindungsfehler melden – ein 'error'-Ereignis ohne Listener würde den ganzen Prozess beenden
    c.on('error', (e) => console.error('discord client error:', e.message));
    c.on('shardError', (e, id) => console.error(`discord shard ${id} error:`, e.message));
    c.on('interactionCreate', (i) => {
        // gesperrt oder Wartung: nur ein Hinweis (der Bot-Owner ist ausgenommen; die API prüft Sperren zusätzlich selbst)
        const gate = ownerGate.message(i.user.id, i.guildId ?? null);
        if (gate) {
            if (i.isAutocomplete())
                void i.respond([]).catch(() => undefined);
            else if (i.isRepliable())
                void i.reply({ content: gate, flags: discord_js_1.MessageFlags.Ephemeral, allowedMentions: { parse: [] } }).catch(() => undefined);
            return;
        }
        // Server der Interaktion → API prüft Rechte für genau diesen Server (Server laufen getrennt)
        const task = api_1.guildScope.run(i.guildId ?? null, () => api_1.rolesScope.run(rolesOf(i.member), () => i.isChatInputCommand() ? handleCommand(i) : i.isAutocomplete() ? handleAutocomplete(i) : i.isButton() || i.isModalSubmit() || i.isAnySelectMenu() ? handleComponent(i) : undefined));
        void task?.catch((e) => console.error('interaction failed:', e instanceof Error ? e.message : e));
    });
    c.on('voiceStateUpdate', (o, n) => {
        const user = n.member?.user ?? o.member?.user;
        if (!user)
            return;
        void voiceSupport.onVoiceState({ guildId: n.guild.id, userId: n.id, userName: n.member?.displayName ?? user.username, bot: user.bot, from: o.channelId, to: n.channelId })
            .catch((x) => console.error('voice support failed:', x instanceof Error ? x.message : x));
    });
    c.on('guildMemberAdd', (m) => {
        const e = memberEvent(m);
        if (!e)
            return;
        void welcome.joined(e).catch((x) => console.error('member join failed:', x instanceof Error ? x.message : x));
    });
    c.on('guildMemberRemove', (m) => {
        staffLists.changed();
        const e = memberEvent(m);
        if (e)
            void welcome.left(e).catch((x) => console.error('member leave failed:', x instanceof Error ? x.message : x));
        void radioRoles.memberChanged(m.guild.id, m.id, null, null).catch((x) => console.error('radio whitelist (member left) failed:', x instanceof Error ? x.message : x));
    });
    // Staff-Listen: Rollen oder Name geändert → neu zeichnen (gesammelt)
    c.on('guildMemberUpdate', (o, n) => {
        const rolesChanged = o.roles.cache.size !== n.roles.cache.size || ![...o.roles.cache.keys()].every((r) => n.roles.cache.has(r));
        if (rolesChanged || o.displayName !== n.displayName)
            staffLists.changed();
        // Funk-Whitelist: Rollenänderung sofort melden (o kann ein Teil-Objekt ohne Rollen sein → dann ohne Vorher-Stand)
        if (rolesChanged && !n.user.bot)
            void radioRoles.memberChanged(n.guild.id, n.id, n.displayName, [...n.roles.cache.keys()], o.partial ? undefined : [...o.roles.cache.keys()]).catch((x) => console.error('radio whitelist (roles) failed:', x instanceof Error ? x.message : x));
    });
    // Direktnachrichten: Antworten auf Bewerbungsfragen (Bewerbung bei EN Polizei und Qualifikationen)
    c.on('messageCreate', (m) => {
        if (m.inGuild()) {
            ownerFeed?.push(m);
            void tickets.onMessage(m);
            return;
        } // Verlauf der Support-Tickets
        if (m.author.bot || ownerGate.state?.blockedUsers.includes(m.author.id))
            return;
        void (0, qualifications_1.handleDirectMessage)({ userId: m.author.id, userName: m.author.username, content: m.content, api, sendDm: (u, msg) => platform.sendDm(u, msg), robloxLookup: (n) => (0, roblox_1.robloxLookup)(n), robloxCheck: (n) => (0, roblox_1.robloxCheck)(n) })
            .catch((e) => console.error('direct message handling failed:', e instanceof Error ? e.message : e));
    });
}
setInterval(() => (0, qualifications_1.sweepSessions)(), 10 * 60_000).unref();
/** Rollen auf allen Servern abgleichen, auf denen es sie gibt (Dienst-Rollen). Nur tatsächlich nötige Änderungen. */
async function syncRolesEverywhere(userId, add, remove) {
    for (const g of client.guilds.cache.values()) {
        const present = [...add, ...remove].filter((r) => g.roles.cache.has(r));
        if (!present.length)
            continue;
        const member = await g.members.fetch(userId).catch(() => null);
        if (!member)
            continue;
        const toRemove = remove.filter((r) => g.roles.cache.has(r) && member.roles.cache.has(r));
        const toAdd = add.filter((r) => g.roles.cache.has(r) && !member.roles.cache.has(r));
        if (toRemove.length)
            await member.roles.remove(toRemove, 'EN Polizei: Dienststatus');
        if (toAdd.length)
            await member.roles.add(toAdd, 'EN Polizei: Dienststatus');
    }
}
/** Rolle auf allen Servern vergeben, auf denen es sie gibt (angenommene Bewerbung). */
async function grantRoleEverywhere(userId, roleId) {
    let found = false;
    for (const g of client.guilds.cache.values()) {
        const role = g.roles.cache.get(roleId) ?? await g.roles.fetch(roleId).catch(() => null);
        if (!role)
            continue;
        found = true;
        const member = await g.members.fetch(userId).catch(() => null);
        if (member)
            await member.roles.add(roleId, 'EN Polizei: Bewerbung angenommen');
    }
    if (!found)
        throw new Error('role not found on any server');
}
/** Beim Start prüfen, ob das System erreichbar ist (nur Hinweis – der Bot läuft auch ohne API weiter). */
async function checkApi() {
    try {
        const res = await fetch(`${cfg.API_URL}/health`, { signal: AbortSignal.timeout(8000) });
        console.log(res.ok ? `API reachable at ${cfg.API_URL}` : `API answered HTTP ${res.status} at ${cfg.API_URL}/health — commands will fail until the system is running (502 = app behind the proxy is not running)`);
    }
    catch {
        console.log(`API NOT reachable at ${cfg.API_URL} — the bot runs, but commands will say "system not reachable" until the system is up`);
    }
}
function wireReady(client0) {
    client0.once('clientReady', async (c) => {
        console.log(`Logged in as ${c.user.tag}`);
        // gespeicherten Status (/botprofil status) setzen; Discord vergisst ihn bei jeder neuen Verbindung
        void (0, bot_profile_1.restorePresence)(botProfile).then((p) => { if (p)
            currentPresence = p; });
        client0.on('shardReady', () => { if (currentPresence)
            client0.user?.setPresence((0, bot_profile_1.toPresenceData)(currentPresence)); });
        console.log(`Bot-Sicherungen: ${backupDir}`);
        // Einladungs-Link (Administrator-Rechte, wie im Dashboard)
        console.log(`Bot einladen: https://discord.com/oauth2/authorize?client_id=${c.user.id}&scope=bot%20applications.commands&permissions=8`);
        console.log(`Server (${c.guilds.cache.size}): ${[...c.guilds.cache.values()].map((g) => g.name).join(', ') || 'keiner – Bot mit dem Link oben einladen'}`);
        void checkApi();
        // laufende Bewerbungen lagen nur im Speicher – im Dashboard nicht mehr als „in Bearbeitung“ zeigen
        void api.service('POST', '/bot/application-progress/reset').catch(() => undefined);
        const json = commands_1.COMMANDS.map(toBuilder);
        // Befehle auf JEDEM Server des Bots registrieren (sofort sichtbar) – auch auf neuen Servern, sobald der Bot eingeladen wird.
        // DISCORD_GUILD_ID wird zusätzlich berücksichtigt (falls der Bot dort noch nicht im Cache ist).
        try {
            await c.application.commands.set([]);
        }
        catch (e) {
            console.error(`could not clear global commands: ${e instanceof Error ? e.message : e}`);
        } // keine doppelten (global + Server)
        // Je Server nur Befehle der dort aktivierten Module (Komfort – die API prüft Modul und Rechte bei JEDER Ausführung erneut)
        const registered = new Map();
        const register = async (g, name, quiet = false) => {
            const mods = await api.service('GET', `/bot/servers/${g}/modules`).catch(() => null);
            // zusätzlich im Bot ausgeblendete Module (/setup → Module); nur ausgeblendet, Daten bleiben
            const botOff = (await guildConfig.get(g).catch(() => null))?.modules.disabled ?? [];
            const list = (0, branding_1.visibleCommands)(mods ? json.filter((j) => (0, shared_1.commandsForServer)([{ name: j.name }], mods.disabled).length) : json, botOff);
            const sig = list.map((j) => j.name).sort().join(',');
            if (quiet && registered.get(g) === sig)
                return;
            try {
                await c.application.commands.set(list, g);
                registered.set(g, sig);
                console.log(`${list.length} slash commands registered for ${name ?? g}${mods?.disabled.length ? ` (Module aus: ${mods.disabled.join(', ')})` : ''}`);
            }
            catch (e) {
                console.error(`could not register commands for ${name ?? g} (invited with the applications.commands scope?): ${e instanceof Error ? e.message : e}`);
            }
        };
        registerGuild = (g) => { guildConfig.forget(g); return register(g, c.guilds.cache.get(g)?.name, true); };
        if (backupDirWarning)
            console.warn(backupDirWarning);
        // Moduländerungen im Dashboard: Befehlsliste alle 2 Minuten abgleichen (nur bei Änderung neu registrieren)
        setInterval(() => { for (const [id, gname] of c.guilds.cache.map((x) => [x.id, x.name]))
            void register(id, gname, true); }, 120_000).unref();
        const all = new Map([...c.guilds.cache.values()].map((g) => [g.id, g.name]));
        for (const g of (0, config_1.guildIds)(cfg))
            if (!all.has(g))
                all.set(g, g);
        for (const [id, name] of all)
            await register(id, name);
        c.on('guildCreate', (g) => {
            console.log(`added to server ${g.name}`);
            // vom Bot-Owner gesperrter Server: sofort wieder verlassen
            if (ownerGate.state?.blockedGuilds.includes(g.id)) {
                void ownerGate.leaveBlocked();
                return;
            }
            void register(g.id, g.name);
        });
        stopGate?.();
        stopGate = ownerGate.start();
        // Teamliste und Voice-Widget im Dashboard (alle 5 s und bei Änderungen)
        const presence = (0, presence_1.startPresenceReporter)(() => client, api, { members: intents.members, presences: intents.presences });
        ownerFeed?.stop();
        ownerFeed = (0, owner_report_1.startOwnerReporter)(api, () => ({
            ready: client.isReady(), tag: client.user?.tag ?? null, id: client.user?.id ?? null, avatar: client.user?.displayAvatarURL({ size: 128 }) ?? null,
            wsPing: Math.round(client.ws.ping), uptimeSec: Math.round(process.uptime()), guilds: client.guilds.cache.size, intents: { ...intents },
            presence: currentPresence, memoryMb: Math.round(process.memoryUsage().rss / 1048576), node: process.version, standalone: process.env.NEXUS_SUPERVISED !== '1',
        }));
        // Owner-Konsole: Bot-Ausgaben (geschwärzt) mitschicken
        (0, owner_report_1.captureOutput)((l) => ownerFeed?.log(l), safety_1.redact);
        (0, outbox_1.startOutboxLoop)(api, async (channelId, embeds, buttons, opts) => {
            const ch = await client.channels.fetch(channelId);
            if (!ch?.isSendable())
                throw new Error(`channel ${channelId} is not a text channel the bot can post in`);
            // Profilbild des Bewerbers rechts (wie bei Appy)
            const avatar = opts?.avatarUserId ? await client.users.fetch(opts.avatarUserId).then((u) => u.displayAvatarURL({ size: 256 }), () => undefined) : undefined;
            let list = avatar && embeds[0] ? [{ ...embeds[0], thumbnail: avatar }, ...embeds.slice(1)] : embeds;
            // Kopfzeile „@Benutzer“ mit Profilbild (Abmeldeantrag wie bei Trident)
            if (opts?.authorUserId && list[0]) {
                const u = await client.users.fetch(opts.authorUserId).catch(() => null);
                if (u)
                    list = [{ ...list[0], author: { name: `@${u.username}`, iconUrl: u.displayAvatarURL({ size: 64 }) } }, ...list.slice(1)];
            }
            // Nur die ausdrücklich eingestellten Rollen pingen – niemals @everyone/@here
            const roles = opts?.pingRoleIds ?? [];
            const ping = roles.length ? roles.map((r) => `<@&${r}>`).join(' ') : undefined;
            const msg = list[0]?.box
                ? await ch.send({ components: toBox(list, buttons, ping), flags: discord_js_1.MessageFlags.IsComponentsV2, allowedMentions: { parse: [], roles } })
                : await ch.send({ ...(ping ? { content: ping } : {}), embeds: list.map(toEmbed), components: toRows(buttons), allowedMentions: { parse: [], roles } });
            // Staff-Thread zur Bewerbung (braucht im Channel das Recht „Öffentliche Threads erstellen“)
            // Ersetzende Meldung (Gefahrenstatus): alte Nachricht in diesem Kanal löschen, neue merken (überlebt Neustarts)
            if (opts?.replaceKey) {
                const key = `last-${opts.replaceKey}-${channelId}`;
                const old = await api.service('GET', `/bot/state/${key}`).then((r) => r.value, () => null);
                if (old && old !== msg.id)
                    await ch.messages.delete(old).catch(() => undefined); // schon gelöscht / keine Rechte → egal
                await api.service('PUT', `/bot/state/${key}`, { value: msg.id }).catch((e) => console.error('could not remember message:', e instanceof Error ? e.message : e));
            }
            if (opts?.trackKey) {
                const key = opts.trackKey;
                const prev = await api.service('GET', `/bot/state/${key}`).then((r) => (Array.isArray(r.value) ? r.value : []), () => []);
                await api.service('PUT', `/bot/state/${key}`, { value: [...prev, { channelId, messageId: msg.id }].slice(-10) }).catch((e) => console.error('could not remember message:', e instanceof Error ? e.message : e));
            }
            if (opts?.thread)
                await msg.startThread({ name: opts.thread, autoArchiveDuration: 10080 }).catch((e) => console.error('could not create staff thread:', e instanceof Error ? e.message : e));
        }, cfg.OUTBOX_POLL_SECONDS, console.log, (userId, msg) => (typeof msg === 'string' ? platform.sendDirectMessage(userId, msg) : platform.sendDm(userId, { embed: msg }).then(() => undefined)), grantRoleEverywhere, syncRolesEverywhere, () => void live.refresh('teamlist').catch(() => undefined), (effects) => tickets.apply(effects).then(() => undefined, (e) => console.error('ticket effects failed:', e instanceof Error ? e.message : e)), () => void presence.sync().catch((e) => console.error('team/voice sync failed:', e instanceof Error ? e.message : e)), async (kind, channelId) => { await live.refresh(kind, { channelId, force: true }); }, async (type, p) => {
            if (type === 'voice.effects') {
                await voiceSupport.applyEffects(p);
                return true;
            }
            if (type === 'verify.panel') {
                // Verifizierungs-Panel posten oder aktualisieren, Ort ans System melden
                const panel = p.panel;
                const channelId = String(p.channelId ?? '');
                const messageId = await platform.postOrEdit({ channelId, ...(typeof p.messageId === 'string' ? { messageId: p.messageId } : {}),
                    embed: { title: panel.title, description: panel.message, color: (0, shared_1.hexColor)(panel.color, 0x22c55e) }, buttons: [{ id: 'verify:start', label: panel.buttonLabel, style: 'success', emoji: '✅' }] });
                await api.service('POST', '/bot/verify/panel-posted', { guildId: p.guildId ?? null, channelId, messageId });
                return true;
            }
            if (type === 'verify.log') {
                await platform.postOrEdit({ channelId: String(p.channelId ?? ''), embed: { title: 'Roblox-Verifizierung', description: String(p.text ?? '').slice(0, 4000), color: typeof p.color === 'number' ? p.color : 0x3b82f6 } });
                return true;
            }
            if (type === 'duty.reminder') {
                // Inaktivitäts-Erinnerung (nur „Im Dienst“) bzw. Hinweis, dass die Schicht automatisch beendet wurde
                const userId = String(p.discordId ?? '');
                if (!/^\d{15,25}$/.test(userId))
                    throw new Error('no Discord user id');
                await platform.sendDm(userId, (0, format_2.dutyReminderDm)(p));
                return true;
            }
            if (type === 'reminder.due') {
                // /remind-me: per DM bzw. im Kanal; DM nicht möglich → im Kanal mit Erwähnung (nur die Person wird gepingt)
                const how = await (0, reminders_1.deliverReminder)(p, {
                    dm: (userId, m) => platform.sendDm(userId, m),
                    channel: async (channelId, m) => {
                        const ch = await client.channels.fetch(channelId);
                        if (!ch?.isSendable())
                            throw new Error(`channel ${channelId} is not a text channel the bot can post in`);
                        await ch.send({ content: m.content, embeds: [toEmbed(m.embed)], components: toComponents(m.buttons), allowedMentions: { users: [m.mentionUserId] } });
                    },
                });
                if (how === 'channel-fallback')
                    console.log(`reminder ${String(p.id)}: DM not possible, delivered in channel`);
                return true;
            }
            if (type === 'verify.member') {
                await verify.refreshEverywhere(String(p.discordId ?? ''));
                return true;
            }
            if (type === 'message.decided') {
                // Entscheidung (auch aus dem Dashboard): gemerkte Antrags-/Bewerbungsnachricht einfärben, Buttons entfernen
                const key = String(p.key ?? '');
                if (!/^msg-[laqe]-[0-9a-f-]{36}$/.test(key))
                    throw new Error('invalid key');
                const spots = await api.service('GET', `/bot/state/${key}`).then((r) => (Array.isArray(r.value) ? r.value : []));
                for (const spot of spots) {
                    const ch = spot.channelId ? await client.channels.fetch(spot.channelId).catch(() => null) : null;
                    if (!ch?.isTextBased() || !('messages' in ch) || !spot.messageId)
                        continue;
                    const msg = await ch.messages.fetch(spot.messageId).catch(() => null); // gelöscht → nichts zu tun
                    const badge = p.badge;
                    const style = badge && ['primary', 'secondary', 'success', 'danger'].includes(String(badge.style)) ? String(badge.style) : 'secondary';
                    if (msg)
                        await markDecided(msg, { text: String(p.text ?? 'Entschieden'), color: typeof p.color === 'number' ? p.color : 0x64748b,
                            ...(typeof p.note === 'string' ? { note: p.note } : {}), ...(badge && typeof badge.label === 'string' ? { badge: { label: badge.label, style, ...(typeof badge.emoji === 'string' ? { emoji: badge.emoji } : {}) } } : {}) });
                }
                return true;
            }
            if (type === 'embed.post') {
                // Embed-Baukasten: vorhandene Nachricht bearbeiten (falls noch da), sonst neu posten; Ort ans System melden
                const channelId = typeof p.channelId === 'string' ? p.channelId : '';
                const r = await (0, messages_1.postOrUpdate)(client, api, { channelId, message: p.message, messageId: typeof p.messageId === 'string' ? p.messageId : null, forceNew: typeof p.messageId !== 'string' });
                await api.service('POST', `/bot/embeds/${String(p.embedId)}/posted`, r);
                return true;
            }
            if (type === 'mb.send') {
                // Embed Builder: Gruppe in Reihenfolge senden bzw. eigene Nachricht bearbeiten, Status je Nachricht ans System melden
                await (0, message_builder_1.runMbSend)(api, String(p.sendId ?? ''), (0, message_builder_discord_1.mbDiscord)(client));
                return true;
            }
            if (type === 'mb.fetch') {
                // Embed Builder: Nachricht per Link laden (nur lesen; ob sie bearbeitet werden darf, entscheidet die API)
                await (0, message_builder_1.runMbFetch)(api, String(p.id ?? ''), (0, message_builder_discord_1.mbFetchDiscord)(client));
                return true;
            }
            if (type === 'bot.owner.presence') {
                // Owner-Bereich: Status-Text setzen (wie /botprofil status) und für Neustarts merken
                const next = { status: p.status, activity: p.activity, text: typeof p.text === 'string' ? p.text : null, url: typeof p.url === 'string' ? p.url : null };
                await botProfile.setPresence(next);
                await botProfile.savePresence(next);
                ownerFeed?.sendStatus();
                return true;
            }
            if (type === 'bot.owner.restart') {
                // erst quittieren lassen (sonst käme der Auftrag nach dem Neustart wieder), dann sauber beenden
                console.log('owner: restart requested from the dashboard');
                setTimeout(() => void client.destroy().finally(() => process.exit(0)), 3_000).unref();
                return true;
            }
            if (type === 'bot.radio.rolesync') {
                await radioRoles.full(typeof p.guildId === 'string' ? p.guildId : undefined);
                return true;
            }
            if (type === 'bot.stafflist') {
                await staffLists.refresh({ id: String(p.id ?? ''), force: true, forceNew: p.forceNew === true });
                return true;
            }
            if (type === 'bot.dm') {
                const userId = String(p.discordId ?? '');
                if (!/^\d{15,25}$/.test(userId))
                    throw new Error('no Discord user id');
                const { message, files } = await (0, messages_1.resolveAssets)(api, p.message);
                await (await client.users.fetch(userId)).send({ ...(0, discord_tickets_1.payloadOf)(message, false), ...(files.length ? { files } : {}) });
                return true;
            }
            if (type === 'bot.nickname') {
                // Dienstnummer im Nickname – auf allen Servern, auf denen die Person ist (Bot braucht „Nicknames verwalten“; Server-Inhaber geht nicht)
                const userId = String(p.discordId ?? ''), nick = String(p.nickname ?? '').slice(0, 32);
                if (!/^\d{15,25}$/.test(userId) || !nick)
                    throw new Error('invalid nickname task');
                let done = 0;
                for (const g of client.guilds.cache.values()) {
                    const m = await g.members.fetch(userId).catch(() => null);
                    if (m && m.id !== g.ownerId && (await m.setNickname(nick, 'EN Polizei: Dienstnummer').then(() => true, () => false)))
                        done++;
                }
                if (!done)
                    console.warn(`nickname for ${userId} could not be set (missing permission, owner or not on a server)`);
                return true;
            }
            if (type === 'bot.backup.create') {
                // Discord-Server-Backup: Server auslesen und ans System schicken (Fehler landen am Backup, nicht in der Warteschlange)
                const id = String(p.backupId ?? '');
                try {
                    await api.service('POST', `/bot/discord-backups/${id}/data`, { data: await (0, backup_1.captureGuild)(await client.guilds.fetch(String(p.guildId ?? ''))) });
                }
                catch (e) {
                    await api.service('POST', `/bot/discord-backups/${id}/data`, { error: e instanceof Error ? e.message : String(e) });
                }
                return true;
            }
            if (type === 'bot.backup.restore') {
                const id = String(p.backupId ?? '');
                const b = await api.service('GET', `/bot/discord-backups/${id}`);
                if (!b.data)
                    throw new Error('backup has no data');
                const parts = (Array.isArray(p.parts) ? p.parts : []).filter((x) => x === 'roles' || x === 'channels' || x === 'settings');
                const result = await (0, backup_1.restoreGuild)(await client.guilds.fetch(String(p.guildId ?? '')), b.data, parts);
                await api.service('POST', `/bot/discord-backups/${id}/result`, result);
                return true;
            }
            if (type === 'bot.welcome-test') {
                // Test aus dem Dashboard (Willkommen & Abschied): mit dem Profil der Person, die getestet hat
                const kind = p.kind === 'goodbye' || p.kind === 'dm' ? p.kind : 'welcome';
                const guild = await client.guilds.fetch(String(p.guildId ?? ''));
                const e = memberEvent(await guild.members.fetch(String(p.discordId ?? '')));
                if (!e)
                    throw new Error('member not found');
                await welcome.test(kind, e);
                return true;
            }
            if (type === 'bot.delete') {
                await (0, messages_1.deleteMessage)(client, String(p.channelId ?? ''), String(p.messageId ?? ''));
                return true;
            }
            if (type === 'message.post') {
                // Allgemein (Funk-Codes, Staff-Liste, Panels, Berichte …): gemerkte Nachricht bearbeiten oder neu senden
                const stateKey = typeof p.stateKey === 'string' && /^[a-z0-9:_-]{1,64}$/.test(p.stateKey) ? p.stateKey : undefined;
                await (0, messages_1.postOrUpdate)(client, api, { channelId: String(p.channelId ?? ''), message: p.message, ...(stateKey ? { stateKey } : {}), forceNew: p.forceNew === true });
                return true;
            }
            if (type !== 'application.ticket')
                return false;
            const str = (k) => (typeof p[k] === 'string' ? p[k] : undefined);
            const [guildId, discordId] = [str('guildId'), str('discordId')];
            if (!guildId || !discordId)
                throw new Error('guild or user missing');
            const cfg = await api.service('GET', '/bot/config').catch(() => undefined);
            await (0, qualifications_1.openApplicantTicket)(platform, cfg, { guildId, discordId, userName: str('userName') ?? discordId, number: str('number') ?? '', unitName: str('unitName'), requesterId: str('requesterId') });
            return true;
        });
        live.start(cfg.LIVE_REFRESH_SECONDS);
        staffLists.start(300);
        radioRoles.start(30);
        void tickets.refresh();
        (0, guilds_1.startGuildDirectory)(() => client, api);
        setInterval(() => void tickets.refresh(), 120_000).unref();
    });
}
for (const sig of ['SIGINT', 'SIGTERM'])
    process.on(sig, () => { void client.destroy().finally(() => process.exit(0)); });
process.on('unhandledRejection', (e) => console.error('unhandledRejection:', e instanceof Error ? e.message : e));
// Fehler in einem Ereignis-Handler beendet nicht den Bot (laufende DM-Bewerbungen blieben sonst auf der Strecke).
// Häufen sie sich, lieber beenden – das Hosting-Startskript startet den Bot dann sauber neu.
let crashes = [];
process.on('uncaughtException', (e) => {
    console.error('uncaughtException:', e instanceof Error ? e.stack ?? e.message : e);
    crashes = [...crashes.filter((t) => Date.now() - t < 60_000), Date.now()];
    if (crashes.length > 20) {
        console.error('zu viele Fehler in kurzer Zeit – Bot wird neu gestartet');
        process.exit(1);
    }
});
/** Start; sind privilegierte Intents im Developer Portal aus, schrittweise ohne sie neu verbinden. */
async function start() {
    for (const [n, step] of INTENT_STEPS.entries()) {
        if (n > 0) {
            await client.destroy().catch(() => undefined);
            intents = step;
            client = makeClient(step);
        }
        wire(client);
        wireReady(client);
        try {
            await client.login(cfg.DISCORD_TOKEN);
            break;
        }
        catch (e) {
            if (!/disallowed intents/i.test(e instanceof Error ? e.message : String(e)) || n === INTENT_STEPS.length - 1)
                throw e;
        }
    }
    const off = [!intents.content && '"Message Content" (ticket transcripts without texts)', !intents.members && '"Server Members" (dashboard team list only shows cached members; no welcome/goodbye messages, auto roles or actions when someone leaves)', !intents.presences && '"Presence" (no online status in the team list)'].filter(Boolean);
    if (off.length)
        console.warn(`Discord: privileged intents not enabled in the Developer Portal (Bot → Privileged Gateway Intents): ${off.join(', ')}.`);
}
void start().catch((e) => { console.error('Discord login failed:', e instanceof Error ? e.message : e); process.exit(1); });
//# sourceMappingURL=index.js.map