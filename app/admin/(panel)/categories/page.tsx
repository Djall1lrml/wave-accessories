import { createClient } from "@/lib/supabase-server";
import { createCategory, toggleCategory, deleteCategory } from "../../actions";
import ConfirmForm from "@/components/ConfirmForm";

export default async function Categories({ searchParams }: { searchParams: { error?: string } }) {
  const supabase = createClient();
  const { data: cats } = await supabase
    .from("categories")
    .select("id, slug, name_en, name_ar, image_url, is_active")
    .order("name_en");

  return (
    <>
      <h1>Categories</h1>
      {searchParams.error && <p className="error">{searchParams.error}</p>}

      <form action={createCategory} className="card stack" encType="multipart/form-data">
        <h3>Add category</h3>
        <div className="form-grid">
          <label>Name (English)<input name="name_en" required /></label>
          <label>Name (Arabic)<input name="name_ar" /></label>
        </div>
        <label>Image<input name="image" type="file" accept="image/*" /></label>
        <button className="btn">Add category</button>
      </form>

      <div className="table-wrap" style={{ marginTop: 24 }}>
        <table>
          <thead><tr><th>Image</th><th>English</th><th>Arabic</th><th>Slug</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {(cats ?? []).map((c) => (
              <tr key={c.id}>
                <td>{c.image_url ? <img src={c.image_url} alt="" width={48} height={48} style={{ objectFit: "cover", borderRadius: 8 }} /> : "—"}</td>
                <td>{c.name_en}</td>
                <td>{c.name_ar}</td>
                <td className="muted">{c.slug}</td>
                <td>{c.is_active ? "Enabled" : "Disabled"}</td>
                <td className="inline">
                  <form action={toggleCategory.bind(null, c.id, !c.is_active)}>
                    <button className="btn ghost small">{c.is_active ? "Disable" : "Enable"}</button>
                  </form>
                  <ConfirmForm action={deleteCategory.bind(null, c.id)} message="Delete this category? It must have no products.">
                    <button className="btn danger small">Delete</button>
                  </ConfirmForm>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
