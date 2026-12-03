export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category:
    | "Mufflers"
    | "Beanies"
    | "Sweaters"
    | "Cardigans"
    | "Shawls"
    | "Bags"
    | "Accessories"
    | "Home Decor"
    | "Yarn & Supplies";
  collectionGroup: "Crochet Wear" | "Yarn & Supplies" | "Home Decor" | "Accessories";
  priceBDT: number;
  priceUSD: number;
  badge?: "New" | "Best Seller";
  rating: number;
  reviewsCount: number;
  image: string;
  gallery?: string[];
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  featured?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: "autumn-harvest-sweater",
    slug: "autumn-harvest-crochet-sweater",
    name: "Autumn Harvest Crochet Sweater",
    subtitle: "100% Organic Yarn, Crafted with Care",
    category: "Sweaters",
    collectionGroup: "Crochet Wear",
    priceBDT: 2450,
    priceUSD: 145,
    badge: "Best Seller",
    rating: 5,
    reviewsCount: 58,
    image: "/images/products/autumn-sweater.jpg",
    gallery: [
      "/images/products/autumn-sweater-1.jpg",
      "/images/products/autumn-sweater-2.jpg",
      "/images/products/autumn-sweater-3.jpg",
      "/images/products/autumn-sweater-4.jpg",
      "/images/products/autumn-sweater-5.jpg",
    ],
    colors: [
      { name: "Sand", hex: "#DDD3C2" },
      { name: "Cinnamon", hex: "#9B6448" },
      { name: "Olive", hex: "#9BA173" },
      { name: "Oatmeal", hex: "#C8BEAA" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    description:
      "Hand-crocheted from 100% breathable organic cotton-blend yarn. Designed for cozy layering through crisp mornings and golden autumn evenings.",
    featured: true,
  },
  {
    id: "midnight-crochet-muffler",
    slug: "midnight-crochet-muffler",
    name: "Midnight Crochet Muffler",
    subtitle: "Soft gradient stripes with hand-tied fringe",
    category: "Mufflers",
    collectionGroup: "Accessories",
    priceBDT: 1250,
    priceUSD: 38,
    rating: 5,
    reviewsCount: 34,
    image: "/images/products/midnight-muffler.jpg",
    colors: [
      { name: "Charcoal", hex: "#2A2A2A" },
      { name: "Slate", hex: "#6B7280" },
    ],
    sizes: ["One Size"],
    description:
      "A timeless monochrome ribbed crochet muffler featuring soft charcoal, slate, and mist stripes finished with artisanal fringe.",
    featured: true,
  },
  {
    id: "bunny-crochet-beanie",
    slug: "bunny-crochet-beanie",
    name: "Bunny Crochet Beanie",
    subtitle: "Playful hand-stitched ear beanie",
    category: "Beanies",
    collectionGroup: "Accessories",
    priceBDT: 850,
    priceUSD: 28,
    badge: "New",
    rating: 5,
    reviewsCount: 41,
    image: "/images/products/bunny-beanie.jpg",
    colors: [
      { name: "Blush Rose", hex: "#C69395" },
      { name: "Dusty Blue", hex: "#71808E" },
    ],
    sizes: ["S", "M", "L"],
    description:
      "Cozy ribbed crochet beanie with adorable bunny ears and hand-embroidered details. Warm, gentle on skin, and gift-ready.",
    featured: true,
  },
  {
    id: "floral-sleeve-sweater",
    slug: "floral-sleeve-sweater",
    name: "Floral Sleeve Sweater",
    subtitle: "Cream knit with hand-embroidered wildflowers",
    category: "Sweaters",
    collectionGroup: "Crochet Wear",
    priceBDT: 2250,
    priceUSD: 72,
    rating: 5,
    reviewsCount: 29,
    image: "/images/products/floral-sweater.jpg",
    colors: [
      { name: "Ivory", hex: "#EFE8DC" },
      { name: "Oatmeal", hex: "#D6C9B8" },
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Relaxed-fit cream crochet sweater adorned with delicate hand-embroidered terracotta and sage botanical stems along the sleeves.",
    featured: true,
  },
  {
    id: "classic-granny-shawl",
    slug: "classic-granny-shawl",
    name: "Classic Granny Shawl",
    subtitle: "Heirloom sunflower granny square wrap",
    category: "Shawls",
    collectionGroup: "Crochet Wear",
    priceBDT: 1850,
    priceUSD: 58,
    rating: 5,
    reviewsCount: 47,
    image: "/images/products/granny-shawl.jpg",
    colors: [
      { name: "Rust & Cream", hex: "#8B4E2D" },
      { name: "Forest", hex: "#4D5E43" },
    ],
    sizes: ["One Size"],
    description:
      "Each floral square is individually crocheted and joined by hand to create a warm heirloom shawl perfect for chilly evenings.",
    featured: true,
  },
  {
    id: "everyday-crochet-cardigan",
    slug: "everyday-crochet-cardigan",
    name: "Everyday Crochet Cardigan",
    subtitle: "Chunky moss-olive button cardigan",
    category: "Cardigans",
    collectionGroup: "Crochet Wear",
    priceBDT: 2450,
    priceUSD: 78,
    badge: "Best Seller",
    rating: 5,
    reviewsCount: 63,
    image: "/images/products/everyday-cardigan.jpg",
    colors: [
      { name: "Moss Olive", hex: "#5A6439" },
      { name: "Espresso", hex: "#4E3A2B" },
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Deep olive textured crochet cardigan with wooden buttons and roomy front pockets for effortless everyday warmth.",
  },
  {
    id: "daisy-crochet-bag",
    slug: "daisy-crochet-bag",
    name: "Daisy Crochet Bag",
    subtitle: "Handcrafted floral tote with sturdy straps",
    category: "Bags",
    collectionGroup: "Accessories",
    priceBDT: 1550,
    priceUSD: 48,
    rating: 5,
    reviewsCount: 38,
    image: "/images/products/daisy-bag.jpg",
    colors: [{ name: "Chestnut", hex: "#6F3E21" }],
    sizes: ["One Size"],
    description:
      "A charming everyday tote composed of 3D daisy granny squares in warm chestnut brown, lined inside for daily essentials.",
  },
  {
    id: "everyday-bucket-hat",
    slug: "everyday-bucket-hat",
    name: "Everyday Bucket Hat",
    subtitle: "Breathable natural cotton sun hat",
    category: "Accessories",
    collectionGroup: "Accessories",
    priceBDT: 950,
    priceUSD: 32,
    rating: 4.9,
    reviewsCount: 27,
    image: "/images/products/bucket-hat.jpg",
    colors: [
      { name: "Natural Sand", hex: "#D4C2AA" },
      { name: "Warm Clay", hex: "#B08266" },
    ],
    sizes: ["S/M", "L/XL"],
    description:
      "Structured yet soft hand-crocheted bucket hat featuring our signature woven H&N cotton patch.",
  },
  {
    id: "earthy-tones-muffler",
    slug: "earthy-tones-muffler",
    name: "Earthy Tones Muffler",
    subtitle: "Forest, rust & cream striped winter scarf",
    category: "Mufflers",
    collectionGroup: "Accessories",
    priceBDT: 1350,
    priceUSD: 42,
    rating: 5,
    reviewsCount: 22,
    image: "/images/products/earthy-muffler.jpg",
    colors: [{ name: "Woodland Mix", hex: "#545B3B" }],
    sizes: ["One Size"],
    description:
      "Inspired by woodland trails, this striped muffler blends forest green, burnt sienna, and natural cream yarn.",
  },
  {
    id: "bow-detail-sweater",
    slug: "bow-detail-sweater",
    name: "Bow Detail Sweater",
    subtitle: "Ivory knit with velvet-black crochet bows",
    category: "Sweaters",
    collectionGroup: "Crochet Wear",
    priceBDT: 2350,
    priceUSD: 75,
    badge: "New",
    rating: 5,
    reviewsCount: 19,
    image: "/images/products/bow-sweater.jpg",
    colors: [{ name: "Ivory & Noir", hex: "#ECE3D3" }],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Soft cream knit sweater accented with hand-tied black crochet bows for a playful, romantic silhouette.",
  },
  {
    id: "warm-knit-cardigan",
    slug: "warm-knit-cardigan",
    name: "Warm Knit Cardigan",
    subtitle: "Cinnamon ribbed cozy cardigan",
    category: "Cardigans",
    collectionGroup: "Crochet Wear",
    priceBDT: 2450,
    priceUSD: 78,
    rating: 4.9,
    reviewsCount: 31,
    image: "/images/products/warm-cardigan.jpg",
    colors: [{ name: "Cinnamon", hex: "#8B4A24" }],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Rich cinnamon-brown ribbed cardigan crafted for warmth, softness, and timeless autumn layering.",
  },
  {
    id: "classic-crochet-beanie",
    slug: "classic-crochet-beanie",
    name: "Classic Crochet Beanie",
    subtitle: "Cuffed moss green ribbed beanie",
    category: "Beanies",
    collectionGroup: "Accessories",
    priceBDT: 800,
    priceUSD: 26,
    rating: 4.8,
    reviewsCount: 44,
    image: "/images/products/classic-beanie.jpg",
    colors: [
      { name: "Forest Olive", hex: "#3D4729" },
      { name: "Oatmeal", hex: "#D6C9B8" },
    ],
    sizes: ["One Size"],
    description:
      "Snug ribbed cuff beanie finished with an H&N stitched label. Soft, stretchy, and made for everyday wear.",
  },
  {
    id: "minimal-shawl",
    slug: "minimal-shawl",
    name: "Minimal Shawl",
    subtitle: "Textured oatmeal wrap with long tassels",
    category: "Shawls",
    collectionGroup: "Crochet Wear",
    priceBDT: 1650,
    priceUSD: 52,
    rating: 5,
    reviewsCount: 25,
    image: "/images/products/minimal-shawl.jpg",
    colors: [{ name: "Oatmeal", hex: "#E0D3C0" }],
    sizes: ["One Size"],
    description:
      "Minimalist oatmeal-toned crochet shawl with delicate open-weave texture and hand-knotted tassels.",
  },
  {
    id: "handmade-yarn-set",
    slug: "handmade-yarn-set",
    name: "Handmade Yarn Set",
    subtitle: "Curated bundle of 5 organic cotton skeins",
    category: "Yarn & Supplies",
    collectionGroup: "Yarn & Supplies",
    priceBDT: 1450,
    priceUSD: 45,
    rating: 5,
    reviewsCount: 52,
    image: "/images/products/yarn-set.jpg",
    colors: [{ name: "Earth Palette", hex: "#B99A7B" }],
    sizes: ["5-Skein Pack"],
    description:
      "Everything you need to start your next crochet project: five ultra-soft organic yarn skeins in earthy neutral tones.",
  },
  {
    id: "woven-coasters",
    slug: "woven-coasters",
    name: "Handwoven Cushion & Mat Set",
    subtitle: "Natural jute & cotton table decor set",
    category: "Home Decor",
    collectionGroup: "Home Decor",
    priceBDT: 950,
    priceUSD: 32,
    rating: 4.9,
    reviewsCount: 18,
    image: "/images/products/woven-coasters.jpg",
    colors: [{ name: "Natural Jute", hex: "#C7A680" }],
    sizes: ["Set of 3"],
    description:
      "Hand-woven textured cushion covers and table runner crafted from organic cotton & jute to bring warm artisanal charm to your living space.",
  },
  {
    id: "seagrass-storage-basket",
    slug: "seagrass-storage-basket",
    name: "Handwoven Seagrass Basket",
    subtitle: "Artisanal yarn & home storage basket",
    category: "Home Decor",
    collectionGroup: "Home Decor",
    priceBDT: 1950,
    priceUSD: 62,
    rating: 5,
    reviewsCount: 21,
    image: "/images/products/seagrass-basket.jpg",
    colors: [{ name: "Natural Straw", hex: "#B8956A" }],
    sizes: ["Medium", "Large"],
    description:
      "Sturdy, hand-braided seagrass basket with handles — ideal for storing yarn skeins, throws, or indoor plants.",
  },
  {
    id: "macrame-plant-hanger",
    slug: "macrame-plant-hanger",
    name: "Artisan Yarn & Ceramic Mug Set",
    subtitle: "Cozy studio gift box with organic skeins",
    category: "Yarn & Supplies",
    collectionGroup: "Yarn & Supplies",
    priceBDT: 1150,
    priceUSD: 36,
    rating: 4.8,
    reviewsCount: 15,
    image: "/images/products/macrame-hanger.jpg",
    colors: [{ name: "Natural Ecru", hex: "#EAE0D2" }],
    sizes: ["Gift Set"],
    description:
      "A thoughtful studio bundle pairing speckled ceramic mug with warm earthy organic yarn balls for slow, happy crafting mornings.",
  },
];

export const HOME_COLLECTIONS = [
  {
    title: "Mufflers",
    count: "12 Products",
    image: "/images/products/midnight-muffler.jpg",
    href: "/shop?category=Mufflers",
  },
  {
    title: "Beanies",
    count: "8 Products",
    image: "/images/products/bunny-beanie.jpg",
    href: "/shop?category=Beanies",
  },
  {
    title: "Sweaters",
    count: "10 Products",
    image: "/images/products/floral-sweater.jpg",
    href: "/shop?category=Sweaters",
  },
  {
    title: "Shawls",
    count: "6 Products",
    image: "/images/products/granny-shawl.jpg",
    href: "/shop?category=Shawls",
  },
];

export const CATEGORY_GROUPS = [
  {
    title: "CROCHET WEAR",
    cta: "EXPLORE NOW",
    image: "/images/categories/crochet-wear.jpg",
    href: "/shop?group=Crochet+Wear",
  },
  {
    title: "YARN & SUPPLIES",
    cta: "EXPLORE NOW",
    image: "/images/categories/yarn-supplies.jpg",
    href: "/shop?group=Yarn+%26+Supplies",
  },
  {
    title: "HOME DECOR",
    cta: "EXPLORE NOW",
    image: "/images/categories/home-decor.jpg",
    href: "/shop?group=Home+Decor",
    topLabel: "HOME DECOR",
  },
  {
    title: "ACCESSORIES",
    cta: "VIEW ALL",
    image: "/images/categories/accessories.jpg",
    href: "/shop?group=Accessories",
  },
];

export const GALLERY_IMAGES = [
  "/images/gallery/gallery-1.jpg",
  "/images/gallery/gallery-2.jpg",
  "/images/gallery/gallery-3.jpg",
  "/images/gallery/gallery-4.jpg",
  "/images/gallery/gallery-5.jpg",
  "/images/gallery/gallery-6.jpg",
];
