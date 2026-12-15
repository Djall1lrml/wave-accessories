"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { ORDER_STATUSES, DELIVERY_STATUSES } from "@/lib/constants";

export type ProductPayload = {
  name_en: string;
  name_ar: string | null;
  description_en: string | null;
  description_ar: string | null;
  brand: string | null;
  category_id: string | null;
  price: number;
  old_price: number | null;
  stock_quantity: number;
  condition: "new" | "used" | "refurbished";
  is_featured: boolean;
  is_active: boolean;
  specifications: Record<string, string>;
  included_in_box: string | null;
  images: string[];
};

function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "item";
}

function refreshStore() {
  revalidatePath("/", "layout");
}

// ---------- Auth ----------
export async function logout() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- Orders ----------
export async function setOrderStatus(orderId: string, formData: FormData) {
  const supabase = createClient();
  const status = String(formData.get("status"));
  if (!ORDER_STATUSES.includes(status)) throw new Error("Invalid order status");

  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", orderId);
  if (error) throw new Error(error.message);

  await supabase.from("order_status_history").insert({ order_id: orderId, status, changed_by: user?.id });
  revalidatePath("/admin", "layout");
}

export async function setDeliveryStatus(orderId: string, formData: FormData) {
  const supabase = createClient();
  const delivery_status = String(formData.get("delivery_status"));
  if (!DELIVERY_STATUSES.includes(delivery_status)) throw new Error("Invalid delivery status");
  const { error } = await supabase
    .from("orders")
    .update({ delivery_status, updated_at: new Date().toISOString() })
    .eq("id", orderId);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/orders/${orderId}`);
}

// ---------- Products ----------
export async function saveProduct(id: string | null, p: ProductPayload): Promise<{ id?: string; error?: string }> {
  const supabase = createClient();
  if (!p.name_en.trim()) return { error: "English name is required." };
  if (!(p.price >= 0)) return { error: "A valid price is required." };
  if (p.old_price !== null && p.old_price < p.price) return { error: "Previous price must be higher than the current price." };

  const row = {
    name_en: p.name_en.trim(),
    name_ar: p.name_ar,
    description_en: p.description_en,
    description_ar: p.description_ar,
    brand: p.brand,
    category_id: p.category_id,
    price: p.price,
    old_price: p.old_price,
    stock_quantity: p.stock_quantity,
    condition: p.condition,
    specifications: p.specifications,
    included_in_box: p.included_in_box,
    is_featured: p.is_featured,
    is_active: p.is_active,
    updated_at: new Date().toISOString(),
  };

  let productId = id;
  if (id) {
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert({ ...row, slug: `${slugify(row.name_en)}-${Date.now().toString(36)}` })
      .select("id")
      .single();
    if (error) return { error: error.message };
    productId = data.id;
  }

  await supabase.from("product_images").delete().eq("product_id", productId!);
  if (p.images.length) {
    const { error } = await supabase.from("product_images").insert(
      p.images.map((url, i) => ({ product_id: productId, url, sort_order: i }))
    );
    if (error) return { error: error.message };
  }

  refreshStore();
  revalidatePath("/admin/products");
  return { id: productId! };
}

export async function deleteProduct(id: string, _fd?: FormData) {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshStore();
  revalidatePath("/admin/products");
}

// ---------- Categories ----------
async function uploadImage(supabase: ReturnType<typeof createClient>, value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0) return null;
  const path = `categories/${crypto.randomUUID()}-${value.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const bucket = supabase.storage.from("product-images");
  const { error } = await bucket.upload(path, value, { contentType: value.type });
  if (error) throw new Error(error.message);
  return bucket.getPublicUrl(path).data.publicUrl;
}

export async function createCategory(formData: FormData) {
  const supabase = createClient();
  const nameEn = String(formData.get("name_en") ?? "").trim();
  const nameAr = String(formData.get("name_ar") ?? "").trim() || nameEn;
  if (!nameEn) redirect("/admin/categories?error=" + encodeURIComponent("English name is required."));

  const image_url = await uploadImage(supabase, formData.get("image"));
  const { error } = await supabase.from("categories").insert({
    slug: slugify(nameEn), name_en: nameEn, name_ar: nameAr, image_url,
  });
  if (error) redirect("/admin/categories?error=" + encodeURIComponent(error.message));

  refreshStore();
  revalidatePath("/admin/categories");
}

export async function toggleCategory(id: string, next: boolean, _fd?: FormData) {
  const supabase = createClient();
  const { error } = await supabase.from("categories").update({ is_active: next }).eq("id", id);
  if (error) throw new Error(error.message);
  refreshStore();
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: string, _fd?: FormData) {
  const supabase = createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    const msg = error.code === "23503"
      ? "This category still contains products. Move them to another category first."
      : error.message;
    redirect("/admin/categories?error=" + encodeURIComponent(msg));
  }
  refreshStore();
  revalidatePath("/admin/categories");
}

// ---------- Delivery / wilayas ----------
const num = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : Number(s);
};

export async function saveWilaya(code: number, formData: FormData) {
  const supabase = createClient();
  const { error } = await supabase
    .from("wilayas")
    .update({
      home_fee: num(formData.get("home_fee")),
      desk_fee: num(formData.get("desk_fee")),
      estimated_days: String(formData.get("estimated_days") ?? "").trim() || null,
      is_delivery_enabled: formData.get("is_delivery_enabled") === "on",
      updated_at: new Date().toISOString(),
    })
    .eq("code", code);
  if (error) throw new Error(error.message);
  refreshStore();
  revalidatePath("/admin/delivery");
}

// ---------- Site settings ----------
export async function saveSettings(formData: FormData) {
  const supabase = createClient();
  const text = (k: string) => String(formData.get(k) ?? "").trim() || null;
  const { error } = await supabase
    .from("site_settings")
    .update({
      store_name: text("store_name"),
      phone: text("phone"),
      whatsapp: text("whatsapp"),
      email: text("email"),
      instagram_url: text("instagram_url"),
      facebook_url: text("facebook_url"),
      tiktok_url: text("tiktok_url"),
      address: text("address"),
      working_hours: text("working_hours"),
      support_message: text("support_message"),
      cod_enabled: formData.get("cod_enabled") === "on",
    })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  refreshStore();
  revalidatePath("/admin/settings");
}
