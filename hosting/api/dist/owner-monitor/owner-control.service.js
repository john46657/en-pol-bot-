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
exports.OwnerControlService = void 0;
const common_1 = require("@nestjs/common");
const authorization_service_1 = require("../authz/authorization.service");
const errors_1 = require("../common/errors");
const guild_context_1 = require("../common/guild-context");
const discord_service_1 = require("../discord/discord.service");
const prisma_service_1 = require("../prisma/prisma.service");
const control_store_1 = require("./control-store");
const owner_monitor_service_1 = require("./owner-monitor.service");
/**
 * Sperren & Wartung (nur Bot-Owner): Discord-Server und -Nutzer sperren, Wartungsmodus für den Bot.
 * Gesperrt heißt: API verweigert alles (zentral im AuthorizationService), der Bot antwortet nur noch mit einem Hinweis
 * und verlässt gesperrte Server. Der Owner selbst kann nie gesperrt werden.
 */
let OwnerControlService = class OwnerControlService {
    prisma;
    authz;
    owner;
    discord;
    constructor(prisma, authz, owner, discord) {
        this.prisma = prisma;
        this.authz = authz;
        this.owner = owner;
        this.discord = discord;
    }
    async save(d) {
        await (0, control_store_1.writeControl)(this.prisma, d);
        this.authz.invalidate();
    }
    async get() {
        const d = await (0, control_store_1.readControl)(this.prisma, true);
        const links = await this.prisma.discordLink.findMany({ where: { discordId: { in: d.blockedUsers.map((u) => u.id) } }, select: { discordId: true, userId: true } });
        const users = await this.prisma.user.findMany({ where: { id: { in: links.map((l) => l.userId) } }, select: { id: true, displayName: true, username: true } });
        const account = (id) => { const l = links.find((x) => x.discordId === id); const u = l && users.find((x) => x.id === l.userId); return u ? { displayName: u.displayName, username: u.username } : null; };
        return { ...d, blockedUsers: d.blockedUsers.map((u) => ({ ...u, account: account(u.id) })) };
    }
    async setMaintenance(on, message) {
        const d = await (0, control_store_1.readControl)(this.prisma, true);
        d.maintenance = { on, message, since: on ? (d.maintenance.on ? d.maintenance.since : new Date().toISOString()) : null };
        await this.save(d);
        return d.maintenance;
    }
    async guildName(id) {
        const row = await this.prisma.discordServer.findUnique({ where: { guildId: id }, select: { name: true } });
        if (row)
            return row.name;
        const known = await (0, guild_context_1.runInGuild)(null, async () => await this.discord.guilds()).catch(() => []);
        return known.find((g) => g.id === id)?.name ?? null;
    }
    async block(kind, id, reason, name) {
        const ownerId = await this.owner.ownerDiscordId();
        if (kind === 'user' && id === ownerId)
            throw new errors_1.AppError('VALIDATION_FAILED', 'Dich selbst kannst du nicht sperren.');
        const d = await (0, control_store_1.readControl)(this.prisma, true);
        const list = kind === 'guild' ? d.blockedGuilds : d.blockedUsers;
        if (list.some((e) => e.id === id))
            throw new errors_1.AppError('CONFLICT', 'Schon gesperrt.');
        list.push({ id, name: name ?? (kind === 'guild' ? await this.guildName(id) : null), reason, at: new Date().toISOString() });
        await this.save(d);
        if (kind === 'user') {
            // laufende Dashboard-Sitzungen des verknüpften Kontos beenden
            const link = await this.prisma.discordLink.findUnique({ where: { discordId: id }, select: { userId: true } });
            if (link)
                await this.prisma.session.updateMany({ where: { userId: link.userId, revokedAt: null }, data: { revokedAt: new Date() } });
        }
        return this.get();
    }
    async unblock(kind, id) {
        const d = await (0, control_store_1.readControl)(this.prisma, true);
        const before = d.blockedGuilds.length + d.blockedUsers.length;
        if (kind === 'guild')
            d.blockedGuilds = d.blockedGuilds.filter((e) => e.id !== id);
        else
            d.blockedUsers = d.blockedUsers.filter((e) => e.id !== id);
        if (d.blockedGuilds.length + d.blockedUsers.length === before)
            throw new errors_1.AppError('NOT_FOUND', 'Nicht gesperrt.');
        await this.save(d);
        return this.get();
    }
    /** Für den Bot (alle 30 s): Owner-ID, Wartung, gesperrte Server und Nutzer. */
    async botState() {
        const d = await (0, control_store_1.readControl)(this.prisma);
        return { ownerId: await this.owner.ownerDiscordId(), maintenance: { on: d.maintenance.on, message: d.maintenance.message }, blockedGuilds: d.blockedGuilds.map((e) => e.id), blockedUsers: d.blockedUsers.map((e) => e.id) };
    }
};
exports.OwnerControlService = OwnerControlService;
exports.OwnerControlService = OwnerControlService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, authorization_service_1.AuthorizationService, owner_monitor_service_1.OwnerMonitorService, discord_service_1.DiscordService])
], OwnerControlService);
//# sourceMappingURL=owner-control.service.js.map