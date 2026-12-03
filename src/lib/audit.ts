import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type AuditInput = {
  actor?: { id: string; email: string } | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  before?: unknown;
  after?: unknown;
};

function serialise(value: unknown) {
  if (value === undefined || value === null) return null;
  try {
    return JSON.stringify(value).slice(0, 4000);
  } catch {
    return null;
  }
}

/**
 * Appends an administrative audit row. Values are JSON snapshots of the
 * affected fields only — never passwords, tokens or cookies.
 */
export async function audit(input: AuditInput, tx?: Prisma.TransactionClient) {
  const client = tx ?? db;
  return client.auditLog.create({
    data: {
      actorId: input.actor?.id ?? null,
      actorEmail: input.actor?.email ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      summary: input.summary,
      before: serialise(input.before),
      after: serialise(input.after),
    },
  });
}
