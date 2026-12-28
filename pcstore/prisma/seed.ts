import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { REAL_CATALOG_PRODUCTS } from "../lib/catalog-seed";

const prisma = new PrismaClient();

async function main() {
  console.log("Nettoyage de la base...");
  await prisma.stockMovement.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.product.deleteMany();
  await prisma.adminUser.deleteMany();

  console.log("Insertion du catalogue réel...");
  for (const p of REAL_CATALOG_PRODUCTS) {
    const { images, ...rest } = p;
    const product = await prisma.product.create({
      data: {
        ...rest,
        images: images.join("\n"),
      },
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
  // Le mot de passe vient de l'environnement. En son absence, le seed ne crée
  // aucun compte : un mot de passe codé en dur finirait par être commité.
  const seedPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!seedPassword) {
    console.log(
      "ADMIN_SEED_PASSWORD non défini : aucun admin n'est créé par le seed. " +
        "Utilisez `npm run admin:create` pour en créer un."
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
