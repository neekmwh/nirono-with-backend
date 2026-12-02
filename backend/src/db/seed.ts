import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { eq } from "drizzle-orm";
import { env } from "../config/env.js";
import { hashPassword } from "../lib/password.js";
import { roleIdsByKey, syncRbac } from "../modules/rbac/service.js";
import { db, sql } from "./client.js";
import { projects, userRoles, users } from "./schema.js";
import seedProjects from "./seed-projects.json" with { type: "json" };

export async function seedAdmin(email: string, password: string | undefined) {
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const [adminRole] = await roleIdsByKey(db, ["admin"]);

  if (!adminRole) {
    throw new Error("admin role missing; run syncRbac first");
  }

  if (existing) {
    await db
      .insert(userRoles)
      .values({ userId: existing.id, roleId: adminRole.id })
      .onConflictDoNothing();

    return { created: false as const };
  }

  const plain = password ?? randomBytes(18).toString("base64url");

  const [u] = await db
    .insert(users)
    .values({
      firstName: "Admin",
      lastName: "Nirono",
      email,
      passwordHash: await hashPassword(plain),
      emailVerifiedAt: new Date(),
    })
    .returning({ id: users.id });

  await db
    .insert(userRoles)
    .values({ userId: u!.id, roleId: adminRole.id });

  return {
    created: true as const,
    generatedPassword: password ? undefined : plain,
  };
}

export async function seedSampleProjects() {
  const day = 24 * 3600_000;

  for (const p of seedProjects) {
    await db
      .insert(projects)
      .values({
        slug: p.slug,
        title: p.title,
        description: p.description,
        province: p.province,
        city: p.city,
        capacityMw: String(p.capacityMw),
        investmentRequired: p.investmentRequired,
        amountRaised: p.amountRaised,
        minInvest: p.minInvest,
        maxInvest: p.maxInvest,
        durationMonths: p.durationMonths,
        contractReturnPct: String(p.contractReturnPct),
        expectedReturnPct: String(p.expectedReturnPct),
        investorsCount: p.investorsCount,
        lifecycleStatus:
          p.lifecycleStatus as
            | "funding"
            | "construction"
            | "operating"
            | "completed",
        publicationStatus: "published",
        publishedAt: new Date(Date.now() - p.daysAgo * day),
        coverImageUrl: p.coverImageUrl,
        equipment: p.equipment,
        permits: p.permits,
        exitAllowed: p.exitAllowed,
        exitMinMonths: p.exitMinMonths,
        exitPenaltyPct: String(p.exitPenaltyPct),
        exitNote: p.exitNote,
      })
      .onConflictDoNothing({ target: projects.slug });
  }
}

async function main() {
  await syncRbac(db);
  console.log("roles & permissions synced");

  if (!env.SEED_ADMIN_EMAIL) {
    console.log("SEED_ADMIN_EMAIL not set: skipping admin creation");
  } else {
    const r = await seedAdmin(
      env.SEED_ADMIN_EMAIL.toLowerCase(),
      env.SEED_ADMIN_PASSWORD,
    );

    if (!r.created) {
      console.log(
        "admin already exists (password untouched; admin role ensured)",
      );
    } else if (r.generatedPassword) {
      console.log(
        `admin created: ${env.SEED_ADMIN_EMAIL}\ngenerated password (shown ONCE, store it now): ${r.generatedPassword}`,
      );
    } else {
      console.log(
        `admin created: ${env.SEED_ADMIN_EMAIL} (password from SEED_ADMIN_PASSWORD)`,
      );
    }
  }

  await seedSampleProjects();
  console.log(`sample projects ensured (${seedProjects.length})`);
}

if (
  process.argv[1] &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1])
) {
  main().then(
    () => sql.end(),
    async (e) => {
      console.error(e);
      await sql.end();
      process.exit(1);
    },
  );
}