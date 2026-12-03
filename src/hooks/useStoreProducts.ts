"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/data/products";

let cache: Product[] | null = null;
let inflight: Promise<Product[]> | null = null;

async function loadProducts(): Promise<Product[]> {
  if (cache) return cache;
  if (inflight) return inflight;

  inflight = fetch("/api/products")
    .then((response) => response.json())
    .then((json: { products?: Product[] }) => {
      cache = json.products ?? [];
      return cache;
    })
    .catch(() => {
      cache = [];
      return cache as Product[];
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function useStoreProducts() {
  const [products, setProducts] = useState<Product[]>(cache ?? []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    let active = true;

    loadProducts().then((list) => {
      if (!active) return;
      setProducts(list);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return { products, loading };
}
