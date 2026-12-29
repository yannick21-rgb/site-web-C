import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ALL_CATALOG_PRODUCTS, type SeedProduct } from "../lib/catalog-seed";
import { stringifySpecsJson } from "../lib/format";

const prisma = new PrismaClient();

function toCreateData(p: SeedProduct) {
  return {
    name: p.name,
    universe: p.universe,
    category: p.category,
    shortDescription: p.shortDescription,
    price: p.price,
    discount: p.discount,
    stock: p.stock,
    stockMin: p.stockMin,
    cpu: p.cpu ?? "",
    gpu: p.gpu ?? "",
    ram: p.ram ?? "",
    storage: p.storage ?? "",
    screen: p.screen ?? "",
    connectivity: p.connectivity ?? "",
    battery: p.battery ?? "",
    weight: p.weight ?? "",
    specsJson: p.specs ? stringifySpecsJson(p.specs) : "",
    images: p.images.join("\n"),
  };
}

async function main() {
  console.log("Nettoyage de la base...");
  await prisma.stockMovement.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.product.deleteMany();
  await prisma.adminUser.deleteMany();

  console.log("Insertion du catalogue réel (Informatique + Électroménager)...");
  for (const p of ALL_CATALOG_PRODUCTS) {
    const product = await prisma.product.create({
      data: toCreateData(p),
    });

    if (product.stock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: "ENTREE",
          quantity: product.stock,
          reason: "INVENTAIRE",
          note: "Stock initial",
        },
      });
    }
  }

  console.log("Création de l'admin par défaut...");
  const seedPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!seedPassword) {
    console.log(
      "ADMIN_SEED_PASSWORD non défini : aucun admin n'est créé par le seed. " +
        "Utilisez `npm run admin:create` pour en créer un.",
    );
    return;
  }
  const passwordHash = await bcrypt.hash(seedPassword, 10);
  await prisma.adminUser.upsert({
    where: { email: "admin@pcstore.bj" },
    update: { passwordHash, role: "ADMIN" },
    create: { email: "admin@pcstore.bj", passwordHash, role: "ADMIN", name: "Administrateur" },
  });

  console.log("Seed terminé.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
