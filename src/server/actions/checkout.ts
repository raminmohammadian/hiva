"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCart, writeCartLines } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { checkoutSchema, flattenErrors } from "@/lib/validation";
import { CheckoutError, createOrderFromCart } from "@/lib/checkout-core";
import type { ActionState } from "@/lib/action-types";

export async function placeOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company") || undefined,
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2") || undefined,
    city: formData.get("city"),
    region: formData.get("region") || undefined,
    postalCode: formData.get("postalCode") || undefined,
    country: formData.get("country"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای الزامی را کامل کنید." };
  }

  const cart = await getCart();
  if (cart.items.length === 0) {
    return { status: "error", message: "سبد خرید شما خالی است." };
  }

  const [user, settings] = await Promise.all([getSessionUser(), getSiteSettings()]);
  const data = parsed.data;

  let orderId: string;
  try {
    const order = await createOrderFromCart({
      lines: cart.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
      customer: data,
      shipping: {
        freeShippingThresholdToman: settings.freeShippingThresholdToman,
        shippingFlatRateToman: settings.shippingFlatRateToman,
      },
      actor: user ? { id: user.id, email: user.email } : null,
      userId: user?.id ?? null,
    });
    orderId = order.id;
  } catch (error) {
    if (error instanceof CheckoutError) {
      return { status: "error", message: error.message };
    }
    console.error("Checkout failed", error);
    return { status: "error", message: "ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید." };
  }

  await writeCartLines([]);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect(`/checkout/success/${orderId}`);
}
