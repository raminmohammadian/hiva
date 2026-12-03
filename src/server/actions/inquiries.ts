"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { saveImageUpload } from "@/lib/media";
import {
  contactSchema,
  flattenErrors,
  manufacturingInquirySchema,
  wholesaleInquirySchema,
} from "@/lib/validation";
import { inquiryReference } from "@/lib/utils";
import type { ActionState } from "@/lib/action-types";

async function storeAttachment(formData: FormData): Promise<string | undefined> {
  const file = formData.get("attachment");
  if (!(file instanceof File) || file.size === 0) return undefined;
  const result = await saveImageUpload(file, { folder: "inquiries", alt: "Inquiry reference" });
  if (!result.ok) return undefined;
  return result.asset.url;
}

export async function submitManufacturingRequest(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = manufacturingInquirySchema.safeParse({
    name: formData.get("name"),
    businessName: formData.get("businessName") || undefined,
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    country: formData.get("country") || undefined,
    cooperationType: formData.get("cooperationType"),
    productType: formData.get("productType") || undefined,
    quantity: formData.get("quantity") || undefined,
    fabricOwnership: formData.get("fabricOwnership"),
    message: formData.get("message"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای الزامی را کامل کنید." };
  }

  const attachmentUrl = await storeAttachment(formData);

  const inquiry = await db.inquiry.create({
    data: {
      reference: inquiryReference("MANUFACTURING"),
      type: "MANUFACTURING",
      ...parsed.data,
      attachmentUrl,
    },
  });

  revalidatePath("/admin/manufacturing");
  revalidatePath("/admin");

  return {
    status: "success",
    message: `درخواست تولید شما با شمارهٔ ${inquiry.reference} ثبت شد. تیم ما حداکثر تا دو روز کاری پاسخ می‌دهد.`,
  };
}

export async function submitWholesaleInquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = wholesaleInquirySchema.safeParse({
    name: formData.get("name"),
    businessName: formData.get("businessName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    country: formData.get("country") || undefined,
    productType: formData.get("productType") || undefined,
    quantity: formData.get("quantity") || undefined,
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای الزامی را کامل کنید." };
  }

  const inquiry = await db.inquiry.create({
    data: {
      reference: inquiryReference("WHOLESALE"),
      type: "WHOLESALE",
      ...parsed.data,
      cooperationType: "Wholesale stockist",
    },
  });

  revalidatePath("/admin/inquiries");

  return {
    status: "success",
    message: `درخواست عمده‌فروشی شما با شمارهٔ ${inquiry.reference} ثبت شد. به‌زودی با شما تماس می‌گیریم.`,
  };
}

export async function submitContactMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای الزامی را کامل کنید." };
  }

  await db.inquiry.create({
    data: {
      reference: inquiryReference("CONTACT"),
      type: "CONTACT",
      ...parsed.data,
      cooperationType: "General enquiry",
    },
  });

  revalidatePath("/admin/inquiries");

  return { status: "success", message: "پیام شما دریافت شد. در اولین فرصت پاسخ می‌دهیم." };
}
