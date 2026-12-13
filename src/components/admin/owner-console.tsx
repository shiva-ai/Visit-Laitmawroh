"use client";

import Image from "next/image";
import Link from "@/components/site-link";
import {
  BarChart3,
  Check,
  ChevronRight,
  CircleHelp,
  ImagePlus,
  LogOut,
  MessageCircle,
  Package,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type {
  Experience,
  MediaAsset,
  Package as TrekPackage,
  Product,
  SiteSettings,
  Trek,
} from "@/lib/content";
import { compressImage } from "@/lib/compress-image";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { COOPERATIVE_LOGO_PATH, COOPERATIVE_NAME } from "@/lib/site";

type MainTab = "products" | "content" | "media" | "enquiries" | "settings";
type ContentTab = "trek" | "packages" | "experiences";
type EnquiryRow = {
  id: string;
  name: string;
  phone: string;
  preferred_date: string;
  group_size: number;
  package_name: string;
  message: string;
  status: "new" | "replied" | "booked";
  created_at: string;
};
type ProductFormState = {
  id: string | null;
  name: string;
  category: string;
  description: string;
  maker_story: string;
  price: string;
  in_stock: boolean;
  image_url: string;
};
type ContentFormState = {
  id: string | null;
  name: string;
  slug: string;
  summary: string;
  description: string;
  price: string;
  is_featured: boolean;
  is_published: boolean;
  distance: string;
  duration: string;
  difficulty: string;
  best_season: string;
  carry_list: string;
  safety_notes: string;
  checkpoints: string;
  media_url: string;
  media_type: "" | "image" | "video" | "youtube" | "vimeo";
};
type SettingsForm = Omit<SiteSettings, "id">;

const emptyProduct: ProductFormState = {
  id: null,
  name: "",
  category: "",
  description: "",
  maker_story: "",
  price: "",
  in_stock: true,
  image_url: "",
};

const emptyContent: ContentFormState = {
  id: null,
  name: "",
  slug: "",
  summary: "",
  description: "",
  price: "",
  is_featured: false,
  is_published: false,
  distance: "",
  duration: "",
  difficulty: "",
  best_season: "",
  carry_list: "",
  safety_notes: "",
  checkpoints: "",
  media_url: "",
  media_type: "",
};

const emptySettings: SettingsForm = {
  hero_headline: "Wei Kyllang by day. Stars by night.",
  whatsapp_number: "",
  contact_phone: "",
  contact_email: "",
  contact_address: "",
};

const mainTabs: { id: MainTab; label: string; hindi: string; icon: typeof Package }[] = [
  { id: "products", label: "Products", hindi: "उत्पाद", icon: Package },
  { id: "content", label: "Treks & experiences", hindi: "ट्रेक", icon: Sparkles },
  { id: "media", label: "Media", hindi: "मीडिया", icon: ImagePlus },
  { id: "enquiries", label: "Enquiries", hindi: "पूछताछ", icon: MessageCircle },
  { id: "settings", label: "Settings", hindi: "सेटिंग्स", icon: Settings },
];

function createSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function phoneUrl(phone: string, name: string) {
  const number = phone.replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hello ${name}, thank you for contacting ${COOPERATIVE_NAME}. We’re following up on your visit enquiry.`,
  );
  return `https://wa.me/${number}?text=${message}`;
}

function normalizeProduct(product: Product): ProductFormState {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    description: product.description,
    maker_story: product.maker_story,
    price: String(product.price),
    in_stock: product.in_stock,
    image_url: product.image_url ?? "",
  };
}

function normalizeContent(
  kind: ContentTab,
  item: Trek | TrekPackage | Experience,
): ContentFormState {
  const common = {
    ...emptyContent,
    id: item.id,
    name: item.name,
    slug: item.slug,
    is_published: item.is_published,
  };

  if (kind === "trek") {
    const trek = item as Trek;
    return {
      ...common,
      distance: trek.distance,
      duration: trek.duration,
      description: trek.description,
      difficulty: trek.difficulty,
      best_season: trek.best_season,
      carry_list: trek.carry_list.join("\n"),
      safety_notes: trek.safety_notes,
      checkpoints: trek.checkpoints.map((step) => `${step.name} | ${step.detail}`).join("\n"),
    };
  }
  if (kind === "packages") {
    const itemPackage = item as TrekPackage;
    return {
      ...common,
      summary: itemPackage.summary,
      description: itemPackage.description,
      price: String(itemPackage.price),
      is_featured: itemPackage.is_featured,
    };
  }
  const experience = item as Experience;
  return {
    ...common,
    description: experience.description,
    media_url: experience.media_url ?? "",
    media_type: experience.media_type ?? "",
  };
}

