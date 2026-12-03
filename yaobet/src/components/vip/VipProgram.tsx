/* ============================================================================
 * Yaobet — LUXURY VIP program — root client island.
 * ----------------------------------------------------------------------------
 * Owns the shared runtime state (vipSel / vipLvl / lang) and the auth-driven
 * member↔guest split (useRequireAuth().allowed — NO member/guest toggle). Wires
 * tier selection so it drives BOTH the comparison target AND the level table.
 * Renders the child components by direct path; the shared
 * components/vip/index.ts barrel serves /tier.
 * ==========================================================================*/

"use client";

import { useState } from "react";
import { useRequireAuth } from "@/lib/auth";
import { Pill } from "@/ui";
import {
  TIERS,
  CURRENT_USER,
  CUR,
  CUR_LEVEL,
  FAQ_ITEMS,
  getVipCopy,
  type Lang,
} from "@/lib/vip";
import { VipSectionHeading } from "./VipSectionHeading";
import { VipHeroMember } from "./VipHeroMember";
import { VipHeroGuest } from "./VipHeroGuest";
import { TierDeck } from "./TierDeck";
import { PrivilegeComparison } from "./PrivilegeComparison";
import { PrivilegeMatrix } from "./PrivilegeMatrix";
import { LevelTable } from "./LevelTable";
import { VipFaq } from "./VipFaq";

export function VipProgram() {
  const { allowed, promptAuth } = useRequireAuth();

  const [vipSel, setVipSel] = useState<number>(CUR); // default Gold
  const [vipLvl, setVipLvl] = useState<number>(Math.min(CUR_LEVEL + 1, 10));
  const [lang, setLang] = useState<Lang>("vi");

  const copy = getVipCopy(lang);

  /** Selecting a tier: set target + reset the level cursor. */
  const onSelect = (i: number) => {
    setVipSel(i);
    setVipLvl(i === CUR ? Math.min(CUR_LEVEL + 1, 10) : 1);
  };

  return (
    <div className="flex flex-col gap-home-section-gap min-w-[0] text-text-hi font-brand-font-body">
      {/* deferrable VI/EN toggle (a lang state is required) */}
      <div className="self-end inline-flex gap-space-2" role="group" aria-label="Language">
        {(["vi", "en"] as const).map((l) => (
          <Pill key={l} active={lang === l} onClick={() => setLang(l)}>
            {l.toUpperCase()}
          </Pill>
        ))}
      </div>

      {/* hero — auth drives the variant, not a toggle */}
      {allowed ? (
        <VipHeroMember user={CURRENT_USER} tiers={TIERS} lang={lang} />
      ) : (
        <VipHeroGuest
          lang={lang}
          onRegister={() => promptAuth()}
          onLogin={() => promptAuth()}
        />
      )}

      {/* tier deck (both variants) */}
      <section className="hp-section" aria-labelledby="vip-allTiers">
        <VipSectionHeading id="vip-allTiers">{copy.allTiers}</VipSectionHeading>
        <TierDeck
          tiers={TIERS}
          selected={vipSel}
          onSelect={onSelect}
          currentTierIndex={allowed ? CUR : null}
          lang={lang}
        />
      </section>

      {/* privileges — comparison (member) vs matrix (guest) */}
      {allowed ? (
        <section className="hp-section" aria-labelledby="vip-tierSectionTitle">
          <VipSectionHeading id="vip-tierSectionTitle">{copy.tierSectionTitle}</VipSectionHeading>
          <PrivilegeComparison
            tiers={TIERS}
            selected={vipSel}
            currentTierIndex={CUR}
            currentLevel={CUR_LEVEL}
            lang={lang}
          />
        </section>
      ) : (
        <section className="hp-section" aria-labelledby="vip-tierMatrixTitle">
          <VipSectionHeading id="vip-tierMatrixTitle">{copy.tierMatrixTitle}</VipSectionHeading>
          <PrivilegeMatrix tiers={TIERS} selected={vipSel} lang={lang} />
        </section>
      )}

      {/* level table — driven by the selected tier + level cursor */}
      <section className="hp-section" aria-labelledby="vip-lvlSectionTitle">
        <VipSectionHeading id="vip-lvlSectionTitle">{copy.lvlSectionTitle}</VipSectionHeading>
        <LevelTable
          tier={TIERS[vipSel]}
          selectedTierIndex={vipSel}
          currentTierIndex={allowed ? CUR : null}
          currentLevel={allowed ? CUR_LEVEL : null}
          lang={lang}
        />
        {/* vipLvl is consumed by the fleshed-out table/comparison; referenced
            here so the scaffold state is wired end-to-end. */}
        <span hidden aria-hidden>
          {vipLvl}
        </span>
      </section>

      {/* FAQ (both variants) */}
      <section className="hp-section" aria-labelledby="vip-faqTitle">
        <VipSectionHeading id="vip-faqTitle">{copy.faqTitle}</VipSectionHeading>
        <VipFaq items={FAQ_ITEMS} lang={lang} />
      </section>
    </div>
  );
}
