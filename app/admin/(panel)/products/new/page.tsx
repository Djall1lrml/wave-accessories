import { createClient } from "@/lib/supabase-server";
import ProductForm from "@/components/ProductForm";

export default async function NewProduct() {
  const supabase = createClient();
  const { data: categories } = await supabase.from("categories").select("id, name_en").order("name_en");
  return (
    <>
      <h1>Add product</h1>
      <ProductForm categories={categories ?? []} />
    </>
  );
}
