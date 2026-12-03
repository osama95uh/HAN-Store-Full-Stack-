import React, { Suspense } from "react";
import { getStoreProducts } from "@/lib/products";
import { ShopView } from "@/components/ShopView";

export default async function ShopPage() {
  const products = await getStoreProducts();

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5EFE6]" />}>
      <ShopView products={products} />
    </Suspense>
  );
}
