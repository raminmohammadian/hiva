"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { flattenErrors, loginSchema, registerSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/action-types";

export async function adminLogin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "فیلدهای مشخص‌شده را بررسی کنید." };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;

  if (!user || !valid || !user.isActive) {
    return { status: "error", message: "ایمیل یا رمز عبور نادرست است." };
  }
  if (user.role !== "ADMIN" && user.role !== "STAFF") {
    return { status: "error", message: "این حساب به پنل مدیریت دسترسی ندارد." };
  }

  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  redirect("/admin");
}

export async function customerLogin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای مشخص‌شده را بررسی کنید." };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid || !user.isActive) {
    return { status: "error", message: "ایمیل یا رمز عبور نادرست است." };
  }

  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  redirect("/account");
}

export async function customerRegister(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    phone: formData.get("phone") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای مشخص‌شده را بررسی کنید." };
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { status: "error", message: "حسابی با این ایمیل از قبل وجود دارد." };
  }

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      phone: parsed.data.phone,
      role: "CUSTOMER",
    },
  });

  await createSession(user.id);
  redirect("/account");
}

export async function logout() {
  await destroySession();
  revalidatePath("/");
  redirect("/");
}
