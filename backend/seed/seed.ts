/**
 * DEMO DATA: 10 members (6 florists + 4 buyers), 64 flowers (8 per collection) and 28 past orders.
 * Run once: `npm run seed`. Photos: seed/images + seed/avatars (Unsplash License, credits in seed/photos.txt).
 */
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config } from "../src/libs/config";
import MemberModel from "../src/schema/Member.model";
import ProductModel from "../src/schema/Product.model";
import { MemberType } from "../src/libs/enums/member.enum";
import { ProductCollection, ProductSize, ProductStatus } from "../src/libs/enums/product.enum";
import OrderModel from "../src/schema/Order.model";
import OrderItemModel from "../src/schema/OrderItem.model";
import { OrderStatus } from "../src/libs/enums/order.enum";
import { DELIVERY_FEE, FREE_DELIVERY_FROM } from "../src/libs/config";

const PASSWORD = "bloom1234";

const MEMBERS = [
  { memberNick: "seoul_bloom", memberPhone: "010-2381-4402", memberType: MemberType.SELLER, memberAddress: "Mapo-gu, Seoul", memberDesc: "Neighbourhood flower studio in Mangwon-dong. Seasonal bouquets wrapped to order." },
  { memberNick: "hanok_florist", memberPhone: "010-5527-1190", memberType: MemberType.SELLER, memberAddress: "Jongno-gu, Seoul", memberDesc: "Small hanok shop near Bukchon. Roses, peonies and classic gift bouquets." },
  { memberNick: "busan_petals", memberPhone: "010-7741-3058", memberType: MemberType.SELLER, memberAddress: "Haeundae-gu, Busan", memberDesc: "Seaside flower shop with same-day delivery across Busan." },
  { memberNick: "green_room_plants", memberPhone: "010-3318-9064", memberType: MemberType.SELLER, memberAddress: "Seongdong-gu, Seoul", memberDesc: "Orchids and indoor plants for homes and offices in Seongsu." },
  { memberNick: "daegu_garden", memberPhone: "010-6604-2275", memberType: MemberType.SELLER, memberAddress: "Suseong-gu, Daegu", memberDesc: "Family-run garden centre since 1998." },
  { memberNick: "jeju_wildflower", memberPhone: "010-9152-7736", memberType: MemberType.SELLER, memberAddress: "Jeju-si, Jeju", memberDesc: "Island-grown sunflowers, hydrangeas and wildflowers." },
  { memberNick: "minji_kim", memberPhone: "010-4472-1185", memberType: MemberType.USER, memberAddress: "Gangnam-gu, Seoul" },
  { memberNick: "jun_park", memberPhone: "010-8820-3341", memberType: MemberType.USER, memberAddress: "Yeonsu-gu, Incheon" },
  { memberNick: "sora_lee", memberPhone: "010-2209-6673", memberType: MemberType.USER, memberAddress: "Seo-gu, Gwangju" },
  { memberNick: "daniel_choi", memberPhone: "010-6135-0958", memberType: MemberType.USER, memberAddress: "Yeongtong-gu, Suwon" },
];

type Seed = [seller: string, name: string, price: number, size: ProductSize, stock: number, desc: string];
const { SMALL, NORMAL, LARGE } = ProductSize;

