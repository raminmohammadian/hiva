import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { testDb, resetDatabase } from "./helpers";

function runSeed() {
  const result = spawnSync(process.execPath, ["--import", "tsx", "prisma/seed.ts"], {
    env: { ...process.env, ADMIN_PASSWORD: "test-admin-password-2026" },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

test("running the seed twice creates no duplicates and deletes nothing", async () => {
  await resetDatabase();

  runSeed();
  const countsAfterFirst = {
    users: await testDb.user.count(),
    products: await testDb.product.count(),
    variants: await testDb.productVariant.count(),
    orders: await testDb.order.count(),
    inquiries: await testDb.inquiry.count(),
    sections: await testDb.homeSection.count(),
    banners: await testDb.banner.count(),
    pages: await testDb.cmsPage.count(),
  };

  runSeed();
  const countsAfterSecond = {
    users: await testDb.user.count(),
    products: await testDb.product.count(),
    variants: await testDb.productVariant.count(),
    orders: await testDb.order.count(),
    inquiries: await testDb.inquiry.count(),
    sections: await testDb.homeSection.count(),
    banners: await testDb.banner.count(),
    pages: await testDb.cmsPage.count(),
  };

  assert.deepEqual(countsAfterSecond, countsAfterFirst);
  assert.ok(countsAfterFirst.products >= 6);
});

test("re-seeding does not overwrite edited product data", async () => {
  await resetDatabase();
  runSeed();

  const product = await testDb.product.findUniqueOrThrow({ where: { slug: "heritage-oxford-shirt" } });
  await testDb.product.update({ where: { id: product.id }, data: { priceToman: 9_999_000, name: "ویرایش کاربر" } });

  runSeed();

  const after = await testDb.product.findUniqueOrThrow({ where: { id: product.id } });
  assert.equal(after.priceToman, 9_999_000);
  assert.equal(after.name, "ویرایش کاربر");
});
