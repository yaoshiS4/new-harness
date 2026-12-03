/* ============================================================================
 * PartnersSection — the partner strip
 * ----------------------------------------------------------------------------
 * A band of partner pills that drifts sideways and loops. The list is
 * rendered twice so the loop has no seam; the first copy is the readable
 * list, the second is hidden from assistive technology. Names and logos come
 * from the payload only.
 *
 * The drift stops on hover and on focus inside. Off screen the stylesheet
 * leaves the band unrendered, which stops the drift with no change to the
 * document. Under reduced motion nothing moves: the second copy is not
 * rendered and the band becomes a plain horizontal scroller. The strip is
 * decoration, so on error or with no partners the section is not rendered.
 * ==========================================================================*/

"use client";

import Image from "next/image";
import { Section, SkeletonBar } from "@/components/home/primitives";
import { HOME_COPY, type Partner, type SectionState } from "@/lib/home";
import { usePrefersReducedMotion } from "@/lib/rg";
import type { Envelope } from "@/lib/types";

export interface PartnersSectionProps {
  partners: Envelope<Partner[]>;
}

const SKELETON_PILLS = 6;

function PartnerList({ partners, hidden }: { partners: Partner[]; hidden: boolean }) {
  return (
    <ul className="hn-partner-list" aria-hidden={hidden ? "true" : undefined}>
      {partners.map((partner) => (
        <li key={partner.id} className="hn-partner">
          {partner.logoUrl ? (
            <Image
              src={partner.logoUrl}
              alt={partner.name}
              width={120}
              height={32}
              className="hn-partner-logo"
            />
          ) : (
            partner.name
          )}
        </li>
      ))}
    </ul>
  );
}

function PartnersSkeleton() {
  return (
    <div className="hn-partner-band">
      <div className="hn-partner-list">
        {Array.from({ length: SKELETON_PILLS }, (_, i) => (
          <SkeletonBar key={i} shape="block" className="hn-partner" />
        ))}
      </div>
    </div>
  );
}

export function PartnersSection({ partners }: PartnersSectionProps) {
  const reduced = usePrefersReducedMotion();

  let state: SectionState;
  if (partners.status === "loading") state = "loading";
  else if (partners.status !== "live" || partners.value.length === 0) state = "empty";
  else state = "live";

  const moving = !reduced;

  return (
    <Section
      sectionKey="partners"
      title={HOME_COPY.partners.label}
      state={state}
      skeleton={<PartnersSkeleton />}
      className="hn-partners"
    >
      {partners.status === "live" && (
        <div
          className="hn-partner-band"
          data-marquee=""
          data-moving={moving ? "true" : undefined}
        >
          <div className="hn-partner-track">
            <PartnerList partners={partners.value} hidden={false} />
            {moving && <PartnerList partners={partners.value} hidden />}
          </div>
        </div>
      )}
    </Section>
  );
}