/** Index i of each list matches photo seed/images/<collection>-<i+1>.jpg */
const PRODUCTS: Record<ProductCollection, Seed[]> = {
  BOUQUET: [
    ["seoul_bloom", "Blush Rose Wrap", 68000, NORMAL, 6, "Pink and white garden roses with waxflower, wrapped in soft tissue paper."],
    ["seoul_bloom", "Peach Garden Vase Bouquet", 89000, LARGE, 4, "Peach garden roses, ranunculus and wild greenery, delivered in a glass vase."],
    ["busan_petals", "Spring Tulip Bunch", 39000, SMALL, 10, "Hand-tied bunch of pink and magenta tulips with a jute ribbon."],
    ["seoul_bloom", "Wildflower Meadow Bouquet", 55000, NORMAL, 7, "Snapdragons, larkspur and astrantia in pastel lilac and cream."],
    ["seoul_bloom", "Dried Flower Mini Wrap", 29000, SMALL, 15, "Long-lasting dried bunny tails, statice and gypsophila in peach paper."],
    ["hanok_florist", "Sunset Sunflower & Hydrangea", 95000, LARGE, 3, "Sunflowers, pink hydrangea and orange roses for big celebrations."],
    ["busan_petals", "Coral Tulip & Snapdragon Jar", 62000, NORMAL, 5, "Coral tulips, orange snapdragons and berries arranged in a glass jar."],
    ["hanok_florist", "Velvet Garden Mix", 78000, NORMAL, 4, "Deep-toned roses, anemones and protea in a moody, textured bouquet."],
  ],
  ROSE: [
    ["hanok_florist", "Antique Pink Garden Roses", 72000, NORMAL, 6, "Full, ruffled garden roses in antique pink. Strong, sweet fragrance."],
    ["seoul_bloom", "Single Red Rose", 9000, SMALL, 40, "One long-stem red rose, wrapped with a card. The simplest way to say it."],
    ["daegu_garden", "Pink Rose Stem Bundle", 35000, SMALL, 12, "Five spray roses in bright pink, cut fresh from our Daegu greenhouse."],
    ["hanok_florist", "Red Rose Box — 30 Stems", 150000, LARGE, 3, "Thirty premium red roses packed tightly in a round gift box."],
    ["hanok_florist", "Classic Red Roses ×20", 110000, LARGE, 5, "Twenty deep red roses with eucalyptus, hand-tied."],
    ["daegu_garden", "Dark Red Rose Bouquet", 85000, NORMAL, 6, "Velvet dark-red roses for anniversaries and evenings out."],
    ["seoul_bloom", "Roses & Wildflowers Bouquet", 79000, NORMAL, 5, "White and blush roses mixed with thistle and seasonal wildflowers."],
    ["hanok_florist", "Red Roses in Vase ×12", 65000, NORMAL, 8, "A dozen red roses arranged in a clear glass vase, ready to display."],
  ],
  TULIP: [
    ["busan_petals", "Pink Tulip Bundle ×10", 32000, NORMAL, 12, "Ten fresh pink tulips straight from the auction, still in tight bud."],
    ["busan_petals", "Salmon Tulips ×5", 19000, SMALL, 15, "Five salmon-pink tulips with soft, flamed petals."],
    ["seoul_bloom", "Peach Parrot Tulips", 38000, NORMAL, 8, "Ruffled parrot tulips in warm peach and butter yellow."],
    ["jeju_wildflower", "Single Pink Tulip Stem", 5000, SMALL, 50, "One elegant pink tulip. Pick as many as you like."],
    ["busan_petals", "Rainbow Tulip Bouquet", 45000, NORMAL, 9, "Orange, yellow, purple and white tulips in one cheerful bunch."],
    ["jeju_wildflower", "Pink Tulip Gift Bunch", 29000, SMALL, 10, "Light pink tulips with long green leaves, wrapped in kraft paper."],
    ["seoul_bloom", "Tulips in Glass Vase", 48000, NORMAL, 6, "Soft pink tulips arranged in a ribbed glass vase."],
    ["busan_petals", "Pink & Purple Tulip Mix", 52000, LARGE, 5, "White-pink and deep purple tulips for a bold spring look."],
  ],
  PEONY: [
    ["hanok_florist", "Lavender Peony Cluster", 98000, LARGE, 3, "Pale pink and lavender peonies with tiny purple filler flowers."],
    ["seoul_bloom", "Coral Charm Peonies ×3", 54000, NORMAL, 6, "Three Coral Charm peonies that open from coral to soft apricot."],
    ["hanok_florist", "Pink Peony Bundle ×5", 75000, NORMAL, 5, "Five fluffy pink peonies in season from May to June."],
    ["daegu_garden", "Single Coral Peony", 18000, SMALL, 14, "One large coral peony on a long stem."],
    ["seoul_bloom", "White Peony Bouquet", 88000, NORMAL, 4, "Duchesse de Nemours white peonies with fresh green leaves."],
    ["hanok_florist", "Red Charm Peony ×3", 58000, NORMAL, 5, "Three bold red peonies with golden centres."],
    ["daegu_garden", "Sarah Bernhardt Peonies ×3", 49000, NORMAL, 7, "Classic soft pink peonies with a light rose scent."],
    ["seoul_bloom", "Magenta Peony in Bottle Vase", 39000, SMALL, 6, "A single magenta peony in a reusable glass bottle vase."],
  ],
  LILY: [
    ["busan_petals", "White Oriental Lily Stem", 15000, SMALL, 20, "One stem of fragrant white oriental lilies, 2–3 blooms."],
    ["daegu_garden", "Alstroemeria Bunch", 22000, SMALL, 18, "Peruvian lilies in cream and gold. Lasts up to two weeks in a vase."],
    ["busan_petals", "Orange Asiatic Lilies ×5", 36000, NORMAL, 9, "Five stems of bright orange Asiatic lilies, no strong scent."],
    ["hanok_florist", "Casa Blanca Lilies ×3", 45000, NORMAL, 7, "Three stems of pure white Casa Blanca lilies with a classic perfume."],
    ["busan_petals", "Stargazer Lily Bouquet", 58000, NORMAL, 6, "Pink Stargazer lilies with leatherleaf fern."],
    ["daegu_garden", "Pink Lily Duo", 26000, SMALL, 10, "Two stems of soft pink lilies."],
    ["busan_petals", "Pink Lily Garden Bunch", 49000, NORMAL, 8, "Pink lilies with buds and fresh greenery from our garden."],
    ["hanok_florist", "White Easter Lilies ×5", 52000, LARGE, 5, "Five tall white trumpet lilies for ceremonies and memorials."],
  ],
  ORCHID: [
    ["green_room_plants", "Purple Phalaenopsis 2-Stem", 68000, NORMAL, 6, "Striped purple moth orchid with two flowering stems, in a pot."],
    ["green_room_plants", "Magenta Moth Orchid Spray", 59000, NORMAL, 5, "Bright magenta phalaenopsis on a long arching spray."],
    ["green_room_plants", "Pink Phalaenopsis Mini", 42000, SMALL, 10, "Compact pink moth orchid, perfect for a desk or windowsill."],
    ["hanok_florist", "Cymbidium Blush Orchid", 120000, LARGE, 2, "Blush cymbidium with speckled lip. Long-lasting and elegant."],
    ["green_room_plants", "White Phalaenopsis 3-Stem", 135000, LARGE, 3, "Three-stem white moth orchid, a classic opening-day gift."],
    ["green_room_plants", "Violet Cascade Orchid", 74000, NORMAL, 5, "Deep violet phalaenopsis with a cascading flower spike."],
    ["hanok_florist", "Orchid in White Ceramic Pot", 82000, NORMAL, 4, "Lilac and white moth orchid planted in a matte white ceramic pot."],
    ["green_room_plants", "Burgundy Moth Orchid", 64000, NORMAL, 5, "Rare burgundy-toned phalaenopsis with glossy leaves."],
  ],
  PLANT: [
    ["green_room_plants", "Mixed Indoor Plant Set", 120000, LARGE, 2, "Five easy-care plants (fern, rubber plant, pothos and more) with pots."],
    ["daegu_garden", "Olive Tree in Stone Pot", 89000, LARGE, 4, "Mediterranean olive tree, about 80 cm, in a grey stone-look pot."],
    ["green_room_plants", "Monstera in Terracotta", 65000, LARGE, 5, "Mature monstera with split leaves in a terracotta pot."],
    ["daegu_garden", "Zebra Haworthia Succulent", 15000, SMALL, 25, "Low-maintenance striped succulent in a mint ceramic pot."],
    ["green_room_plants", "Alocasia Polly", 38000, NORMAL, 8, "Arrow-shaped dark leaves with bright white veins."],
    ["daegu_garden", "Boxwood Topiary", 79000, NORMAL, 4, "Hand-trimmed boxwood ball topiary for entrances and balconies."],
    ["green_room_plants", "Monstera Deliciosa (Medium)", 48000, NORMAL, 6, "Medium monstera in a white pot, about 60 cm tall."],
    ["daegu_garden", "Red Geranium in Clay Pot", 22000, SMALL, 12, "Flowering red geranium for sunny windows, blooms spring to autumn."],
  ],
  OTHER: [
    ["jeju_wildflower", "Sunflowers in Glass Jar ×3", 33000, NORMAL, 10, "Three Jeju sunflowers in a simple glass jar."],
    ["jeju_wildflower", "Sunflower Armful ×10", 59000, LARGE, 6, "Ten big sunflowers, cut the morning of delivery."],
    ["jeju_wildflower", "Single Giant Sunflower", 9000, SMALL, 30, "One oversized sunflower head on a tall stem."],
    ["jeju_wildflower", "Blue Hydrangea Bundle", 47000, NORMAL, 7, "Jeju blue and lilac hydrangea heads, grown by the sea."],
    ["jeju_wildflower", "Pink & Purple Hydrangea", 52000, NORMAL, 6, "Mixed pink and purple hydrangeas from our summer field."],
    ["seoul_bloom", "Pink Carnation Pair", 12000, SMALL, 25, "Two soft pink carnations with buds, a Parents' Day favourite."],
    ["jeju_wildflower", "White Poppies in Amber Vase", 44000, NORMAL, 5, "Delicate white poppies arranged in a vintage amber vase."],
    ["busan_petals", "Potted Daffodil", 18000, SMALL, 14, "Spring narcissus growing in a small terracotta pot."],
  ],
};