export function OwnerConsole() {
  const client = useMemo(() => getSupabaseBrowserClient(), []);
  const [activeTab, setActiveTab] = useState<MainTab>("products");
  const [contentTab, setContentTab] = useState<ContentTab>("packages");
  const [isHindi, setIsHindi] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(Boolean(client));
  const [isOwner, setIsOwner] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [productForm, setProductForm] = useState<ProductFormState>(emptyProduct);
  const [isProductEditorOpen, setIsProductEditorOpen] = useState(false);
  const [trek, setTrek] = useState<Trek | null>(null);
  const [packages, setPackages] = useState<TrekPackage[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [contentForm, setContentForm] = useState<ContentFormState>(emptyContent);
  const [isContentEditorOpen, setIsContentEditorOpen] = useState(false);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaAlt, setMediaAlt] = useState("");
  const [mediaPublished, setMediaPublished] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [settings, setSettings] = useState<SettingsForm>(emptySettings);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }, []);

  async function notifyPublicSave(message: string) {
    try {
      const response = await fetch("/api/admin/revalidate", { method: "POST" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "Could not refresh the public pages.");
      }
      notify(message);
    } catch (refreshError) {
      setError(
        `Your changes were saved, but the public pages could not be refreshed: ${
          refreshError instanceof Error ? refreshError.message : "Please try again."
        }`,
      );
    }
  }

  const loadTab = useCallback(
    async (tab: MainTab) => {
      if (!client) return;
      setError("");
      setIsSaving(true);
      try {
        if (tab === "products") {
          const { data, error: queryError } = await client
            .from("products")
            .select("*")
            .order("sort_order", { ascending: true });
          if (queryError) throw queryError;
          setProducts((data as Product[]) ?? []);
        } else if (tab === "content") {
          const [trekResult, packageResult, experienceResult] = await Promise.all([
            client.from("treks").select("*").order("created_at", { ascending: true }),
            client.from("packages").select("*").order("sort_order", { ascending: true }),
            client.from("experiences").select("*").order("sort_order", { ascending: true }),
          ]);
          if (trekResult.error) throw trekResult.error;
          if (packageResult.error) throw packageResult.error;
          if (experienceResult.error) throw experienceResult.error;
          setTrek((trekResult.data?.[0] as Trek | undefined) ?? null);
          setPackages((packageResult.data as TrekPackage[]) ?? []);
          setExperiences((experienceResult.data as Experience[]) ?? []);
        } else if (tab === "media") {
          const { data, error: queryError } = await client
            .from("media")
            .select("*")
            .order("created_at", { ascending: false });
          if (queryError) throw queryError;
          setMedia((data as MediaAsset[]) ?? []);
        } else if (tab === "enquiries") {
          const { data, error: queryError } = await client
            .from("enquiries")
            .select("*")
            .order("created_at", { ascending: false });
          if (queryError) throw queryError;
          setEnquiries((data as EnquiryRow[]) ?? []);
        } else if (tab === "settings") {
          const { data, error: queryError } = await client
            .from("site_settings")
            .select("*")
            .eq("id", 1)
            .maybeSingle();
          if (queryError) throw queryError;
          if (data) {
            const current = data as SiteSettings;
            setSettings({
              hero_headline: current.hero_headline,
              whatsapp_number: current.whatsapp_number,
              contact_phone: current.contact_phone,
              contact_email: current.contact_email,
              contact_address: current.contact_address,
            });
          }
        }
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load this section. Please try again.",
        );
      } finally {
        setIsSaving(false);
      }
    },
    [client],
  );

  useEffect(() => {
    if (!client) return;
    let active = true;
    void client.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError) {
        setLoginError(authError.message);
      }
      const owner = data.user?.app_metadata.role === "owner";
      setIsOwner(owner);
      if (owner) void loadTab("products");
      setIsCheckingSession(false);
    });

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const owner = session?.user.app_metadata.role === "owner";
      setIsOwner(owner);
      setIsCheckingSession(false);
      if (owner) void loadTab("products");
      if (session && !owner) {
        setLoginError("This account does not have the cooperative owner role.");
        void client.auth.signOut();
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [client, loadTab]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    setLoginError("");
    setIsSaving(true);
    const { data, error: signInError } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setIsSaving(false);
    if (signInError) {
      setLoginError("Sign in failed. Check your email and password.");
      return;
    }
    if (data.user.app_metadata.role !== "owner") {
      await client.auth.signOut();
      setLoginError("This account does not have the cooperative owner role.");
      return;
    }
    setIsOwner(true);
    setPassword("");
    await loadTab("products");
  }

  async function handleSignOut() {
    if (!client) return;
    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
      return;
    }
    setIsOwner(false);
    setProducts([]);
    setError("");
  }

  async function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    setError("");
    setIsSaving(true);
    const payload = {
      name: productForm.name.trim(),
      slug: createSlug(productForm.name),
      category: productForm.category.trim(),
      description: productForm.description.trim(),
      maker_story: productForm.maker_story.trim(),
      price: Number(productForm.price),
      in_stock: productForm.in_stock,
      is_published: true,
      is_placeholder: false,
      image_url: productForm.image_url || null,
    };
    const result = productForm.id
      ? await client.from("products").update(payload).eq("id", productForm.id)
      : await client.from("products").insert(payload);
    setIsSaving(false);
    if (result.error) {
      setError(`Could not save product: ${result.error.message}`);
      return;
    }
    setIsProductEditorOpen(false);
    setProductForm(emptyProduct);
    await loadTab("products");
    await notifyPublicSave("Product saved");
  }

  async function uploadFile(file: File, folder: string) {
    if (!client) throw new Error("Supabase is not configured.");
    let upload = file;
    if (file.type.startsWith("image/")) {
      upload = await compressImage(file);
      if (upload.size > 5 * 1024 * 1024) {
        throw new Error("Images must be 5 MB or smaller after compression.");
      }
    } else if (file.type.startsWith("video/")) {
      if (!["video/mp4", "video/webm"].includes(file.type)) {
        throw new Error("Choose an MP4 or WebM video.");
      }
      if (file.size > 25 * 1024 * 1024) {
        throw new Error("Videos must be 25 MB or smaller. Paste a video link for larger files.");
      }
    } else {
      throw new Error("Choose a supported photo or video file.");
    }

    const safeName = upload.name.replace(/[^\w.-]/g, "-");
    const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await client.storage
      .from("cooperative-media")
      .upload(path, upload, { cacheControl: "31536000", upsert: false, contentType: upload.type });
    if (uploadError) throw new Error(uploadError.message);
    const { data } = client.storage.from("cooperative-media").getPublicUrl(path);
    return { url: data.publicUrl, path, file: upload };
  }

  async function handleProductImage(file?: File) {
    if (!file || !client) return;
    setError("");
    setUploadMessage("Preparing photo…");
    try {
      const uploaded = await uploadFile(file, "products");
      setProductForm((current) => ({ ...current, image_url: uploaded.url }));
      setUploadMessage("Photo ready");
      notify("Photo attached");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload this photo.");
      setUploadMessage("");
    }
  }

  async function handleMediaUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    const form = event.currentTarget;
    const file = (new FormData(form).get("media_file") as File | null) ?? null;
    if (!file || file.size === 0) {
      setError("Choose a photo or video to upload.");
      return;
    }
    setError("");
    setUploadMessage("Preparing upload…");
    setIsSaving(true);
    let storagePath = "";
    try {
      const uploaded = await uploadFile(file, "stories");
      storagePath = uploaded.path;
      const isImage = uploaded.file.type.startsWith("image/");
      const title = mediaTitle.trim() || uploaded.file.name.replace(/\.[^.]+$/, "");
      const { error: insertError } = await client.from("media").insert({
        title,
        alt_text: mediaAlt.trim() || title,
        url: uploaded.url,
        storage_path: uploaded.path,
        media_type: isImage ? "image" : "video",
        is_published: mediaPublished,
        is_placeholder: false,
      });
      if (insertError) {
        const { error: cleanupError } = await client.storage
          .from("cooperative-media")
          .remove([storagePath]);
        if (cleanupError) {
          console.error("Could not clean up uploaded file after metadata save failed:", cleanupError.message);
        }
        throw new Error(`The file uploaded but its media record could not be saved: ${insertError.message}`);
      }
      setMediaTitle("");
      setMediaAlt("");
      setUploadMessage("Upload complete");
      form.reset();
      await loadTab("media");
      await notifyPublicSave("Media uploaded");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload this file.");
      setUploadMessage("");
    } finally {
      setIsSaving(false);
    }
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    setError("");
    setIsSaving(true);
    let result: { error: Error | null };
    if (contentTab === "trek") {
      const checkpoints = contentForm.checkpoints
        .split("\n")
        .map((line) => line.split("|").map((part) => part.trim()))
        .filter((parts) => parts.some(Boolean));
      if (checkpoints.some((parts) => parts.length < 2 || !parts[0] || !parts.slice(1).join("|"))) {
        setError("Write each checkpoint as: Name | short detail.");
        setIsSaving(false);
        return;
      }
      const payload = {
        name: contentForm.name.trim(),
        slug: createSlug(contentForm.name),
        distance: contentForm.distance.trim(),
        duration: contentForm.duration.trim(),
        description: contentForm.description.trim(),
        difficulty: contentForm.difficulty.trim(),
        best_season: contentForm.best_season.trim(),
        carry_list: contentForm.carry_list.split("\n").map((line) => line.trim()).filter(Boolean),
        safety_notes: contentForm.safety_notes.trim(),
        checkpoints: checkpoints.map((parts) => ({ name: parts[0], detail: parts.slice(1).join("|").trim() })),
        is_published: contentForm.is_published,
        is_placeholder: false,
      };
      result = contentForm.id
        ? await client.from("treks").update(payload).eq("id", contentForm.id)
        : await client.from("treks").insert(payload);
    } else if (contentTab === "packages") {
      const payload = {
        name: contentForm.name.trim(),
        slug: createSlug(contentForm.name),
        summary: contentForm.summary.trim(),
        description: contentForm.description.trim(),
        price: Number(contentForm.price),
        is_featured: contentForm.is_featured,
        is_published: contentForm.is_published,
        is_placeholder: false,
      };
      result = contentForm.id
        ? await client.from("packages").update(payload).eq("id", contentForm.id)
        : await client.from("packages").insert(payload);
    } else {
      const payload = {
        name: contentForm.name.trim(),
        slug: createSlug(contentForm.name),
        description: contentForm.description.trim(),
        media_url: contentForm.media_url.trim() || null,
        media_type: contentForm.media_type || null,
        is_published: contentForm.is_published,
        is_placeholder: false,
      };
      result = contentForm.id
        ? await client.from("experiences").update(payload).eq("id", contentForm.id)
        : await client.from("experiences").insert(payload);
    }
    setIsSaving(false);
    if (result.error) {
      setError(`Could not save content: ${result.error.message}`);
      return;
    }
    setIsContentEditorOpen(false);
    setContentForm(emptyContent);
    await loadTab("content");
    await notifyPublicSave("Changes saved");
  }

  async function deleteItem(table: string, id: string, label: string) {
    if (!client || !window.confirm(`Delete “${label}”? This cannot be undone.`)) return;
    if (table === "media") {
      const { data: item, error: lookupError } = await client
        .from("media")
        .select("storage_path")
        .eq("id", id)
        .maybeSingle();
      if (lookupError) {
        setError(`Could not find media file: ${lookupError.message}`);
        return;
      }
      if (item?.storage_path) {
        const { error: storageError } = await client.storage
          .from("cooperative-media")
          .remove([item.storage_path]);
        if (storageError) {
          setError(`Could not remove media file: ${storageError.message}`);
          return;
        }
      }
    }
    const { error: deleteError } = await client.from(table).delete().eq("id", id);
    if (deleteError) {
      setError(`Could not delete item: ${deleteError.message}`);
      return;
    }
    if (table === "products" || table === "packages" || table === "experiences" || table === "media") {
      await notifyPublicSave("Item deleted");
    } else {
      notify("Item deleted");
    }
    await loadTab(activeTab);
  }

  async function updateEnquiryStatus(id: string, status: EnquiryRow["status"]) {
    if (!client) return;
    const { error: updateError } = await client.from("enquiries").update({ status }).eq("id", id);
    if (updateError) {
      setError(`Could not update enquiry: ${updateError.message}`);
      return;
    }
    notify("Enquiry updated");
    await loadTab("enquiries");
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) return;
    setIsSaving(true);
    setError("");
    const { error: saveError } = await client
      .from("site_settings")
      .upsert({ id: 1, ...settings, updated_at: new Date().toISOString() }, { onConflict: "id" });
    setIsSaving(false);
    if (saveError) {
      setError(`Could not save settings: ${saveError.message}`);
      return;
    }
    await notifyPublicSave("Settings saved");
  }

  function editContent(item: Trek | TrekPackage | Experience) {
    setContentForm(normalizeContent(contentTab, item));
    setIsContentEditorOpen(true);
  }

  function updateContentForm<K extends keyof ContentFormState>(
    key: K,
    value: ContentFormState[K],
  ) {
    setContentForm((current) => ({ ...current, [key]: value }));
  }

  const heading = isHindi ? "मालिक मोड" : "Owner mode";

  if (!client) {
    return (
      <main id="main-content" className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-brand-mark"><Image src={COOPERATIVE_LOGO_PATH} alt="" width={48} height={48} /></div>
          <span className="eyebrow">{COOPERATIVE_NAME}</span>
          <h1>Owner mode</h1>
          <p>Connect this project to Supabase before signing in to manage cooperative content.</p>
          <div className="admin-setup-note">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to your local environment.
          </div>
          <p className="admin-setup-footnote">Supabase setup steps are in the project README.</p>
        </div>
      </main>
    );
  }

  if (isCheckingSession) {
    return <main id="main-content" className="admin-loading"><span className="admin-spinner" />Checking your owner access…</main>;
  }

  if (!isOwner) {
    return (
      <main id="main-content" className="admin-login-page">
        <form className="admin-login-card" onSubmit={handleSignIn}>
          <div className="admin-brand-mark"><Image src={COOPERATIVE_LOGO_PATH} alt="" width={48} height={48} /></div>
          <span className="eyebrow">{COOPERATIVE_NAME}</span>
          <h1>Welcome back.</h1>
          <p>Sign in with the cooperative owner account to manage your village website.</p>
          <label>
            Email address
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {loginError && <p className="admin-error" role="alert">{loginError}</p>}
          <button className="button button-dark admin-submit" type="submit" disabled={isSaving}>
            {isSaving ? "Signing in…" : "Sign in to owner mode"} <ChevronRight size={16} />
          </button>
          <Link className="admin-back-link" href="/">← Back to the public site</Link>
        </form>
      </main>
    );
  }

  return (
    <main id="main-content" className="admin-app">
      <header className="admin-topbar">
        <div className="admin-identity">
          <span className="admin-brand-mark"><Image src={COOPERATIVE_LOGO_PATH} alt="" width={38} height={38} /></span>
          <span><strong>{heading}</strong><small>{COOPERATIVE_NAME}</small></span>
        </div>
        <div className="admin-top-actions">
          <button className="language-toggle" type="button" onClick={() => setIsHindi((value) => !value)}>
            {isHindi ? "हिन्दी / EN" : "EN / हिन्दी"}
          </button>
          <button className="admin-signout" type="button" onClick={() => void handleSignOut()} aria-label="Sign out">
            <LogOut size={18} /><span>Sign out</span>
          </button>
        </div>
      </header>

      <div className="admin-workspace">
        <aside className="admin-side-nav" aria-label="Owner sections">
          {mainTabs.map(({ id, label, hindi, icon: Icon }) => (
            <button
              className={activeTab === id ? "admin-tab is-active" : "admin-tab"}
              type="button"
              key={id}
              onClick={() => {
                setActiveTab(id);
                void loadTab(id);
              }}
            >
              <Icon size={18} /> {isHindi ? hindi : label}
              {id === "enquiries" && enquiries.some((item) => item.status === "new") && (
                <span className="admin-nav-dot" aria-label="New enquiries" />
              )}
            </button>
          ))}
          <Link className="admin-tab" href="/admin/insights">
            <BarChart3 size={18} /> {isHindi ? "अंतर्दृष्टि" : "Insights"}
          </Link>
          <div className="admin-help-card">
            <CircleHelp size={18} />
            <p>Need a hand? Your content is saved when you tap Save.</p>
          </div>
        </aside>

        <div className="admin-content">
          {error && (
            <div className="admin-alert" role="alert">
              <span>{error}</span>
              <button type="button" aria-label="Dismiss error" onClick={() => setError("")}><X size={15} /></button>
            </div>
          )}

          {activeTab === "products" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <span className="eyebrow">Village shop</span>
                  <h1>{isHindi ? "आपके उत्पाद" : "Your products"}</h1>
                  <p>Add a product or update its story and availability.</p>
                </div>
                <button
                  className="button button-dark"
                  type="button"
                  onClick={() => {
                    setProductForm(emptyProduct);
                    setIsProductEditorOpen((open) => !open);
                  }}
                >
                  {isProductEditorOpen ? <X size={16} /> : <span>+</span>}
                  {isProductEditorOpen ? "Close" : "Add product"}
                </button>
              </div>

              {isProductEditorOpen && (
                <form className="admin-form-card" onSubmit={handleProductSubmit}>
                  <h2>{productForm.id ? "Edit product" : "New product"}</h2>
                  <label className="admin-upload-tile">
                    <ImagePlus size={20} />
                    <span>{uploadMessage || (productForm.image_url ? "Product photo attached" : "Add a product photo")}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void handleProductImage(event.target.files?.[0])} />
                  </label>
                  <div className="admin-form-grid">
                    <label>Product name<input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required maxLength={120} /></label>
                    <label>Category<input value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} maxLength={80} /></label>
                    <label>Price (₹)<input type="number" min="0" step="1" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required /></label>
                    <label className="admin-checkbox-row"><span>In stock</span><input type="checkbox" checked={productForm.in_stock} onChange={(event) => setProductForm({ ...productForm, in_stock: event.target.checked })} /></label>
                  </div>
                  <label>Short description<textarea rows={2} value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} maxLength={500} required /></label>
                  <label>Maker story<textarea rows={3} value={productForm.maker_story} onChange={(event) => setProductForm({ ...productForm, maker_story: event.target.value })} maxLength={1500} /></label>
                  <button className="button button-dark admin-submit" type="submit" disabled={isSaving}>
                    {isSaving ? "Saving…" : "Save product"} <Check size={17} />
                  </button>
                </form>
              )}

              <div className="admin-list">
                {products.map((product) => (
                  <article className="admin-product-row" key={product.id}>
                    <div className="admin-product-thumb">{product.image_url ? <Image src={product.image_url} alt={product.name} fill sizes="64px" /> : <Package size={20} />}</div>
                    <div className="admin-row-copy">
                      <strong>{product.name}</strong>
                      <span>₹{product.price} · {product.in_stock ? "In stock" : "Out of stock"}</span>
                    </div>
                    <button className="admin-small-button" type="button" onClick={() => { setProductForm(normalizeProduct(product)); setIsProductEditorOpen(true); }}>Edit</button>
                    <button className="admin-icon-button danger" type="button" aria-label={`Delete ${product.name}`} onClick={() => void deleteItem("products", product.id, product.name)}><Trash2 size={16} /></button>
                  </article>
                ))}
                {!products.length && !isSaving && <p className="admin-empty">No products yet. Add your first village-made product.</p>}
              </div>
            </section>
          )}

          {activeTab === "content" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <span className="eyebrow">Your stories, your details</span>
                  <h1>Treks & experiences</h1>
                  <p>Keep route facts, package prices, and experience details up to date.</p>
                </div>
              </div>
              <div className="admin-segmented-tabs" role="tablist" aria-label="Content type">
                {(["trek", "packages", "experiences"] as const).map((kind) => (
                  <button className={contentTab === kind ? "is-active" : ""} type="button" role="tab" aria-selected={contentTab === kind} key={kind} onClick={() => { setContentTab(kind); setIsContentEditorOpen(false); }}>
                    {kind === "trek" ? "Trek facts" : kind === "packages" ? "Packages" : "Experiences"}
                  </button>
                ))}
              </div>
              <div className="admin-panel-heading admin-subheading">
                <h2>{contentTab === "trek" ? "Your trail details" : contentTab === "packages" ? "Your packages" : "Village experiences"}</h2>
                {contentTab !== "trek" && (
                  <button className="button button-dark" type="button" onClick={() => { setContentForm(emptyContent); setIsContentEditorOpen(true); }}>
                    + Add {contentTab === "packages" ? "package" : "experience"}
                  </button>
                )}
              </div>
              {contentTab === "trek" && trek && !isContentEditorOpen && (
                <div className="admin-content-summary">
                  <div><strong>{trek.name}</strong><span>{trek.distance} · {trek.duration} · {trek.difficulty}</span></div>
                  <button className="admin-small-button" type="button" onClick={() => editContent(trek)}>Edit facts</button>
                </div>
              )}
              {contentTab === "trek" && !trek && !isContentEditorOpen && (
                <div className="admin-content-summary"><span>No trek details yet.</span><button className="admin-small-button" type="button" onClick={() => { setContentForm(emptyContent); setIsContentEditorOpen(true); }}>Add trek</button></div>
              )}
              {contentTab === "packages" && packages.map((item) => (
                <div className="admin-content-summary" key={item.id}>
                  <div><strong>{item.name}</strong><span>₹{item.price} · {item.is_published ? "Visible" : "Hidden"}</span></div>
                  <button className="admin-small-button" type="button" onClick={() => editContent(item)}>Edit</button>
                  <button className="admin-icon-button danger" type="button" aria-label={`Delete ${item.name}`} onClick={() => void deleteItem("packages", item.id, item.name)}><Trash2 size={16} /></button>
                </div>
              ))}
              {contentTab === "experiences" && experiences.map((item) => (
                <div className="admin-content-summary" key={item.id}>
                  <div><strong>{item.name}</strong><span>{item.is_published ? "Visible to visitors" : "Hidden from visitors"}</span></div>
                  <button className="admin-small-button" type="button" onClick={() => editContent(item)}>Edit</button>
                  <button className="admin-icon-button danger" type="button" aria-label={`Delete ${item.name}`} onClick={() => void deleteItem("experiences", item.id, item.name)}><Trash2 size={16} /></button>
                </div>
              ))}
              {isContentEditorOpen && (
                <form className="admin-form-card" onSubmit={saveContent}>
                  <h2>{contentForm.id ? "Edit details" : "Add details"}</h2>
                  <label>{contentTab === "trek" ? "Trek name" : contentTab === "packages" ? "Package name" : "Experience name"}<input value={contentForm.name} onChange={(event) => updateContentForm("name", event.target.value)} required maxLength={140} /></label>
                  {contentTab === "trek" && (
                    <>
                      <label>Trail overview<textarea rows={3} value={contentForm.description} onChange={(event) => updateContentForm("description", event.target.value)} required /></label>
                      <div className="admin-form-grid">
                        <label>Distance<input value={contentForm.distance} onChange={(event) => updateContentForm("distance", event.target.value)} /></label>
                        <label>Duration<input value={contentForm.duration} onChange={(event) => updateContentForm("duration", event.target.value)} /></label>
                        <label>Difficulty<input value={contentForm.difficulty} onChange={(event) => updateContentForm("difficulty", event.target.value)} /></label>
                        <label>Best season<input value={contentForm.best_season} onChange={(event) => updateContentForm("best_season", event.target.value)} /></label>
                      </div>
                      <label>What to carry <span className="admin-hint">One item per line</span><textarea rows={4} value={contentForm.carry_list} onChange={(event) => updateContentForm("carry_list", event.target.value)} /></label>
                      <label>Trail checkpoints <span className="admin-hint">One per line: Name | short detail</span><textarea rows={5} value={contentForm.checkpoints} onChange={(event) => updateContentForm("checkpoints", event.target.value)} /></label>
                      <label>Safety notes<textarea rows={3} value={contentForm.safety_notes} onChange={(event) => updateContentForm("safety_notes", event.target.value)} /></label>
                    </>
                  )}
                  {contentTab === "packages" && (
                    <>
                      <label>Short summary<input value={contentForm.summary} onChange={(event) => updateContentForm("summary", event.target.value)} required maxLength={200} /></label>
                      <label>Description<textarea rows={3} value={contentForm.description} onChange={(event) => updateContentForm("description", event.target.value)} required maxLength={1000} /></label>
                      <label>Price per guest (₹)<input type="number" min="0" step="1" value={contentForm.price} onChange={(event) => updateContentForm("price", event.target.value)} required /></label>
                      <label className="admin-checkbox-row"><span>Mark as a favourite</span><input type="checkbox" checked={contentForm.is_featured} onChange={(event) => updateContentForm("is_featured", event.target.checked)} /></label>
                    </>
                  )}
                  {contentTab === "experiences" && (
                    <>
                      <label>Description<textarea rows={3} value={contentForm.description} onChange={(event) => updateContentForm("description", event.target.value)} required maxLength={1000} /></label>
                      <label>Video link (optional)<input type="url" value={contentForm.media_url} onChange={(event) => updateContentForm("media_url", event.target.value)} placeholder="YouTube, Vimeo, or direct video URL" /></label>
                      <label>Video type
                        <select value={contentForm.media_type} onChange={(event) => updateContentForm("media_type", event.target.value as ContentFormState["media_type"])}>
                          <option value="">No video yet</option><option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="video">Uploaded video URL</option>
                        </select>
                      </label>
                    </>
                  )}
                  <label className="admin-checkbox-row"><span>Show this on the public website</span><input type="checkbox" checked={contentForm.is_published} onChange={(event) => updateContentForm("is_published", event.target.checked)} /></label>
                  <div className="admin-form-actions">
                    <button className="admin-small-button" type="button" onClick={() => setIsContentEditorOpen(false)}>Cancel</button>
                    <button className="button button-dark" type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save details"} <Check size={16} /></button>
                  </div>
                </form>
              )}
              {contentTab === "packages" && !packages.length && <p className="admin-empty">No packages yet. Add one to help visitors plan their stay.</p>}
              {contentTab === "experiences" && !experiences.length && <p className="admin-empty">No experiences yet. Add a village story for visitors.</p>}
            </section>
          )}

          {activeTab === "media" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div><span className="eyebrow">Your cooperative library</span><h1>Photos & video</h1><p>Upload an image or short video, or add a video link to an experience.</p></div>
              </div>
              <form className="admin-form-card" onSubmit={handleMediaUpload}>
                <label className="admin-upload-tile media-upload-tile">
                  <Upload size={23} />
                  <strong>Choose photo or video</strong>
                  <span>Images compress in your browser · videos up to 25 MB (MP4 / WebM)</span>
                  <input type="file" name="media_file" accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm" required />
                </label>
                <div className="admin-form-grid">
                  <label>Title<input value={mediaTitle} onChange={(event) => setMediaTitle(event.target.value)} maxLength={120} placeholder="A moment from the trail" /></label>
                  <label>Photo description<input value={mediaAlt} onChange={(event) => setMediaAlt(event.target.value)} maxLength={250} placeholder="Describe what’s in the photo" /></label>
                </div>
                <label className="admin-checkbox-row"><span>Show on the public website</span><input type="checkbox" checked={mediaPublished} onChange={(event) => setMediaPublished(event.target.checked)} /></label>
                {uploadMessage && <div className="upload-progress" role="status"><span />{uploadMessage}</div>}
                <button className="button button-dark admin-submit" type="submit" disabled={isSaving}>Upload media <Upload size={16} /></button>
              </form>
              <div className="admin-media-grid">
                {media.map((item) => (
                  <article className="admin-media-item" key={item.id}>
                    <div className="admin-media-preview">{item.media_type === "image" ? <Image src={item.url} alt={item.alt_text} fill sizes="96px" /> : <Video size={28} />}</div>
                    <div className="admin-media-copy"><strong>{item.title}</strong><span>{item.media_type} · {item.is_published ? "Visible" : "Hidden"}</span></div>
                    <button className="admin-small-button" type="button" onClick={async () => {
                      if (!client) return;
                      const { error: updateError } = await client.from("media").update({ is_published: !item.is_published }).eq("id", item.id);
                      if (updateError) { setError(updateError.message); return; }
                      await loadTab("media");
                      await notifyPublicSave(item.is_published ? "Media hidden" : "Media published");
                    }}>{item.is_published ? "Hide" : "Publish"}</button>
                    <button className="admin-icon-button danger" type="button" aria-label={`Delete ${item.title}`} onClick={() => void deleteItem("media", item.id, item.title)}><Trash2 size={16} /></button>
                  </article>
                ))}
              </div>
              {!media.length && <p className="admin-empty">Your uploaded photos and videos will appear here.</p>}
            </section>
          )}

          {activeTab === "enquiries" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div><span className="eyebrow">Guest messages</span><h1>Enquiries</h1><p>Keep track of new visit requests and follow up on WhatsApp.</p></div>
              </div>
              <div className="admin-enquiry-list">
                {enquiries.map((item) => (
                  <article className="admin-enquiry-card" key={item.id}>
                    <div className="admin-enquiry-top">
                      <div><h2>{item.name}</h2><span>{new Date(`${item.preferred_date}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {item.group_size} {item.group_size === 1 ? "guest" : "guests"}</span></div>
                      <span className={`enquiry-status status-${item.status}`}>{item.status}</span>
                    </div>
                    <p className="enquiry-package">{item.package_name}</p>
                    {item.message && <p className="enquiry-message">{item.message}</p>}
                    <div className="admin-enquiry-actions">
                      <a className="button button-dark" href={phoneUrl(item.phone, item.name)} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Reply on WhatsApp</a>
                      <label className="status-select">Status
                        <select value={item.status} onChange={(event) => void updateEnquiryStatus(item.id, event.target.value as EnquiryRow["status"])}>
                          <option value="new">New</option><option value="replied">Replied</option><option value="booked">Booked</option>
                        </select>
                      </label>
                    </div>
                  </article>
                ))}
                {!enquiries.length && <p className="admin-empty">New guest enquiries will appear here.</p>}
              </div>
            </section>
          )}

          {activeTab === "settings" && (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div><span className="eyebrow">A few useful details</span><h1>Site settings</h1><p>Set the public headline and the contact details visitors use.</p></div>
              </div>
              <form className="admin-form-card settings-form" onSubmit={saveSettings}>
                <label>Hero headline<input value={settings.hero_headline} onChange={(event) => setSettings({ ...settings, hero_headline: event.target.value })} required maxLength={120} /></label>
                <label>WhatsApp number <span className="admin-hint">Country code + number, digits only preferred. Leave blank until confirmed.</span><input type="tel" inputMode="tel" value={settings.whatsapp_number} onChange={(event) => setSettings({ ...settings, whatsapp_number: event.target.value })} maxLength={24} placeholder="Not set" /></label>
                <div className="admin-form-grid">
                  <label>Contact phone<input type="tel" value={settings.contact_phone} onChange={(event) => setSettings({ ...settings, contact_phone: event.target.value })} maxLength={24} /></label>
                  <label>Contact email<input type="email" value={settings.contact_email} onChange={(event) => setSettings({ ...settings, contact_email: event.target.value })} maxLength={254} /></label>
                </div>
                <label>Village / contact address<textarea rows={3} value={settings.contact_address} onChange={(event) => setSettings({ ...settings, contact_address: event.target.value })} maxLength={500} /></label>
                <div className="admin-info-note"><Sparkles size={17} /><span>Your phone number is used to create WhatsApp links for the website.</span></div>
                <button className="button button-dark admin-submit" type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save settings"} <Check size={16} /></button>
              </form>
            </section>
          )}
        </div>
      </div>

      <nav className="admin-bottom-nav" aria-label="Owner navigation">
        {mainTabs.map(({ id, label, hindi, icon: Icon }) => (
          <button className={activeTab === id ? "is-active" : ""} type="button" key={id} onClick={() => {
            setActiveTab(id);
            void loadTab(id);
          }}>
            <Icon size={18} /><span>{isHindi ? hindi : label}</span>
          </button>
        ))}
        <Link href="/admin/insights">
          <BarChart3 size={18} /><span>{isHindi ? "अंतर्दृष्टि" : "Insights"}</span>
        </Link>
      </nav>
      {toast && <div className="admin-toast" role="status"><Check size={17} />{toast}</div>}
    </main>
  );
}
