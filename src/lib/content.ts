import { createClient } from "@supabase/supabase-js";

export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  maker_story: string;
  price: number;
  image_url: string | null;
  in_stock: boolean;
  is_published: boolean;
  is_placeholder: boolean;
};

export type Package = {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  price: number;
  is_featured: boolean;
  is_published: boolean;
  is_placeholder: boolean;
};

export type Trek = {
  id: string;
  name: string;
  slug: string;
  distance: string;
  duration: string;
  description: string;
  difficulty: string;
  best_season: string;
  carry_list: string[];
  safety_notes: string;
  checkpoints: { name: string; detail: string }[];
  is_published: boolean;
  is_placeholder: boolean;
};

export type Experience = {
  id: string;
  name: string;
  slug: string;
  description: string;
  media_url: string | null;
  media_type: "image" | "video" | "youtube" | "vimeo" | null;
  is_published: boolean;
  is_placeholder: boolean;
};

export type MediaAsset = {
  id: string;
  title: string;
  alt_text: string;
  url: string;
  media_type: "image" | "video";
  is_published: boolean;
  sort_order: number;
};

export type SiteSettings = {
  id: number;
  hero_headline: string;
  whatsapp_number: string;
  contact_phone: string;
  contact_email: string;
  contact_address: string;
};

const sampleSettings: SiteSettings = {
  id: 1,
  hero_headline: "Wei Kyllang by day. Stars by night.",
  whatsapp_number: "",
  contact_phone: "",
  contact_email: "",
  contact_address: "Khasi Hills, Meghalaya · Near Shillong, India",
};

const sampleProducts: Product[] = [
  {
    id: "sample-classic-chips",
    name: "Potato Chips — Classic Salted",
    slug: "classic-salted-chips",
    category: "Classic Salted",
    description: "Crisp hill potatoes with rock salt.",
    maker_story:
      "Grown on hillside plots, sliced by hand, and prepared in small batches by our village cooperative.",
    price: 60,
    image_url: null,
    in_stock: true,
    is_published: true,
    is_placeholder: true,
  },
  {
    id: "sample-masala-chips",
    name: "Potato Chips — Chat Masala",
    slug: "chat-masala-chips",
    category: "Chat Masala",
    description: "A tangy, gently spiced take on our crisp hill potatoes.",
    maker_story:
      "Our village kitchen tosses each small batch with a bright blend inspired by local pantry spices.",
    price: 65,
    image_url: null,
    in_stock: true,
    is_published: true,
    is_placeholder: true,
  },
  {
    id: "sample-orange-squash",
    name: "Khasi Orange Squash",
    slug: "khasi-orange-squash",
    category: "Seasonal harvest",
    description: "A bright seasonal cordial made with hill-grown oranges.",
    maker_story:
      "Made by cooperative families when the winter citrus harvest arrives in the surrounding hills.",
    price: 220,
    image_url: null,
    in_stock: true,
    is_published: true,
    is_placeholder: true,
  },
];

const productImageBySlug: Record<string, string> = {
  "classic-salted-chips": "/images/potato-chips-classic-salted.png",
  "chat-masala-chips": "/images/potato-chips-chat-masala.png",
  "khasi-orange-squash": "/images/orange-squash.png",
};

const samplePackages: Package[] = [
  {
    id: "sample-day-trek",
    name: "Day Trek",
    slug: "day-trek",
    summary: "Guided Trail and Snacks",
    description: "",
    price: 1200,
    is_featured: false,
    is_published: true,
    is_placeholder: false,
  },
  {
    id: "sample-stargazing",
    name: "Guided Trek + overnight stay + night sky",
    slug: "trek-homestay-stargazing",
    summary: "Overnight stay and night sky",
    description: "",
    price: 2000,
    is_featured: false,
    is_published: true,
    is_placeholder: false,
  },
  {
    id: "sample-village-meal",
    name: "Trek + village meal",
    slug: "trek-village-meal",
    summary: "Trail & home-cooked lunch",
    description: "",
    price: 850,
    is_featured: false,
    is_published: true,
    is_placeholder: false,
  },
];

