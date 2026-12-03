import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید"),
  password: z.string().min(1, "رمز عبور را وارد کنید"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "نام خود را وارد کنید"),
    email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید"),
    password: z.string().min(8, "رمز عبور حداقل ۸ نویسه باشد"),
    confirmPassword: z.string(),
    phone: z.string().trim().max(40).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "رمز عبور و تکرار آن یکسان نیست",
  });

const optionalText = (max = 500) => z.string().trim().max(max).optional();

export const manufacturingInquirySchema = z.object({
  name: z.string().trim().min(2, "نام خود را وارد کنید"),
  businessName: optionalText(120),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید"),
  phone: optionalText(40),
  country: optionalText(80),
  cooperationType: z.string().trim().min(1, "نوع همکاری را انتخاب کنید"),
  productType: optionalText(120),
  quantity: optionalText(60),
  fabricOwnership: z.string().trim().min(1, "مالکیت پارچه را انتخاب کنید"),
  message: z.string().trim().min(20, "کمی بیشتر توضیح دهید (حداقل ۲۰ نویسه)").max(4000),
  notes: optionalText(2000),
});

export const wholesaleInquirySchema = z.object({
  name: z.string().trim().min(2, "نام خود را وارد کنید"),
  businessName: z.string().trim().min(2, "نام فروشگاه یا کسب‌وکار الزامی است"),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید"),
  phone: optionalText(40),
  country: optionalText(80),
  productType: optionalText(120),
  quantity: optionalText(60),
  message: z.string().trim().min(10, "درباره فروشگاه خود بنویسید").max(4000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "نام خود را وارد کنید"),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید"),
  phone: optionalText(40),
  message: z.string().trim().min(10, "پیام کوتاهی بنویسید").max(4000),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "نام و نام خانوادگی را وارد کنید"),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر وارد کنید"),
  phone: z.string().trim().min(5, "شماره تماس را وارد کنید"),
  company: optionalText(120),
  addressLine1: z.string().trim().min(3, "نشانی را وارد کنید"),
  addressLine2: optionalText(160),
  city: z.string().trim().min(2, "شهر را وارد کنید"),
  region: optionalText(120),
  postalCode: optionalText(30),
  country: z.string().trim().min(2, "کشور را وارد کنید"),
  notes: optionalText(1000),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  subtitle: optionalText(160),
  description: z.string().trim().min(1, "Description is required"),
  story: optionalText(4000),
  categoryId: z.string().min(1, "Select a category"),
  collectionId: z.string().optional(),
  priceToman: z.coerce.number().int("مبلغ باید عدد صحیح تومان باشد").min(0, "قیمت نمی‌تواند منفی باشد"),
  compareAtPriceToman: z.coerce.number().int().min(0).optional(),
  wholesalePriceToman: z.coerce.number().int().min(0).optional(),
  moq: z.coerce.number().int().min(1).optional(),
  material: optionalText(200),
  care: optionalText(300),
  origin: optionalText(120),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  isFeatured: z.boolean().optional(),
  seoTitle: optionalText(120),
  seoDescription: optionalText(200),
});

export const bannerSchema = z.object({
  name: z.string().trim().min(2, "Banner name is required"),
  location: z.enum(["HOMEPAGE_HERO", "HOMEPAGE_PROMO", "SHOP", "COLLECTIONS", "ANNOUNCEMENT"]),
  kicker: optionalText(80),
  title: z.string().trim().min(1, "Title is required"),
  subtitle: optionalText(300),
  ctaLabel: optionalText(40),
  ctaHref: optionalText(200),
  imageUrl: z.string().trim().min(1, "Image is required"),
  mobileImageUrl: optionalText(300),
  focalX: z.coerce.number().min(0).max(100),
  focalY: z.coerce.number().min(0).max(100),
  scale: z.coerce.number().min(100).max(160),
  height: z.enum(["compact", "medium", "large", "full"]),
  overlay: z.coerce.number().min(0).max(80),
  isActive: z.boolean().optional(),
});

export const inquiryStatusSchema = z.enum(["NEW", "REVIEWING", "QUOTED", "WON", "CLOSED"]);
export const orderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "IN_PRODUCTION",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
]);

export type FieldErrors = Record<string, string[] | undefined>;

export function flattenErrors(error: z.ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    result[key] = [...(result[key] ?? []), issue.message];
  }
  return result;
}
