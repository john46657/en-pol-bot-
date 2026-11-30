export interface OwnerChannel { id: string; name: string; kind: 'text' | 'voice' | 'thread'; parentId: string | null; parentName: string | null; position: number; canView: boolean | null }
export interface OwnerGuild { id: string; name: string; icon: string | null; channels: OwnerChannel[] }
export interface FeedMessage {
  seq: number; id: string; guildId: string; guildName: string; channelId: string; channelName: string;
  authorId: string; authorName: string; authorAvatar: string | null; bot: boolean; content: string; attachments: number; embeds: number; createdAt: string;
}
export interface BotStatus {
  online: boolean; reportedAt: string | null;
  report: null | {
    ready: boolean; tag: string | null; id: string | null; avatar: string | null; wsPing: number; uptimeSec: number; guilds: number;
    intents: { content: boolean; members: boolean; presences: boolean };
    presence: { status: string; activity: string; text: string | null; url: string | null } | null;
    memoryMb: number; node: string; standalone: boolean;
  };
}
export interface OwnerServer {
  id: string; name: string; icon: string | null; createdAt: string; members: number | null; online: number | null; ownerId: string | null; boostTier: number | null;
  textChannels: number; voiceChannels: number; threads: number; roles: number; noAccess: string[]; reachable: boolean;
}
