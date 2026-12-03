import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { getAdminProducts } from "@/lib/products";
import { getCurrentAdmin } from "@/lib/auth";
import { formatBDT } from "@/lib/format";
import { PageHeader } from "@/components/admin/DashboardBits";
import { ConfirmSubmit, SubmitButton } from "@/components/admin/ButtonBits";
import { deleteProductAction, toggleProductAction } from "@/app/admin/_actions/products";

export const instant = false;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; active?: string; created?: string; deleted?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const [products, admin] = await Promise.all([
    getAdminProducts({ q: params.q, active: (params.active as "all" | "active" | "inactive") || "all" }),
    getCurrentAdmin(),
  ]);

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="প্রোডাক্ট যোগ করুন, দাম/স্টক আপডেট করুন এবং ছবি বদলান।"
        action={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full btn-espresso px-5 py-2.5 text-xs font-medium shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" /> নতুন প্রোডাক্ট
          </Link>
        }
      />

      {params.created === "1" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-4 py-2.5 text-xs text-[#2F6B3D]">
          <CheckCircle2 className="h-4 w-4" /> নতুন প্রোডাক্ট যোগ হয়েছে।
        </div>
      )}
      {params.deleted === "1" && (
        <div className="mb-4 rounded-xl border border-[#E9C3BA] bg-[#FBEDEA] px-4 py-2.5 text-xs text-[#9A3B2C]">
          প্রোডাক্টটি ডিলিট করা হয়েছে।
        </div>
      )}

      <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0]">
        <form className="flex flex-wrap items-center gap-2 border-b border-[#E5D9C8] p-4" method="get">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8677]" />
            <input
              name="q"
              defaultValue={params.q || ""}
              placeholder="নাম, slug বা ক্যাটাগরি..."
              className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 py-2 pl-9 pr-3 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
            />
          </div>

          <select
            name="active"
            defaultValue={params.active || "all"}
            className="rounded-xl border border-[#DDD0BF] bg-white/70 px-3 py-2 text-sm text-[#2C221E] focus:border-[#A65E3E] focus:outline-none"
          >
            <option value="all">সব</option>
            <option value="active">Active</option>
            <option value="inactive">Hidden</option>
          </select>

          <button type="submit" className="rounded-full btn-espresso px-5 py-2 text-xs font-medium">
            Filter
          </button>

          {(params.q || params.active) && (
            <Link href="/admin/products" className="text-xs text-[#8A7668] underline">
              Reset
            </Link>
          )}
        </form>

        {products.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-[#C0AE9C]" />
            <p className="mt-3 font-serif text-xl text-[#2C221E]">কোনো প্রোডাক্ট নেই</p>
            <p className="mt-1 text-xs text-[#8A7668]">নতুন প্রোডাক্ট যোগ করে শুরু করুন।</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5D9C8] text-[10px] uppercase tracking-wider text-[#8A7668]">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DB]">
                {products.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-[#F5EEE4]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-11 shrink-0 rounded-xl border border-[#E5D9C8] object-cover"
                          />
                        ) : (
                          <div className="h-11 w-11 shrink-0 rounded-xl bg-[#EFE7DC]" />
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="block truncate text-xs font-medium text-[#2C221E] hover:text-[#A65E3E]"
                          >
                            {product.name}
                          </Link>
                          <p className="truncate text-[10px] text-[#8A7668]">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5B4B42]">
                      <p>{product.category}</p>
                      <p className="text-[10px] text-[#8A7668]">{product.collectionGroup}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#2C221E]">
                      {formatBDT(product.priceBDT)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          product.stock === 0
                            ? "bg-[#FBEDEA] text-[#9A3B2C]"
                            : product.stock <= product.lowStockAt
                              ? "bg-[#FBF1DC] text-[#8A5A12]"
                              : "bg-[#EBF5EE] text-[#2F6B3D]"
                        }`}
                      >
                        {product.stock} pcs
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          product.isActive
                            ? "bg-[#EBF5EE] text-[#2F6B3D]"
                            : "bg-[#F2EFEB] text-[#5B4B42]"
                        }`}
                      >
                        {product.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <form action={toggleProductAction}>
                          <input type="hidden" name="id" value={product.id} />
                          <input type="hidden" name="next" value={product.isActive ? "false" : "true"} />
                          <SubmitButton
                            pendingText=""
                            title={product.isActive ? "Hide product" : "Publish product"}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0BF] text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                          >
                            {product.isActive ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </SubmitButton>
                        </form>

                        <Link
                          href={`/admin/products/${product.id}`}
                          title="Edit product"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0BF] text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>

                        {admin?.role === "OWNER" && (
                          <form action={deleteProductAction}>
                            <input type="hidden" name="id" value={product.id} />
                            <ConfirmSubmit
                              message={`"${product.name}" ডিলিট করবেন? এটি ফেরানো যাবে না।`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9C3BA] text-[#9A3B2C] hover:bg-[#FBEDEA]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </ConfirmSubmit>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