const sampleTrek: Trek = {
  id: "sample-wei-kyllang",
  name: "Wei Kyllang waterfall trail",
  slug: "wei-kyllang",
  distance: "4.2 km",
  duration: "4 hours",
  description:
    "Follow a village forest trail to Wei Kyllang waterfall and pool.",
  difficulty: "Moderate to difficult",
  best_season: "October – April",
  carry_list: [
    "Grippy walking shoes",
    "Refillable water bottle",
    "Light rain jacket and quick-dry towel",
  ],
  safety_notes:
    "Check current trail conditions and swimming safety with your guide before setting out.",
  checkpoints: [],
  is_published: true,
  is_placeholder: false,
};

export function getPackagePriceUnit(item: Pick<Package, "slug">) {
  return item.slug === "day-trek" || item.slug === "trek-homestay-stargazing"
    ? "group"
    : "guest";
}

const sampleExperiences: Experience[] = [
  {
    id: "sample-stargazing",
    name: "Stargazing",
    slug: "stargazing",
    description: "Clear hill skies, quiet company, and a warm cup of tea.",
    media_url: null,
    media_type: null,
    is_published: true,
    is_placeholder: true,
  },
  {
    id: "sample-village-life",
    name: "Village life",
    slug: "village-life",
    description: "Harvest walks, home kitchens, and the rhythm of a Khasi village.",
    media_url: null,
    media_type: null,
    is_published: true,
    is_placeholder: true,
  },
  {
    id: "sample-village-homestays",
    name: "Village homestays",
    slug: "village-homestays",
    description: "Stay with local hosts and experience the warmth of village life.",
    media_url: null,
    media_type: null,
    is_published: true,
    is_placeholder: true,
  },
];

const experiencePhotos: Record<string, { src: string; alt: string }> = {
  stargazing: {
    src: "/images/stargazing-under-the-stars.jpg",
    alt: "A visitor looking up at the stars on a hillside at night.",
  },
  "village-life": {
    src: "/images/village-life-hillside.jpg",
    alt: "An open grassy hillside with a small shelter in the village.",
  },
  "village-homestays": {
    src: "/images/village-homestay-moonlit-road.jpeg",
    alt: "A misty night road leading to a warmly lit village homestay.",
  },
};

export const getExperiencePhoto = (slug: string) => experiencePhotos[slug] ?? null;

function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key
    ? createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;
}

async function getPublishedRows<T>(
  table: string,
  fallback: T[],
  orderColumn = "created_at",
): Promise<T[]> {
  const supabase = getPublicClient();
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("is_published", true)
    .order(orderColumn, { ascending: true });

  if (error) {
    console.error(`Unable to load published ${table}:`, error.message);
    return fallback;
  }
  return (data as T[]) ?? fallback;
}

export const getProducts = async () => {
  const products = await getPublishedRows<Product>("products", sampleProducts, "sort_order");
  return products.map((product) => ({
    ...product,
    image_url: product.image_url || productImageBySlug[product.slug] || null,
  }));
};

export const getPackages = () =>
  getPublishedRows<Package>("packages", samplePackages, "sort_order");

export const getExperiences = () =>
  getPublishedRows<Experience>("experiences", sampleExperiences, "sort_order");

export const getGalleryMedia = () =>
  getPublishedRows<MediaAsset>("media", [], "sort_order");

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = getPublicClient();
  if (!supabase) return sampleSettings;

  const { data, error } = await supabase
    .from("site_settings")
    .select("id,hero_headline,whatsapp_number,contact_phone,contact_email,contact_address")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("Unable to load public site settings:", error.message);
    return sampleSettings;
  }
  return (data as SiteSettings | null) ?? sampleSettings;
}

export async function getTrek(): Promise<Trek> {
  const supabase = getPublicClient();
  if (!supabase) return sampleTrek;

  const { data, error } = await supabase
    .from("treks")
    .select("*")
    .eq("slug", "wei-kyllang")
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("Unable to load the published trek:", error.message);
    return sampleTrek;
  }
  return (data as Trek | null) ?? sampleTrek;
}
