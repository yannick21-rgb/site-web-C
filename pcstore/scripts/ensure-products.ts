import { PrismaClient } from "@prisma/client";
import { LEGACY_DEMO_PRODUCT_NAMES, REAL_CATALOG_PRODUCTS } from "../lib/catalog-seed";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.product.findMany({ select: { id: true, name: true } });

  if (existing.length > 0) {
    const legacySet = new Set<string>(LEGACY_DEMO_PRODUCT_NAMES);
    const onlyLegacyDemo = existing.every((p) => legacySet.has(p.name));
    const reservationCount = await prisma.reservation.count();

    if (!onlyLegacyDemo || reservationCount > 0) {
      console.log(`[ensure-products] ${existing.length} produit(s) déjà présent(s) : rien à faire.`);
      return;
    }

    console.log("[ensure-products] Remplacement de l'ancien catalogue de démo par les 9 modèles réels...");
    await prisma.stockMovement.deleteMany();
    await prisma.product.deleteMany();
  }

  for (const p of REAL_CATALOG_PRODUCTS) {
    const { images, ...rest } = p;
    const created = await prisma.product.create({
      data: {
        ...rest,
        images: images.join("\n"),
      },
    });
    if (created.stock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: created.id,
          type: "ENTREE",
          quantity: created.stock,
          reason: "INVENTAIRE",
          note: "Stock initial",
        },
      });
    }
  }
  console.log(`[ensure-products] ${REAL_CATALOG_PRODUCTS.length} produits réels insérés.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
