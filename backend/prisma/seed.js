require("dotenv").config();
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const MENU = [
  { cat: "starters", name: "Hearth Flatbread", price: "14", desc: "Weekly-milled flour, cultured butter, wild thyme, toasted sesame.", tags: ["V option"] },
  { cat: "starters", name: "Ash-Baked Beetroot", price: "16", desc: "Whole beets buried in embers, whipped tahini, orange, mint.", tags: ["V", "GF"] },
  { cat: "starters", name: "Grilled Octopus", price: "26", desc: "Charred tentacle, gigante beans, smoked paprika, lemon.", tags: ["GF"] },
  { cat: "starters", name: "Kingfish Crudo", price: "24", desc: "Line-caught kingfish, blood orange, chilli oil, fennel pollen.", tags: ["GF", "Raw", "Spicy"] },
  { cat: "starters", name: "Fire-Roasted Carrots", price: "18", desc: "Ash-baked, harissa honey, pistachio dukkah, sheep's yoghurt.", tags: ["GF", "Spicy"] },
  { cat: "starters", name: "Smoked Aubergine", price: "15", desc: "Blackened over oak, pomegranate, walnut, flat parsley.", tags: ["V", "GF"] },
  { cat: "mains", name: "Whole Branzino", price: "48", desc: "Salt-crusted over madrona, charred lemon, sumac oil. Serves one generously.", tags: ["GF"] },
  { cat: "mains", name: "Ember Lamb Shoulder", price: "62", desc: "Six hours over oak, pomegranate molasses, labneh, herb salad. For two.", tags: ["GF"] },
  { cat: "mains", name: "Coal-Roast Chicken", price: "38", desc: "Brined two days, garlic confit, burnt lemon jus, hearth potatoes.", tags: ["GF"] },
  { cat: "mains", name: "Fire-Grilled Bavette", price: "44", desc: "Dry-aged 40 days, bone marrow butter, black garlic, watercress.", tags: [] },
  { cat: "mains", name: "Charred Cauliflower Steak", price: "29", desc: "Whole head, green harissa, almond cream, preserved lemon.", tags: ["V", "GF", "Spicy"] },
  { cat: "mains", name: "Boat-List Whole Fish", price: "MP", desc: "Whatever came off the boat at Fishermen's Terminal this morning.", tags: ["GF"] },
  { cat: "desserts", name: "Burnt Honey Custard", price: "13", desc: "Fire-caramelised honey, flaky salt, olive oil crumb.", tags: ["GF"] },
  { cat: "desserts", name: "Ember-Roast Figs", price: "14", desc: "Split figs in the coals, bay leaf cream, toasted buckwheat.", tags: ["GF"] },
  { cat: "desserts", name: "Olive Oil Cake", price: "12", desc: "Baked on the hearth stone, orange blossom, crème fraîche.", tags: [] },
  { cat: "desserts", name: "Smoked Chocolate Tart", price: "15", desc: "Oak-smoked ganache, sea salt, sour cherry.", tags: ["V"] },
  { cat: "drinks", name: "Sablefire Negroni", price: "17", desc: "Fire-charred orange, Cocchi, oloroso barrel gin.", tags: [] },
  { cat: "drinks", name: "Smoked Vermouth Spritz", price: "15", desc: "House vermouth, ember-kissed grapefruit, soda.", tags: ["V"] },
  { cat: "drinks", name: "Assyrtiko, Santorini '23", price: "16 / 68", desc: "Volcanic, saline, cut for whole fish off the hearth.", tags: ["V"] },
  { cat: "drinks", name: "Xinomavro, Naoussa '20", price: "18 / 76", desc: "Tomato leaf, dried rose, tannin enough for lamb.", tags: ["V"] },
  { cat: "drinks", name: "Ember Old Fashioned", price: "18", desc: "Rye, burnt honey, oak-smoke rinse, orange oil.", tags: [] },
  { cat: "drinks", name: "Cold Tea of the Fire", price: "8", desc: "Roasted barley, toasted rosemary, no alcohol.", tags: ["V", "GF"] }
];

const REVIEWS = [
  { customerName: "Marisol Vega", rating: 5, comment: "The whole branzino off the hearth is the best thing I have eaten in Seattle this year. Nothing arrived that the fire hadn't argued with first." },
  { customerName: "Devon Achebe", rating: 5, comment: "A dining room that smells like a beach bonfire and behaves like a Michelin kitchen. The lamb shoulder is worth the two-week wait." },
  { customerName: "Priya Raman", rating: 5, comment: "We booked the fire counter for our anniversary. Noor sent out an extra flatbread and I have thought about it every week since." }
];

const IMAGE_BY_CATEGORY = {
  starters: "/images/chef-plating-md.jpg",
  mains: "/images/plated-meat-md.jpg",
  desserts: "/images/dessert-md.jpg",
  drinks: "/images/cocktail-bar-md.jpg"
};

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@sablefire.com").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "change-me-strong-password";
  const name = process.env.SEED_ADMIN_NAME || "Noor Haddad";

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { name, email, passwordHash, role: "ADMIN" }
  });
  console.log(`Seeded admin user: ${email}`);

  await prisma.menuItem.deleteMany({});
  await prisma.menuItem.createMany({
    data: MENU.map((m, i) => ({
      category: m.cat,
      name: m.name,
      description: m.desc,
      price: m.price,
      imageUrl: IMAGE_BY_CATEGORY[m.cat],
      dietaryTags: m.tags,
      isAvailable: true,
      sortOrder: i
    }))
  });
  console.log(`Seeded ${MENU.length} menu items.`);

  await prisma.review.deleteMany({});
  await prisma.review.createMany({ data: REVIEWS.map((r) => ({ ...r, isApproved: true })) });
  console.log(`Seeded ${REVIEWS.length} approved reviews.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
