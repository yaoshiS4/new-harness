/* ============================================================================
 * Yaobet — /tai-khoan loading UI (App Router Suspense fallback). Branded
 * Skeletons in each section's reserved footprint — never placeholder content
 * dressed as real. Reduced-motion → static tint sweep (motion.css).
 * ==========================================================================*/

import { Skeleton } from "@/ui";

export default function AccountLoading() {
  return (
    <section className="hp-section" aria-busy="true" aria-label="Đang tải tài khoản">
      <div className="hp-head">
        <h1 className="hp-head-title">Tài khoản</h1>
      </div>
      {/* profile header */}
      <Skeleton shape="block" width="100%" height={112} />
      {/* quick actions */}
      <Skeleton shape="block" width="100%" height={96} />
      {/* menu list */}
      <Skeleton shape="block" width="100%" height={300} />
    </section>
  );
}