/** Confirmed orders per member → drives the "Active users" top 5 on the home page. */
const ORDERS: [buyer: string, count: number][] = [
  ["minji_kim", 9],
  ["jun_park", 7],
  ["sora_lee", 5],
  ["daniel_choi", 4],
  ["seoul_bloom", 2],
  ["jeju_wildflower", 1],
];
const nicks = MEMBERS.map((ele) => ele.memberNick);

async function seed() {
  await mongoose.connect(config.mongoUrl);
  console.log("MongoDB connection succeed:", mongoose.connection.db?.databaseName);

  if (await MemberModel.exists({ memberNick: { $in: nicks } }))
    console.log("members & products already exist, skipping them.");
  else await seedCatalog();

  await seedAvatars();
  await seedOrders();
}

/** Shop / flower photos as profile pictures (no faces: these are demo accounts, not real people). */
async function seedAvatars() {
  const uploadDir = path.resolve(process.cwd(), "uploads/members");
  fs.mkdirSync(uploadDir, { recursive: true });

  let updated = 0;
  for (const nick of nicks) {
    const file = `seed-${nick}.jpg`;
    const result = await MemberModel.updateOne(
      { memberNick: nick, $or: [{ memberImage: { $exists: false } }, { memberImage: "" }] },
      { $set: { memberImage: `uploads/members/${file}` } },
    );
    if (result.modifiedCount) {
      fs.copyFileSync(path.join(__dirname, "avatars", `${nick}.jpg`), path.join(uploadDir, file));
      updated++;
    }
  }
  console.log(updated ? `avatars: ${updated}` : "avatars already set, skipping them.");
}

