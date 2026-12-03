import { ProductForm } from "@/components/admin/ProductForm";
import { createProductAction } from "@/app/admin/_actions/products";

export const instant = false;

export default function NewProductPage() {
  return <ProductForm mode="create" action={createProductAction} />;
}
