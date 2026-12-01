import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// Modified 2026-11-30 for OrderGenie: interactive-transaction limits are configurable.
// Prisma's defaults (wait 2 s, run 5 s) are too short when the database is far away
// (e.g. a hosted Postgres in another region at ~140 ms per query): sign-up's
// transaction alone makes ~25 sequential queries. Unset = Prisma's defaults, as upstream.
function envMs(name: string): number | undefined {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      transactionOptions: {
        maxWait: envMs('PRISMA_TX_MAX_WAIT_MS'),
        timeout: envMs('PRISMA_TX_TIMEOUT_MS'),
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
