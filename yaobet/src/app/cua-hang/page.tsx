/* ============================================================================
 * Yaobet — POINTS STORE (route "/cua-hang").
 * ----------------------------------------------------------------------------
 * A Server Component: fetches the points balance + product catalog server-side
 * (truthful MOCK fixtures) and passes them to the store bands. Mounts inside the
 * shared shell (root <AppShell>) — the home header, footer and tab bar.
 *
 * Bands, on the home section rhythm and heads: PointsHeader (redeemable
 * points, count kind) → ProductGrid (a client
 * island: image SLOTS, the restart-cooldown escalation summary per card, and a
 * lazy claim-decision RedeemDialog). Each Product carries the full
 * shape (face / basePoints / repeatFraction / cooldown / maxSteps / per-user
 * runtime row); the escalation math lives in lib/store/escalation.ts and the
 * grid owns loading · error(onRetry) · empty · populated. A guest tap on a
 * card CTA routes through the auth modal; honest empty when the catalog is empty.
 * ==========================================================================*/

import { getProducts, getPointsBalance } from "@/lib/mock";
import type { Product } from "@/lib/types";
import { PointsHeader, ProductGrid, StoreTerms } from "@/components/store";

export const metadata = {
  title: "Cửa hàng — Yaobet",
};

export default async function StorePage() {
  // The RSC fetch is kept (server-first). A catalog-fetch failure does not crash
  // the route: the island is seeded empty and owns the error/retry surface.
  const [products, points] = await Promise.all([
    getProducts().catch((): Product[] => []),
    getPointsBalance(),
  ]);

  return (
    <div className="flex flex-col gap-home-section-gap min-w-[0]">
      <h1 className="store-type-h1 text-text-hi">Cửa hàng</h1>
      <PointsHeader points={points} />
      <section className="hp-section" aria-label="Danh sách quà đổi điểm">
        <div className="hp-head">
          <h2 className="hp-head-title">Quà đổi điểm</h2>
        </div>
        <ProductGrid products={products} points={points} />
      </section>
      <StoreTerms />
    </div>
  );
}