async function seedOrders() {
  const members = await MemberModel.find({ memberNick: { $in: nicks } }).lean();
  const idByNick = new Map(members.map((ele) => [ele.memberNick as string, ele._id]));
  if (await OrderModel.exists({ memberId: { $in: members.map((ele) => ele._id) } })) {
    console.log("orders already exist, skipping them.");
    return;
  }

  const products = await ProductModel.find({
    memberId: { $in: members.map((ele) => ele._id) },
    productStatus: ProductStatus.PROCESS,
  }).lean();
  const bySeller = new Map<string, typeof products>();
  products.forEach((ele) => bySeller.set(String(ele.memberId), [...(bySeller.get(String(ele.memberId)) ?? []), ele]));
  const sellers = [...bySeller.keys()];

  const orders: Array<Record<string, unknown>> = [];
  const items: Array<Record<string, unknown>> = [];
  let k = 0;
  for (const [buyer, count] of ORDERS) {
    const buyerId = idByNick.get(buyer)!;
    for (let i = 0; i < count; i++) {
      k++;
      const shops = sellers.filter((ele) => ele !== String(buyerId)); // nobody buys their own flowers
      const sellerId = shops[k % shops.length];
      const list = bySeller.get(sellerId)!;
      const picks = [...new Set([list[k % list.length], list[(k * 3 + 1) % list.length]])];
      const lines = picks.map((p, j) => ({ product: p, quantity: j === 0 ? (k % 3) + 1 : 1 }));
      const amount = lines.reduce((sum, ele) => sum + ele.product.productPrice * ele.quantity, 0);
      const delivery = amount < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
      const createdAt = new Date(Date.now() - ((k * 5) % 45) * 86400000 - k * 5400000);
      const orderId = new mongoose.Types.ObjectId();

      orders.push({
        _id: orderId,
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        orderStatus: i === 0 && count > 2 ? OrderStatus.PROCESS : OrderStatus.FINISH,
        memberId: buyerId,
        sellerId: new mongoose.Types.ObjectId(sellerId),
        createdAt,
        updatedAt: createdAt,
      });
      lines.forEach((ele) =>
        items.push({ itemQuantity: ele.quantity, itemPrice: ele.product.productPrice, orderId, productId: ele.product._id, createdAt }),
      );
    }
  }
  await OrderModel.insertMany(orders);
  await OrderItemModel.insertMany(items);
  console.log(`orders: ${orders.length}, order items: ${items.length}`);
}

