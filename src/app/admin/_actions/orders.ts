"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { recordAudit, requireAdmin, requireOwner } from "@/lib/auth";
import { sendOrderNotification } from "@/lib/telegram";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/format";

function refreshOrderPaths(id: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");

  if (!id || !(ORDER_STATUSES as readonly string[]).includes(status)) {
    redirect(`/admin/orders/${id}?error=invalid`);
  }

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) redirect("/admin/orders");

  try {
    await prisma.$transaction(async (tx) => {
      if (status === "CANCELLED" && order.status !== "CANCELLED") {
        for (const item of order.items) {
          if (!item.productId) continue;
          await tx.product
            .update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            })
            .catch(() => undefined);
        }
      }

      if (order.status === "CANCELLED" && status !== "CANCELLED") {
        for (const item of order.items) {
          if (!item.productId) continue;
          const result = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (result.count !== 1) {
            throw new Error(`${item.name} — পর্যাপ্ত স্টক নেই`);
          }
        }
      }

      await tx.order.update({ where: { id }, data: { status: status as never } });
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Status update failed";
    redirect(`/admin/orders/${id}?error=${encodeURIComponent(message)}`);
  }

  after(() => recordAudit(admin.id, "UPDATE_ORDER_STATUS", "order", id, { status }));
  refreshOrderPaths(id);
  redirect(`/admin/orders/${id}?updated=status`);
}

export async function updatePaymentAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const paymentStatus = String(formData.get("paymentStatus") || "");
  const paymentRef = String(formData.get("paymentRef") || "").trim();

  const allowed = ["UNPAID", "PAID", "REFUNDED"];
  if (!id || !allowed.includes(paymentStatus)) {
    redirect(`/admin/orders/${id}?error=invalid`);
  }

  await prisma.order.update({
    where: { id },
    data: {
      paymentStatus: paymentStatus as never,
      paymentRef: paymentRef || null,
    },
  });

  after(() => recordAudit(admin.id, "UPDATE_PAYMENT", "order", id, { paymentStatus }));
  refreshOrderPaths(id);
  redirect(`/admin/orders/${id}?updated=payment`);
}

export async function updateAdminNoteAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const adminNote = String(formData.get("adminNote") || "").slice(0, 2000);

  await prisma.order.update({ where: { id }, data: { adminNote: adminNote || null } });
  after(() => recordAudit(admin.id, "UPDATE_ORDER_NOTE", "order", id));
  refreshOrderPaths(id);
  redirect(`/admin/orders/${id}?updated=note`);
}

export async function resendTelegramAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");

  if (!id) redirect("/admin/orders");

  const result = await sendOrderNotification(id);
  after(() =>
    recordAudit(admin.id, "RESEND_TELEGRAM", "order", id, {
      ok: result.ok,
      error: result.error,
    })
  );

  refreshOrderPaths(id);
  redirect(`/admin/orders/${id}?telegram=${result.ok ? "ok" : "fail"}`);
}

export async function deleteOrderAction(formData: FormData): Promise<void> {
  const admin = await requireOwner();
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/orders");

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) redirect("/admin/orders");

  await prisma.$transaction(async (tx) => {
    if (order.status !== "CANCELLED") {
      for (const item of order.items) {
        if (!item.productId) continue;
        await tx.product
          .update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          })
          .catch(() => undefined);
      }
    }
    await tx.order.delete({ where: { id } });
  });

  after(() =>
    recordAudit(admin.id, "DELETE_ORDER", "order", id, {
      orderNumber: order.orderNumber,
      status: order.status,
      total: order.totalBDT,
    })
  );

  refreshOrderPaths(id);
  redirect("/admin/orders?deleted=1");
}

export async function bulkStatusLabel(status: string): Promise<string> {
  return ORDER_STATUS_LABELS[status]?.en || status;
}
