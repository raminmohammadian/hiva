/**
 * DESTRUCTIVE demo reset.
 *
 * Deletes commerce and content demo data from the configured database, then
 * re-runs the safe seed. It refuses to run in production, refuses non-local
 * databases by default, and requires the operator to type RESET.
 *
 *   npm run db:reset-demo
 */
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { spawnSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

function refuse(message: string): never {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

async function main() {
  if (process.env.NODE_ENV === "production") refuse("db:reset-demo در محیط production اجرا نمی‌شود.");
  if (process.env.ALLOW_DESTRUCTIVE_RESET !== "yes") {
    console.error(
      "این دستور داده‌های فروشگاه، سفارش‌ها، محصولات، محتوا و درخواست‌ها را حذف می‌کند.\n" +
        "برای تأیید، متغیر ALLOW_DESTRUCTIVE_RESET=yes را تنظیم کنید.",
    );
    process.exit(1);
  }

  const url = process.env.DATABASE_URL ?? "";
  if (!/^postgres(ql)?:\/\/[^@]+@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
    refuse("این دستور فقط برای دیتابیس محلی است. برای دیتابیس دیگر، consciously از اسکریپت اختصاصی استفاده کنید.");
  }

  const rl = readline.createInterface({ input: stdin, output: stdout });
  const answer = await rl.question('برای حذف داده‌های دمو عبارت "RESET" را بنویسید: ');
  rl.close();
  if (answer.trim() !== "RESET") refuse("تأیید نشد؛ هیچ داده‌ای تغییر نکرد.");

  console.log("→ حذف داده‌های دمو…");
  await db.$transaction(async (tx) => {
    await tx.inventoryMovement.deleteMany();
    await tx.auditLog.deleteMany();
    await tx.orderItem.deleteMany();
    await tx.order.deleteMany();
    await tx.inquiry.deleteMany();
    await tx.productVariant.deleteMany();
    await tx.productImage.deleteMany();
    await tx.product.deleteMany();
    await tx.collection.deleteMany();
    await tx.category.deleteMany();
    await tx.banner.deleteMany();
    await tx.homeSection.deleteMany();
    await tx.cmsPage.deleteMany();
    await tx.siteTheme.deleteMany();
    await tx.asset.deleteMany();
    await tx.user.deleteMany();
  });

  console.log("→ اجرای seed ایمن…");
  const seed = spawnSync(process.execPath, ["--import", "tsx", "prisma/seed.ts"], {
    stdio: "inherit",
    env: process.env,
  });
  if (seed.status !== 0) refuse("seed با خطا متوقف شد.");
  console.log("✓ بازنشانی دمو کامل شد.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