async function seedCatalog() {
  // 1. Members
  const memberPassword = await bcrypt.hash(PASSWORD, 12);
  const members = await MemberModel.insertMany(MEMBERS.map((ele) => ({ ...ele, memberPassword })));
  const idByNick = new Map(members.map((ele) => [ele.memberNick as string, ele._id]));
  console.log(`members: ${members.length}`);

  // 2. Photos → uploads/products (same place real uploads go)
  const uploadDir = path.resolve(process.cwd(), "uploads/products");
  fs.mkdirSync(uploadDir, { recursive: true });

  // 3. Products, spread over the last 30 days with realistic view counts
  const docs: Array<Record<string, unknown>> = [];
  let n = 0;
  for (const [collection, list] of Object.entries(PRODUCTS)) {
    for (const [i, [seller, name, price, size, stock, desc]] of list.entries()) {
      const file = `seed-${collection.toLowerCase()}-${i + 1}.jpg`;
      fs.copyFileSync(path.join(__dirname, "images", `${collection.toLowerCase()}-${i + 1}.jpg`), path.join(uploadDir, file));
      n++;
      docs.push({
        productStatus: ProductStatus.PROCESS,
        productCollection: collection,
        productName: name,
        productPrice: price,
        productLeftCount: stock,
        productSize: size,
        productDesc: desc,
        productImages: [`uploads/products/${file}`],
        productViews: (n * 53) % 311 + 4,
        memberId: idByNick.get(seller),
        createdAt: new Date(Date.now() - ((n * 7) % 30) * 86400000 - n * 3600000),
      });
    }
  }
  const products = await ProductModel.insertMany(docs); // keeps the given createdAt
  console.log(`products: ${products.length}`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
