import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import ProductForm, { type ExistingProduct } from "@/components/ProductForm";
import ConfirmForm from "@/components/ConfirmForm";
import { deleteProduct } from "../../../actions";

export default async function EditProduct({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const [{ data: p }, { data: categories }] = await Promise.all([
    supabase.from("products")
      .select("*, product_images(url, sort_order)")
      .eq("id", params.id)
      .single(),
    supabase.from("categories").select("id, name_en").order("name_en"),
  ]);
  if (!p) notFound();

  return (
    <>
      <h1>Edit product</h1>
      <ProductForm categories={categories ?? []} product={p as unknown as ExistingProduct} />
      <div style={{ marginTop: 24 }}>
        <ConfirmForm action={deleteProduct.bind(null, p.id)} message="Delete this product permanently? Past orders keep their snapshot.">
          <button className="btn danger">Delete product</button>
        </ConfirmForm>
      </div>
    </>
  );
}
