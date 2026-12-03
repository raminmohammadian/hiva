import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import sharp from "sharp";
import path from "path";
import { readdir } from "fs/promises";
import { defaultTheme } from "../src/lib/theme";

const db = new PrismaClient();
const MEDIA_DIR = path.join(process.cwd(), "public", "media");

type SeededAsset = { id: string; url: string };

async function seedAssets(): Promise<Record<string, SeededAsset>> {
  const files = (await readdir(MEDIA_DIR)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  const map: Record<string, SeededAsset> = {};
  for (const file of files) {
    const filePath = path.join(MEDIA_DIR, file);
    const meta = await sharp(filePath).metadata();
    const url = `/media/${file}`;
    const asset = await db.asset.create({
      data: {
        filename: file,
        originalName: file,
        url,
        mimeType: file.endsWith(".png") ? "image/png" : "image/jpeg",
        size: meta.size ?? 0,
        width: meta.width ?? null,
        height: meta.height ?? null,
        alt: file.replace(/[-_]/g, " ").replace(/\.\w+$/, ""),
        folder: "brand",
      },
    });
    map[file] = { id: asset.id, url };
  }
  return map;
}

async function main() {
  console.log("→ Clearing existing data");
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.inquiry.deleteMany();
  await db.productVariant.deleteMany();
  await db.productImage.deleteMany();
  await db.product.deleteMany();
  await db.collection.deleteMany();
  await db.category.deleteMany();
  await db.banner.deleteMany();
  await db.homeSection.deleteMany();
  await db.cmsPage.deleteMany();
  await db.siteTheme.deleteMany();
  await db.asset.deleteMany();
  await db.user.deleteMany();

  console.log("→ Media library");
  const media = await seedAssets();
  const img = (name: string) => media[name]?.url ?? "/media/hero-desktop.jpg";

  console.log("→ Users");
  const adminPassword = process.env.ADMIN_PASSWORD ?? "hiva-admin-2026";
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@hiva.studio";
  await db.user.create({
    data: {
      name: process.env.ADMIN_NAME ?? "HIVA Studio",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: "ADMIN",
      company: "HIVA",
    },
  });
  await db.user.create({
    data: {
      name: "آرش کاویانی",
      email: "arash@example.com",
      passwordHash: await bcrypt.hash("customer-demo-2026", 12),
      role: "CUSTOMER",
      company: "کاویانی و شرکا",
      phone: "۰۹۱۲ ۴۴۵ ۱۱۹۰",
    },
  });
  await db.user.create({
    data: {
      name: "مهسا نوروزی",
      email: "mahsa@example.com",
      passwordHash: await bcrypt.hash("customer-demo-2026", 12),
      role: "CUSTOMER",
      phone: "۰۹۳۵ ۸۸۲ ۴۴۱۰",
    },
  });

  console.log("→ Categories & collections");
  const shirts = await db.category.create({
    data: {
      name: "پیراهن",
      slug: "shirts",
      description: "دستهٔ بنیان‌گذار؛ برش، دوخت و پرداخت در آتلیهٔ هیوا.",
      imageUrl: img("product-oxford.jpg"),
      sortOrder: 1,
    },
  });
  const overshirts = await db.category.create({
    data: {
      name: "اورشرت",
      slug: "overshirts",
      description: "لایه‌های سنجیده در پشم، توییل و پنبهٔ شسته.",
      imageUrl: img("product-overshirt-taupe.jpg"),
      sortOrder: 2,
    },
  });
  await db.category.create({
    data: {
      name: "شلوار",
      slug: "trousers",
      description: "در حال توسعه — شلوارهای دوخته‌شده برای فصل آینده.",
      imageUrl: img("editorial-duo.jpg"),
      sortOrder: 3,
      isActive: false,
    },
  });

  const atelier = await db.collection.create({
    data: {
      name: "مجموعهٔ آتلیه",
      slug: "atelier-series",
      description: "مجموعهٔ بنیان‌گذار: شش پیراهن در پارچه‌های آرام‌ساخته، هر یک با پرداخت دستی در آتلیه.",
      imageUrl: img("editorial-duo.jpg"),
      isFeatured: true,
      sortOrder: 1,
    },
  });
  const fundamentals = await db.collection.create({
    data: {
      name: "پایه‌های هر روز",
      slug: "everyday-fundamentals",
      description: "پیراهن‌هایی که هفته را می‌برند — آکسفورد، پوپلین، لینن.",
      imageUrl: img("collection-stack.jpg"),
      isFeatured: true,
      sortOrder: 2,
    },
  });
  const summer = await db.collection.create({
    data: {
      name: "ویرایش لینن تابستان",
      slug: "summer-linen-edit",
      description: "لینن شسته به رنگ مریم‌گلی، برای هوای گرم و عصرهای بلند.",
      imageUrl: img("editorial-still.jpg"),
      sortOrder: 3,
    },
  });

  console.log("→ Products");
  const productSeeds = [
    {
      name: "پیراهن آکسفورد میراث",
      slug: "heritage-oxford-shirt",
      subtitle: "آکسفورد فشردهٔ شیری",
      description:
        "پیراهنی ساخته‌شده برای اینکه تا وقتی مالِ خودتان شود پوشیده شود. از آکسفورد فشردهٔ پنبهٔ الیاف‌بلند بافته و با بدنی گشاد اما دقیق برش خورده؛ با هر شست‌وشو نرم‌تر می‌شود و فرم یقه‌اش را نگه می‌دارد.",
      story:
        "آکسفورد میراث از یک نمونهٔ کارگاهی در سال ۱۴۰۲ آغاز شد؛ راهی برای اینکه برشکاران ما پارچهٔ سنگین‌تر آکسفورد را بیازمایند. تبدیل شد به قطعه‌ای که خودمان بیشتر از همه می‌پوشیم.",
      categoryId: shirts.id,
      collectionId: fundamentals.id,
      price: 185000000,
      wholesalePrice: 111000000,
      moq: 24,
      material: "۱۰۰٪ پنبهٔ الیاف‌بلند آکسفورد، ۱۴۰ گرم",
      care: "شست‌وشوی سرد، خشک کردن آویزان، اتوی گرم",
      origin: "ساخته‌شده در آتلیهٔ هیوا",
      isFeatured: true,
      image: "product-oxford.jpg",
      secondary: "craft-collar.jpg",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [{ name: "شیری", hex: "#EDE7DB" }],
      stock: [8, 14, 12, 6, 2],
    },
    {
      name: "پیراهن پوپلین نوآر",
      slug: "noir-poplin-shirt",
      subtitle: "پوپلین پنبهٔ مشکی",
      description:
        "پوپلین پنبهٔ متراکم و مات با پلاکت پوشیده و یقه‌ای که زیر کت خط خود را نگه می‌دارد. مشکی عمیق و ثابت رنگ شده، نه تخت.",
      story: "پس از تاریکی در آتلیه برش خورد: پاسخ ما به پیراهن شب، بدون لباسِ نقش.",
      categoryId: shirts.id,
      collectionId: atelier.id,
      price: 195000000,
      wholesalePrice: 117000000,
      moq: 24,
      material: "۱۰۰٪ پنبهٔ پوپلین، ۱۲۰ گرم",
      care: "شست‌وشوی سرد، خشک کردن آویزان، اتوی گرم",
      origin: "ساخته‌شده در آتلیهٔ هیوا",
      isFeatured: true,
      image: "product-noir.jpg",
      secondary: "craft-stitch.jpg",
      sizes: ["S", "M", "L", "XL"],
      colors: [{ name: "مشکی", hex: "#202321" }],
      stock: [4, 9, 0, 5],
    },
    {
      name: "پیراهن لینن شسته",
      slug: "sage-washed-linen-shirt",
      subtitle: "لینن مریم‌گلی",
      description:
        "کتان اروپایی، دو بار شسته تا از همان روز اول نرم باشد. بدنی راحت با یقهٔ نرم و غلتان، ساخته‌شده برای اینکه باز و بیرون از شلوار پوشیده شود.",
      story: "لینن مثل حافظه رفتار می‌کند. هر پیراهن را دو بار می‌شوییم تا اولین پوشیدن آشنا باشد.",
      categoryId: shirts.id,
      collectionId: summer.id,
      price: 175000000,
      wholesalePrice: 105000000,
      moq: 24,
      material: "۱۰۰٪ کتان اروپایی، ۱۶۰ گرم",
      care: "شست‌وشوی سرد، خشک کردن روی بند، پوشیدن با چین طبیعی",
      origin: "ساخته‌شده در آتلیهٔ هیوا",
      isFeatured: true,
      image: "product-linen-sage.jpg",
      secondary: "craft-fabric.jpg",
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: [{ name: "مریم‌گلی", hex: "#788073" }],
      stock: [6, 11, 7, 3, 1],
    },
    {
      name: "اورشرت هریکبون خاکی",
      slug: "taupe-herringbone-overshirt",
      subtitle: "مخلوط پشم خاکی",
      description:
        "پیراهن‌کت در مخلوط پشم هریکبون نرم، با دو جیب وصله‌ای و دکمه‌های شاخ. برش خورده تا روی پوپلین یا بافتنی بنشیند بی‌آنکه حجم اضافه کند.",
      story: "برای مسیر میان آتلیه و آخرین قطار شب طراحی شد.",
      categoryId: overshirts.id,
      collectionId: atelier.id,
      price: 245000000,
      wholesalePrice: 147000000,
      moq: 18,
      material: "۶۲٪ پشم، ۳۴٪ پنبه، ۴٪ کشمیر",
      care: "فقط خشک‌شویی",
      origin: "ساخته‌شده در آتلیهٔ هیوا",
      isFeatured: true,
      image: "product-overshirt-taupe.jpg",
      secondary: "editorial-still.jpg",
      sizes: ["S", "M", "L", "XL"],
      colors: [{ name: "خاکی", hex: "#B6AA98" }],
      stock: [3, 6, 4, 2],
    },
    {
      name: "پیراهن ابریشم‌پنبهٔ شب",
      slug: "silk-cotton-evening-shirt",
      subtitle: "سینه‌چین شیری",
      description:
        "پیراهن شبی آرام در مخلوط ابریشم و پنبه، با سینه‌چین دست‌دوز و پلاکت پوشیده. درخشش بدون برق؛ رسمی‌بودن بدون خشکی.",
      story: "تنها پیراهن مجموعه که هیچ درز پیدا ندارد — همه‌چیز برگردانده و از داخل پرداخت شده است.",
      categoryId: shirts.id,
      collectionId: atelier.id,
      price: 290000000,
      wholesalePrice: 174000000,
      moq: 12,
      material: "۵۸٪ ابریشم، ۴۲٪ پنبه",
      care: "فقط خشک‌شویی",
      origin: "ساخته‌شده در آتلیهٔ هیوا",
      isFeatured: false,
      image: "product-evening-ivory.jpg",
      secondary: "craft-collar.jpg",
      sizes: ["S", "M", "L", "XL"],
      colors: [{ name: "شیری", hex: "#F0EBE0" }],
      stock: [2, 4, 2, 1],
    },
    {
      name: "پیراهن راه‌راه گچی",
      slug: "slate-chalk-stripe-shirt",
      subtitle: "راه‌راه ناوی اسلیت",
      description:
        "راه‌راه نازک روی زمینهٔ ناوی اسلیت، بافته‌شده روی دستگاه باریک. با یقهٔ نوک‌بلندتر و جلوی فرانسوی تمیز برش خورده.",
      story: "راه‌راه با دست در استودیو کشیده شد، سپس در هر درز توسط خیاطان ما منطبق شد.",
      categoryId: shirts.id,
      collectionId: atelier.id,
      price: 215000000,
      wholesalePrice: 129000000,
      moq: 24,
      material: "۱۰۰٪ پنبه، ۱۳۰ گرم",
      care: "شست‌وشوی سرد، خشک کردن آویزان، اتوی گرم",
      origin: "ساخته‌شده در آتلیهٔ هیوا",
      isFeatured: false,
      image: "product-chalk-stripe.jpg",
      secondary: "craft-fabric.jpg",
      sizes: ["M", "L", "XL"],
      colors: [{ name: "اسلیت", hex: "#39434B" }],
      stock: [0, 7, 5],
    },
  ];

  const createdProducts = [];
  for (const seed of productSeeds) {
    const product = await db.product.create({
      data: {
        name: seed.name,
        slug: seed.slug,
        subtitle: seed.subtitle,
        description: seed.description,
        story: seed.story,
        categoryId: seed.categoryId,
        collectionId: seed.collectionId,
        price: seed.price,
        compareAtPrice: null,
        wholesalePrice: seed.wholesalePrice,
        moq: seed.moq,
        currency: "IRT",
        material: seed.material,
        care: seed.care,
        origin: seed.origin,
        status: "ACTIVE",
        isFeatured: seed.isFeatured,
        attributes: JSON.stringify({ یقه: "پوینت", "تن‌خور": "معمولی" }),
        seoTitle: `${seed.name} — هیوا`,
        seoDescription: seed.description.slice(0, 155),
        images: {
          create: [
            { url: img(seed.image), alt: `تصویر ${seed.name}`, sortOrder: 0 },
            { url: img(seed.secondary), alt: `جزئیات ${seed.name}`, sortOrder: 1 },
          ],
        },
        variants: {
          create: seed.sizes.flatMap((size, index) =>
            seed.colors.map((color) => ({
              size,
              color: color.name,
              colorHex: color.hex,
              sku: `HV-${seed.slug.slice(0, 6).toUpperCase()}-${size}`,
              stock: seed.stock[index] ?? 0,
              priceDelta: 0,
            })),
          ),
        },
      },
      include: { variants: true },
    });
    createdProducts.push(product);
  }

  console.log("→ Homepage sections");
  const sections = [
    {
      type: "hero",
      eyebrow: "آتلیه شماره ۰۱",
      title: "آرام دوخته می‌شوند.",
      subtitle: "سال‌ها پوشیده می‌شوند.",
      body: "پیراهن‌هایی که در آتلیهٔ خودمان برش می‌خورند، دوخته و پرداخت می‌شوند — برای مردانی که کمتر و بهتر می‌پسندند.",
      sortOrder: 1,
    },
    {
      type: "brand-story",
      eyebrow: "۰۱ — خانه",
      title: "خانهٔ پوشاک،\nبا کارگاهی در قلبش.",
      body:
        "هیوا با یک میز برش و این باور آغاز شد که پیراهن، هم مسئله‌ای مهندسی است و هم مسئله‌ای زیبایی‌شناختی. طراحی، برش، دوخت، پرداخت و اتو همه زیر یک سقف انجام می‌شود؛ یعنی پاسخ هر درز با ماست.\n\nبه دنبال فصل‌ها نمی‌دویم. تعداد محدودی قطعه را آنقدر اصلاح می‌کنیم تا درست شوند، و بعد دوباره و بهتر می‌سازیمشان.",
      imageUrl: img("atelier.jpg"),
      ctaLabel: "روایت ما",
      ctaHref: "/about",
      sortOrder: 2,
      settings: { layout: "image-left" },
    },
    {
      type: "signature",
      eyebrow: "۰۲ — مجموعه",
      title: "مجموعهٔ آتلیه",
      body: "شش پیراهن، شش پارچه، یک استاندارد. هر قطعه در شمارگان محدود تولید می‌شود و تنها وقتی پارچه درست باشد دوباره عرضه می‌شود.",
      ctaLabel: "دیدن فروشگاه",
      ctaHref: "/shop",
      sortOrder: 3,
      settings: { productLimit: 4 },
    },
    {
      type: "craftsmanship",
      eyebrow: "۰۳ — ساخت",
      title: "جزئیاتی که پیش از دیدن،\nلمس می‌کنید.",
      body:
        "یقه | دست‌دوز است، بخیه‌به‌بخیه، تا بچرخد نه بایستد.\nدکمه‌ها | از جنس کوروزو و صدف مروارید، با پایهٔ پنهان و دوخت ضربدری.\nدرزها | فرانسوی و تاشو، بسته می‌شوند تا هیچ لبهٔ خامی به بدن نرسد.\nپرداخت | هر پیراهن دو بار اتو و زیر نور روز بازرسی می‌شود.",
      imageUrl: img("craft-collar.jpg"),
      ctaLabel: "داخل آتلیه",
      ctaHref: "/manufacturing",
      sortOrder: 4,
      settings: { layout: "image-right" },
    },
    {
      type: "campaign",
      title: "ادیت لایه‌ها",
      sortOrder: 5,
      settings: {},
    },
    {
      type: "editorial",
      eyebrow: "۰۴ — ادیتوریال",
      title: "«پیراهن خوب باید\nدر روز گم شود.»",
      body: "در حیاط خانهٔ آتلیه عکاسی شده — پوپلین، لینن و پشم، همان‌طور که باید پوشیده شوند.",
      imageUrl: img("editorial-duo.jpg"),
      ctaLabel: "خرید این ادیت",
      ctaHref: "/collections/atelier-series",
      sortOrder: 6,
      settings: { attribution: "ژورنال هیوا، شمارهٔ ۰۱" },
    },
    {
      type: "manufacturing",
      eyebrow: "۰۵ — تولید",
      title: "ما برای دیگران هم\nتولید می‌کنیم.",
      body:
        "توسعهٔ طراحی | الگو، نمونه و درجه‌بندی توسط تیم داخلی ما انجام می‌شود.\nبرش | پهن‌کردن، علامت‌گذاری و برش برای تیراژهای کوچک و متوسط.\nدوخت | یک خط اختصاصی برای پیراهن، اورشرت و تیلورینگ سبک.\nپرداخت و بسته‌بندی | اتو، بازرسی، برچسب‌زنی و بسته‌بندی صادراتی.\n\nکارگاه ما تولید برای برندها، فروشگاه‌ها و طراحانی را می‌پذیرد که به شفافیت اهمیت می‌دهند.",
      imageUrl: img("workshop-cutting.jpg"),
      ctaLabel: "شروع درخواست تولید",
      ctaHref: "/manufacturing",
      secondaryLabel: "عمده‌فروشی و همکاری",
      secondaryHref: "/wholesale",
      sortOrder: 7,
      settings: { capacity: "۲٬۴۰۰ عدد در ماه", minimums: "از ۵۰ عدد در هر مدل" },
    },
    {
      type: "shop-entry",
      eyebrow: "۰۶ — فروشگاه",
      title: "با یک پیراهن شروع کنید.",
      body: "ارسال رایگان بالای ۲٬۵۰۰٬۰۰۰ تومان. اصلاح رایگان در آتلیه. تولید محدود.",
      ctaLabel: "ورود به فروشگاه",
      ctaHref: "/shop",
      sortOrder: 8,
      settings: { productLimit: 3 },
    },
  ];

  for (const section of sections) {
    await db.homeSection.create({
      data: {
        type: section.type,
        eyebrow: section.eyebrow ?? null,
        title: section.title ?? null,
        subtitle: section.subtitle ?? null,
        body: section.body ?? null,
        imageUrl: section.imageUrl ?? null,
        ctaLabel: section.ctaLabel ?? null,
        ctaHref: section.ctaHref ?? null,
        secondaryLabel: section.secondaryLabel ?? null,
        secondaryHref: section.secondaryHref ?? null,
        settings: JSON.stringify(section.settings ?? {}),
        sortOrder: section.sortOrder,
        isEnabled: true,
      },
    });
  }

  console.log("→ Banners");
  await db.banner.createMany({
    data: [
      {
        name: "کمپین بهار — هیرو",
        location: "HOMEPAGE_HERO",
        kicker: "آتلیه شماره ۰۱ — بهار ۱۴۰۵",
        title: "آرام دوخته می‌شوند.\nسال‌ها پوشیده می‌شوند.",
        subtitle:
          "پیراهن‌هایی که در آتلیهٔ خودمان برش می‌خورند، دوخته و پرداخت می‌شوند — برای مردانی که کمتر و بهتر می‌پسندند.",
        ctaLabel: "دیدن مجموعه",
        ctaHref: "/shop",
        secondaryLabel: "داخل کارگاه",
        secondaryHref: "/manufacturing",
        imageUrl: img("hero-desktop.jpg"),
        mobileImageUrl: img("hero-mobile.jpg"),
        focalX: 55,
        focalY: 45,
        scale: 100,
        height: "full",
        overlay: 32,
        isActive: true,
        sortOrder: 1,
      },
      {
        name: "ادیت لایه‌ها — نوار کمپین",
        location: "HOMEPAGE_PROMO",
        kicker: "ادیت لایه‌ها",
        title: "پوپلین، باز پوشیده.",
        subtitle: "اورشرت و پیراهن برای روی هم پوشیدن — اکنون در فروشگاه.",
        ctaLabel: "دیدن ادیت",
        ctaHref: "/shop",
        imageUrl: img("campaign-wide.jpg"),
        focalX: 50,
        focalY: 45,
        height: "medium",
        overlay: 24,
        isActive: true,
        sortOrder: 1,
      },
      {
        name: "بنر فروشگاه",
        location: "SHOP",
        kicker: "مجموعه",
        title: "فروشگاه",
        subtitle: "پیراهن‌های تولید محدود، ساخته‌شده زیر یک سقف.",
        imageUrl: img("collection-stack.jpg"),
        height: "compact",
        overlay: 15,
        isActive: true,
        sortOrder: 1,
      },
      {
        name: "بنر مجموعه‌ها",
        location: "COLLECTIONS",
        kicker: "مجموعه‌ها",
        title: "ادیت‌ها، نه فصل‌ها.",
        subtitle: "مجموعه‌های کوچک، وقتی پارچه و برش درست باشد عرضه می‌شوند.",
        imageUrl: img("editorial-still.jpg"),
        height: "compact",
        overlay: 12,
        isActive: true,
        sortOrder: 1,
      },
      {
        name: "نوار اعلان",
        location: "ANNOUNCEMENT",
        title: "ارسال رایگان برای سفارش‌های بالای ۲٬۵۰۰٬۰۰۰ تومان",
        imageUrl: img("craft-fabric.jpg"),
        height: "compact",
        overlay: 0,
        isActive: true,
        sortOrder: 1,
      },
    ],
  });

  console.log("→ Theme settings");
  await db.siteTheme.upsert({
    where: { id: "site" },
    update: {
      draft: JSON.stringify(defaultTheme),
      published: JSON.stringify(defaultTheme),
      publishedAt: new Date(),
    },
    create: {
      id: "site",
      draft: JSON.stringify(defaultTheme),
      published: JSON.stringify(defaultTheme),
      publishedAt: new Date(),
    },
  });

  console.log("→ CMS pages");
  await db.cmsPage.createMany({
    data: [
      {
        slug: "care-guide",
        title: "نگهداری و تعمیر",
        subtitle: "چگونه یک پیراهن هیوا را برای یک دهه نگه داریم.",
        heroImageUrl: img("craft-fabric.jpg"),
        content:
          "## شست‌وشو\nبا آب سرد و برنامهٔ ملایم و شویندهٔ خنثی بشویید. از سفیدکننده‌های نوری پرهیز کنید؛ الیاف طبیعی را به‌مرور کدر می‌کنند.\n\n## خشک کردن\nآویزان یا تخت خشک کنید، دور از آفتاب مستقیم. لینن با چین طبیعی خوشحال‌تر است؛ پوپلین و آکسفورد اتوی گرم و کمی نمناک را دوست دارند.\n\n## اتو\nابتدا یقه و مچ، سپس بدن. از بخار استفاده کنید نه حرارت زیاد، و هرگز روی آستین خط نیندازید.\n\n## تعمیر\nتا زمانی که پیراهن هیوا تولید می‌شود، تعمیرش می‌کنیم. آن را به آتلیه بیاورید یا عکسی بفرستید تا راهنمایی کنیم.",
        status: "PUBLISHED",
        seoTitle: "نگهداری و تعمیر — هیوا",
        seoDescription: "راهنمای نگهداری و تعمیر مادام‌العمر پیراهن‌های هیوا.",
      },
      {
        slug: "size-guide",
        title: "راهنمای سایز",
        subtitle: "اندازه‌ها به سانتی‌متر، لباس تخت‌شده.",
        content:
          "## پیراهن\nS — سینه ۱۰۴، شانه ۴۴، قد ۷۴، آستین ۶۳\nM — سینه ۱۰۹، شانه ۴۵٫۵، قد ۷۶، آستین ۶۴\nL — سینه ۱۱۴، شانه ۴۷، قد ۷۸، آستین ۶۵\nXL — سینه ۱۲۰، شانه ۴۹، قد ۸۰، آستین ۶۶\nXXL — سینه ۱۲۶، شانه ۵۱، قد ۸۲، آستین ۶۷\n\n## اورشرت\nیک سایز بزرگ‌تر از پیراهن‌های ما برش خورده است. اگر پیراهن M را راحت می‌پوشید، برای لایهٔ نزدیک S و برای آزادی حرکت M بردارید.\n\n## بین دو سایز\nآتلیه اصلاح رایگان برای پیراهن‌های قیمت کامل انجام می‌دهد. بنویسید تا نزدیک‌ترین تن‌خور را پیشنهاد کنیم.",
        status: "PUBLISHED",
        seoTitle: "راهنمای سایز — هیوا",
        seoDescription: "اندازه‌های لباس و راهنمای تن‌خور پیراهن و اورشرت‌های هیوا.",
      },
    ],
  });

  console.log("→ Demo orders");
  const oxford = createdProducts[0];
  const noir = createdProducts[1];
  const oxfordVariant = oxford.variants.find((v) => v.size === "M")!;
  const noirVariant = noir.variants.find((v) => v.size === "L")!;
  const customer = await db.user.findFirst({ where: { role: "CUSTOMER" } });

  await db.order.create({
    data: {
      orderNumber: "HV-480219",
      userId: customer?.id,
      customerName: "آرش کاویانی",
      email: "arash@example.com",
      phone: "۰۹۱۲ ۴۴۵ ۱۱۹۰",
      company: "کاویانی و شرکا",
      addressLine1: "خیابان کریم‌خان زند، کوچه شهید سلیمی",
      addressLine2: "پلاک ۱۴، واحد ۳",
      city: "تهران",
      region: "تهران",
      postalCode: "1584734511",
      country: "ایران",
      subtotal: oxford.price + noir.price,
      shipping: 0,
      total: oxford.price + noir.price,
      currency: "IRT",
      status: "CONFIRMED",
      paymentStatus: "UNPAID",
      items: {
        create: [
          {
            productId: oxford.id,
            variantId: oxfordVariant.id,
            name: oxford.name,
            size: "M",
            color: "شیری",
            sku: oxfordVariant.sku,
            unitPrice: oxford.price,
            quantity: 1,
            lineTotal: oxford.price,
          },
          {
            productId: noir.id,
            variantId: noirVariant.id,
            name: noir.name,
            size: "L",
            color: "مشکی",
            sku: noirVariant.sku,
            unitPrice: noir.price,
            quantity: 1,
            lineTotal: noir.price,
          },
        ],
      },
    },
  });

  await db.order.create({
    data: {
      orderNumber: "HV-479118",
      customerName: "مهسا نوروزی",
      email: "mahsa@example.com",
      phone: "۰۹۳۵ ۸۸۲ ۴۴۱۰",
      addressLine1: "خیابان شریعتی، نبش کوچه یاس",
      city: "اصفهان",
      postalCode: "8173944512",
      country: "ایران",
      subtotal: 175000000,
      shipping: 12000000,
      total: 187000000,
      currency: "IRT",
      status: "IN_PRODUCTION",
      paymentStatus: "PAID",
      items: {
        create: [
          {
            productId: createdProducts[2].id,
            variantId: createdProducts[2].variants[1].id,
            name: createdProducts[2].name,
            size: "M",
            color: "مریم‌گلی",
            unitPrice: 175000000,
            quantity: 1,
            lineTotal: 175000000,
          },
        ],
      },
    },
  });

  console.log("→ Demo inquiries");
  await db.inquiry.createMany({
    data: [
      {
        reference: "MFG-204118",
        type: "MANUFACTURING",
        name: "مریم راد",
        businessName: "آتلیهٔ راد",
        email: "maryam@rad-atelier.ir",
        phone: "۰۲۱ ۸۸۴۲ ۱۱۹۰",
        country: "ایران",
        cooperationType: "تولید کامل",
        productType: "اورشرت",
        quantity: "۳۰۰ عدد",
        fabricOwnership: "تأمین توسط تولیدکننده",
        message:
          "خط اورشرت خود را به یک شریک تولید کوچک‌تر منتقل می‌کنیم. نمونه‌سازی در مرداد و تحویل تا مهر لازم است. امکان ظرفیت و برآورد قیمت را اعلام کنید.",
        notes: "ترجیح می‌دهد پاسخ ایمیلی باشد.",
        status: "REVIEWING",
      },
      {
        reference: "MFG-203877",
        type: "MANUFACTURING",
        name: "توماس لیندکویست",
        businessName: "استودیو لیندکویست",
        email: "tomas@lindqvist.studio",
        phone: "+46 8 442 119",
        country: "سوئد",
        cooperationType: "برش، دوخت و پرداخت (CMT)",
        productType: "پیراهن پنبه‌ای",
        quantity: "۱۲۰ عدد",
        fabricOwnership: "تأمین توسط مشتری",
        message:
          "پارچهٔ پنبهٔ باقی‌ماندهٔ خودمان را داریم و برای یک سری محدود پیراهن به تولید CMT نیاز داریم. سایزبندی M تا XL، پرداخت و بسته‌بندی خرده‌فروشی.",
        status: "NEW",
      },
      {
        reference: "WSL-203541",
        type: "WHOLESALE",
        name: "سوفیا مارکتی",
        businessName: "مفهوم‌استور مارکتی",
        email: "sofia@marchetti.it",
        phone: "+39 02 8842 1120",
        country: "ایتالیا",
        cooperationType: "Wholesale stockist",
        productType: "پیراهن و اورشرت",
        quantity: "۴۰ عدد در سفارش اول",
        message:
          "می‌خواهیم مجموعهٔ آتلیه را برای پاییز در فروشگاه میلان عرضه کنیم. لطفاً لیست قیمت عمده و شرایط حداقل سفارش را بفرستید.",
        status: "QUOTED",
      },
    ],
  });

  console.log(`\n✓ Seed complete. Admin: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
