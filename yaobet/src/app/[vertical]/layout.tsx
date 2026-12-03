/* ============================================================================
 * Yaobet — [vertical] segment layout. Its one job is the slug check.
 * ----------------------------------------------------------------------------
 * An unknown slug must answer with a real HTTP 404. The status is fixed when
 * the first Suspense fallback streams, and this segment's loading.tsx wraps
 * the page, not this layout. So the check runs here, before that fallback
 * renders, and notFound() resolves to the root not-found boundary.
 * page.tsx keeps its own guard for the type narrowing it needs.
 * ==========================================================================*/

import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { resolveVertical } from "@/components/category";

interface VerticalLayoutProps {
  children: ReactNode;
  params: Promise<{ vertical: string }>;
}

export default async function VerticalLayout({ children, params }: VerticalLayoutProps) {
  const { vertical: slug } = await params;
  if (!(await resolveVertical(slug))) notFound();
  return children;
}
