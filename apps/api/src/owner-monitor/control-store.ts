import type { Prisma, PrismaClient } from '@prisma/client';
import { runInGuild } from '../common/guild-context';

export interface BlockEntry { id: string; name: string | null; reason: string | null; at: string }
export interface ControlData { maintenance: { on: boolean; message: string; since: string | null }; blockedGuilds: BlockEntry[]; blockedUsers: BlockEntry[] }

export const CONTROL_KEY = 'owner.control';
const TTL = 5_000;
let cache: { at: number; data: ControlData } | null = null;
type Db = Pick<PrismaClient, 'systemSetting'>;

const entries = (v: unknown): BlockEntry[] => (Array.isArray(v) ? v.filter((e): e is BlockEntry => !!e && typeof e === 'object' && /^\d{15,25}$/.test(String((e as BlockEntry).id))) : []);

/** Sperrliste + Wartungsmodus des Bot-Owners (5 s zwischengespeichert). */
export async function readControl(db: Db, fresh = false): Promise<ControlData> {
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.data;
  const row = await runInGuild(null, async () => await db.systemSetting.findUnique({ where: { key: CONTROL_KEY } }));
  const v = (row?.value ?? {}) as Partial<ControlData>;
  const data: ControlData = {
    maintenance: { on: !!v.maintenance?.on, message: String(v.maintenance?.message ?? ''), since: v.maintenance?.since ?? null },
    blockedGuilds: entries(v.blockedGuilds), blockedUsers: entries(v.blockedUsers),
  };
  cache = { at: Date.now(), data };
  return data;
}

export async function writeControl(db: Db, data: ControlData) {
  const value = data as unknown as Prisma.InputJsonValue;
  await runInGuild(null, async () => await db.systemSetting.upsert({ where: { key: CONTROL_KEY }, create: { key: CONTROL_KEY, value }, update: { value } }));
  cache = { at: Date.now(), data };
}

export const invalidateControl = () => { cache = null; };
export const isGuildBlocked = async (db: Db, guildId: string) => (await readControl(db)).blockedGuilds.some((e) => e.id === guildId);
export const isDiscordUserBlocked = async (db: Db, discordId: string) => (await readControl(db)).blockedUsers.some((e) => e.id === discordId);
