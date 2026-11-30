"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnerMonitorService = void 0;
const common_1 = require("@nestjs/common");
const errors_1 = require("../common/errors");
const guild_context_1 = require("../common/guild-context");
const env_1 = require("../config/env");
const discord_service_1 = require("../discord/discord.service");
const prisma_service_1 = require("../prisma/prisma.service");
const owner_live_service_1 = require("./owner-live.service");
const API = 'https://discord.com/api/v10';
const avatarUrl = (u) => (u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : null);
/** Nachrichtentypen, die normale Inhalte sind (Standard, Antwort, Slash-Befehl, Kontextmenü). */
const NORMAL = new Set([0, 19, 20, 23]);
/**
 * Owner-Monitor: alle Kanäle der Bot-Server und deren Nachrichten. Ausschließlich für den Owner (globaler Systemadministrator);
 * die Nachrichten werden nicht gespeichert, sondern bei jedem Abruf direkt über den Bot-Token bei Discord gelesen.
 */
let OwnerMonitorService = class OwnerMonitorService {
    discord;
    prisma;
    live;
    env = (0, env_1.loadEnv)();
    ownerCache = null;
    constructor(discord, prisma, live) {
        this.discord = discord;
        this.prisma = prisma;
        this.live = live;
    }
    /**
     * Discord-ID des Bot-Owners: `BOT_OWNER_ID` aus der .env, sonst der Besitzer der Bot-Anwendung laut Discord
     * (bei einem Entwickler-Team dessen Besitzer). Bewusst KEINE Rolle – auch Systemadministratoren kommen nicht rein.
     */
    async ownerDiscordId() {
        if (this.env.BOT_OWNER_ID)
            return this.env.BOT_OWNER_ID;
        return (await this.application())?.id ?? null;
    }
    /** Bot-Anwendung laut Discord (Besitzer + Anwendungs-ID), 10 Minuten zwischengespeichert. */
    async application() {
        const token = this.env.DISCORD_TOKEN;
        if (!token)
            return null;
        if (this.ownerCache && Date.now() - this.ownerCache.at < 10 * 60_000)
            return this.ownerCache;
        try {
            const r = await fetch(`${API}/oauth2/applications/@me`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
            if (!r.ok)
                return this.ownerCache;
            const app = (await r.json());
            this.ownerCache = { at: Date.now(), id: app.team?.owner_user_id ?? app.owner?.id ?? null, appId: app.id ?? null };
            return this.ownerCache;
        }
        catch {
            return this.ownerCache;
        }
    }
    /** Ist dieser Benutzer (über sein verknüpftes Discord-Konto) der Bot-Owner? */
    async isOwner(userId) {
        if (!userId)
            return false;
        const [owner, link] = await Promise.all([this.ownerDiscordId(), this.prisma.discordLink.findUnique({ where: { userId }, select: { discordId: true } })]);
        return !!owner && link?.discordId === owner;
    }
    async assertOwner(userId) {
        // bewusst 404 statt 403: für alle anderen existiert die Seite nicht
        if (!(await this.isOwner(userId)))
            throw new errors_1.AppError('NOT_FOUND', 'Nicht gefunden.');
    }
    async channels() {
        const guilds = await (0, guild_context_1.runInGuild)(null, async () => await this.discord.guilds());
        return {
            botReady: !!this.env.DISCORD_TOKEN,
            guilds: guilds.map((g) => {
                const cats = new Map(g.channels.filter((c) => c.type === 'category').map((c) => [c.id, c.name]));
                const byId = new Map(g.channels.map((c) => [c.id, c]));
                const list = g.channels.filter((c) => c.type === 'text' || c.type === 'voice').map((c) => ({
                    id: c.id, name: c.name, kind: c.type, parentId: c.parentId, parentName: c.parentId ? cats.get(c.parentId) ?? null : null, position: c.position, canView: c.bot ? c.bot.view : null,
                }));
                for (const t of g.threads ?? []) {
                    const parent = byId.get(t.parentId);
                    list.push({ id: t.id, name: t.name, kind: 'thread', parentId: t.parentId, parentName: parent?.name ?? null, position: 10_000, canView: null });
                }
                return { id: g.id, name: g.name, icon: g.icon, channels: list };
            }),
        };
    }
    /** Gehört der Kanal zu einem der Bot-Server? (keine beliebigen Kanal-IDs abfragen) */
    /** Benutzer-ID des Bots (= Anwendungs-ID). */
    async botUserId() { return (await this.application())?.appId ?? null; }
    async knownChannel(channelId) { return this.known(channelId); }
    /**
     * Gehört der Kanal zu einem der Bot-Server? Gerade erst angelegte Kanäle meldet der Bot erst mit der nächsten Server-Liste –
     * dann wird bei Discord nachgefragt, ob der Kanal auf einem bekannten Server liegt.
     */
    async known(channelId) {
        const { guilds } = await this.channels();
        const g = guilds.find((x) => x.channels.some((c) => c.id === channelId));
        if (g)
            return { guild: g, channel: g.channels.find((c) => c.id === channelId) };
        const token = this.env.DISCORD_TOKEN;
        if (token) {
            try {
                const r = await fetch(`${API}/channels/${channelId}`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
                if (r.ok) {
                    const c = (await r.json());
                    const guild = guilds.find((x) => x.id === c.guild_id);
                    if (guild) {
                        const kind = c.type === 2 || c.type === 13 ? 'voice' : c.type === 11 || c.type === 12 ? 'thread' : 'text';
                        return { guild, channel: { id: c.id, name: c.name ?? c.id, kind, parentId: c.parent_id ?? null, parentName: null, position: c.position ?? 0, canView: null } };
                    }
                }
            }
            catch { /* unten: nicht gefunden */ }
        }
        throw new errors_1.AppError('NOT_FOUND', 'Kanal nicht gefunden – ist er auf einem Server des Bots?');
    }
    /** Ist das ein Server des Bots? */
    async knownGuild(guildId) {
        const g = (await this.channels()).guilds.find((x) => x.id === guildId);
        if (!g)
            throw new errors_1.AppError('NOT_FOUND', 'Server nicht gefunden – ist der Bot dort?');
        return g;
    }
    /** Rohe Nachrichten seitenweise (neueste zuerst) – für Suche und Aufräumen. Höchstens `depth` Stück. */
    async scan(channelId, depth) {
        await this.known(channelId);
        const token = this.env.DISCORD_TOKEN;
        if (!token)
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'DISCORD_TOKEN ist in der API nicht gesetzt.');
        const out = [];
        let before;
        while (out.length < depth) {
            const params = new URLSearchParams({ limit: '100', ...(before ? { before } : {}) });
            let r;
            try {
                r = await fetch(`${API}/channels/${channelId}/messages?${params}`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
            }
            catch {
                throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'Discord ist gerade nicht erreichbar.');
            }
            if (r.status === 403)
                throw new errors_1.AppError('PERMISSION_DENIED', 'Der Bot darf diesen Kanal nicht lesen.');
            if (r.status === 429) {
                await new Promise((res) => setTimeout(res, Math.min(5_000, Number(r.headers.get('retry-after') ?? 1) * 1000)));
                continue;
            }
            if (!r.ok)
                throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', `Discord antwortet mit ${r.status}.`);
            const page = (await r.json());
            out.push(...page.map((m) => this.map(m)));
            if (page.length < 100)
                break;
            before = page[page.length - 1].id;
        }
        return out.slice(0, depth);
    }
    async messages(channelId, q) {
        const { guild, channel } = await this.known(channelId);
        const token = this.env.DISCORD_TOKEN;
        if (!token)
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'DISCORD_TOKEN ist in der API nicht gesetzt – Nachrichten können nicht gelesen werden.');
        const params = new URLSearchParams({ limit: String(q.limit) });
        if (q.before)
            params.set('before', q.before);
        else if (q.after)
            params.set('after', q.after);
        let r;
        try {
            r = await fetch(`${API}/channels/${channelId}/messages?${params}`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
        }
        catch {
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'Discord ist gerade nicht erreichbar.');
        }
        if (r.status === 403)
            throw new errors_1.AppError('PERMISSION_DENIED', `Der Bot darf #${channel.name} nicht lesen (Rechte „Kanal ansehen“ + „Nachrichtenverlauf lesen“ fehlen).`);
        if (r.status === 404)
            throw new errors_1.AppError('NOT_FOUND', 'Kanal existiert auf Discord nicht mehr.');
        if (r.status === 429)
            throw new errors_1.AppError('RATE_LIMITED', 'Discord bremst gerade (Rate-Limit) – gleich nochmal.');
        if (!r.ok)
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', `Discord antwortet mit ${r.status}.`);
        const raw = (await r.json());
        // Discord liefert neueste zuerst → für die Anzeige chronologisch
        const messages = raw.map((m) => this.map(m)).sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
        // Ohne „Message Content Intent“ liefert Discord leere Inhalte
        const contentHidden = raw.length > 0 && raw.every((m) => !m.content && !m.attachments?.length && !m.embeds?.length && !m.sticker_items?.length && NORMAL.has(m.type) && !m.author.bot);
        return { guildId: guild.id, channel, messages, contentHidden, botId: await this.botUserId() };
    }
    /** Als Bot in einen Kanal schreiben (direkt über die Discord-API). @everyone/@here nur, wenn ausdrücklich erlaubt. */
    async send(channelId, b) {
        const { channel } = await this.known(channelId);
        const token = this.env.DISCORD_TOKEN;
        if (!token)
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'DISCORD_TOKEN ist in der API nicht gesetzt.');
        const body = {
            content: b.content,
            allowed_mentions: { parse: b.allowEveryone ? ['users', 'roles', 'everyone'] : ['users', 'roles'], replied_user: true },
            ...(b.replyTo ? { message_reference: { message_id: b.replyTo, fail_if_not_exists: false } } : {}),
        };
        let r;
        try {
            r = await fetch(`${API}/channels/${channelId}/messages`, { method: 'POST', headers: { authorization: `Bot ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
        }
        catch {
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'Discord ist gerade nicht erreichbar.');
        }
        if (r.status === 403)
            throw new errors_1.AppError('PERMISSION_DENIED', `Der Bot darf in #${channel.name} nicht schreiben (Recht „Nachrichten senden“ fehlt).`);
        if (r.status === 429)
            throw new errors_1.AppError('RATE_LIMITED', 'Discord bremst gerade (Rate-Limit) – gleich nochmal.');
        if (!r.ok)
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', `Discord antwortet mit ${r.status}.`);
        return this.map((await r.json()));
    }
    /** Server-Übersicht: gemeldete Server + Mitgliederzahlen von Discord + Einladungslink des Bots. */
    async servers() {
        const { guilds } = await this.channels();
        const raw = await (0, guild_context_1.runInGuild)(null, async () => await this.discord.guilds());
        const token = this.env.DISCORD_TOKEN;
        const app = await this.application();
        const list = await Promise.all(guilds.map(async (g) => {
            const r = raw.find((x) => x.id === g.id);
            let info = null;
            if (token) {
                try {
                    const res = await fetch(`${API}/guilds/${g.id}?with_counts=true`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
                    if (res.ok)
                        info = (await res.json());
                }
                catch {
                    info = null;
                }
            }
            const created = new Date(Number((BigInt(g.id) >> 22n) + 1420070400000n)).toISOString();
            return {
                id: g.id, name: g.name, icon: g.icon, createdAt: created,
                members: info?.approximate_member_count ?? null, online: info?.approximate_presence_count ?? null, ownerId: info?.owner_id ?? null, boostTier: info?.premium_tier ?? null,
                textChannels: g.channels.filter((c) => c.kind === 'text').length, voiceChannels: g.channels.filter((c) => c.kind === 'voice').length,
                threads: g.channels.filter((c) => c.kind === 'thread').length, roles: r?.roles.length ?? 0,
                noAccess: g.channels.filter((c) => c.canView === false).map((c) => c.name).slice(0, 50),
                reachable: !!info,
            };
        }));
        const invite = app?.appId ? `https://discord.com/oauth2/authorize?client_id=${app.appId}&scope=bot+applications.commands&permissions=8` : null;
        return { servers: list, invite, bot: this.live.getStatus() };
    }
    map(m) {
        const name = (u, nick) => nick || u.global_name || u.username;
        const ref = m.referenced_message;
        return {
            id: m.id, channelId: m.channel_id, content: m.content ?? '', createdAt: m.timestamp, editedAt: m.edited_timestamp, pinned: m.pinned,
            author: { id: m.author.id, name: name(m.author, m.member?.nick), username: m.author.username, avatar: avatarUrl(m.author), bot: !!m.author.bot },
            attachments: (m.attachments ?? []).map((a) => ({ id: a.id, name: a.filename, url: a.url, contentType: a.content_type ?? null, size: a.size })),
            embeds: (m.embeds ?? []).map((e) => ({ title: e.title ?? null, description: e.description ?? null, url: e.url ?? null, color: e.color ?? null, image: e.image?.url ?? e.thumbnail?.url ?? null })),
            stickers: (m.sticker_items ?? []).map((s) => s.name),
            replyTo: ref ? { id: ref.id, author: name(ref.author), content: (ref.content ?? '').slice(0, 140) } : null,
            system: !NORMAL.has(m.type),
            // `emoji`: so wie die Discord-API es zum Reagieren erwartet (Unicode oder name:id)
            reactions: (m.reactions ?? []).map((r) => ({ emoji: r.emoji.id ? `${r.emoji.name ?? 'emoji'}:${r.emoji.id}` : r.emoji.name ?? '?', label: r.emoji.id ? `:${r.emoji.name ?? 'emoji'}:` : r.emoji.name ?? '?', count: r.count, me: r.me })),
        };
    }
};
exports.OwnerMonitorService = OwnerMonitorService;
exports.OwnerMonitorService = OwnerMonitorService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [discord_service_1.DiscordService, prisma_service_1.PrismaService, owner_live_service_1.OwnerLiveService])
], OwnerMonitorService);
//# sourceMappingURL=owner-monitor.service.js.map