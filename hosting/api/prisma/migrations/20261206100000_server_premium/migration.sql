-- Premium-Abo je Discord-Server (rein additiv; ohne Konfiguration ist nichts gesperrt).
CREATE TABLE "ServerPremium" (
    "id" UUID NOT NULL,
    "serverId" UUID NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "source" TEXT NOT NULL DEFAULT 'OWNER',
    "note" TEXT,
    "updatedById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ServerPremium_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ServerPremium_serverId_key" ON "ServerPremium"("serverId");
ALTER TABLE "ServerPremium" ADD CONSTRAINT "ServerPremium_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "DiscordServer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "PremiumCode" (
    "id" UUID NOT NULL,
    "codeHash" TEXT NOT NULL,
    "last4" TEXT NOT NULL,
    "days" INTEGER,
    "maxUses" INTEGER NOT NULL DEFAULT 1,
    "uses" INTEGER NOT NULL DEFAULT 0,
    "validUntil" TIMESTAMP(3),
    "note" TEXT,
    "revokedAt" TIMESTAMP(3),
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PremiumCode_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PremiumCode_codeHash_key" ON "PremiumCode"("codeHash");

CREATE TABLE "PremiumRedemption" (
    "id" UUID NOT NULL,
    "codeId" UUID NOT NULL,
    "serverId" UUID NOT NULL,
    "userId" UUID,
    "beforeUntil" TIMESTAMP(3),
    "afterUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PremiumRedemption_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PremiumRedemption_codeId_serverId_key" ON "PremiumRedemption"("codeId", "serverId");
CREATE INDEX "PremiumRedemption_serverId_idx" ON "PremiumRedemption"("serverId");
ALTER TABLE "PremiumRedemption" ADD CONSTRAINT "PremiumRedemption_codeId_fkey" FOREIGN KEY ("codeId") REFERENCES "PremiumCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PremiumRedemption" ADD CONSTRAINT "PremiumRedemption_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "DiscordServer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
