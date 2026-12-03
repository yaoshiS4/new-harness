/* ============================================================================
 * BankAccounts + CryptoAddresses — the member-menu money surfaces (钱包设置
 * "wallet settings"). Both are anchored sections in the member account area so
 * the rail's "Ngân hàng" / "Ví tiền ảo" tiles scroll to them.
 *
 *   BankAccounts   — Liên kết thẻ ngân hàng: each linked card shows bank, masked
 *                    number (masked at source), holder, and a Mặc định badge.
 *   CryptoAddresses— Địa chỉ ví: each address shows asset · network · masked
 *                    address + Mặc định badge.
 *
 * Truthful-only (§F): values are typed fixtures already masked at source; an
 * empty list renders an honest empty-state (never a fabricated card). Add/remove
 * are UI-only affordances (no BE) — "Thêm" surfaces an honest no-BE notice.
 * ==========================================================================*/

"use client";

import { useState } from "react";
import { vi } from "@/lib/i18n";
import type { BankCard, CryptoAddress } from "@/lib/types";
import { Badge, Button, Card, Icon } from "@/ui";

/* One linked item: a plain row in the section card, split by hairlines. */
const ROW =
  "flex items-start gap-space-3 py-space-3 border-t border-t-border first:border-t-0 first:pt-[0] last:pb-[0]";

function NoBackendNotice() {
  return (
    <p className="text-t-micro text-text-mid py-space-2 px-space-3 rounded-md [background:var(--tint)] border border-border" role="status">
      Đây là bản giao diện mẫu — chưa kết nối hệ thống.
    </p>
  );
}

export function BankAccounts({ cards }: { cards: BankCard[] }) {
  const [adding, setAdding] = useState(false);

  return (
    <section className="hp-section" id="ngan-hang" aria-label={vi.account.bankTitle}>
      <header className="hp-head flex-wrap">
        <Icon name="card" size={20} className="text-brand-accent-fg flex-[0_0_auto]" />
        <div className="flex flex-col gap-space-1 min-w-[0]">
          <h2 className="hp-head-title">{vi.account.bankTitle}</h2>
          <p className="text-t-micro text-text-mid">{vi.account.bankSubtitle}</p>
        </div>
        <div className="hp-head-actions">
          <Button variant="ghost" size="sm" icon="check" className="hp-btn-ghost" onClick={() => setAdding(true)}>
            {vi.account.bankAdd}
          </Button>
        </div>
      </header>

      <Card variant="default" className="flex flex-col gap-space-4">

        {cards.length === 0 ? (
          <p className="text-t-sm text-text-mid py-space-5 px-[0] text-center">{vi.account.bankEmpty}</p>
        ) : (
          <ul className="flex flex-col m-[0] p-[0] list-none">
            {cards.map((c) => (
              <li key={c.id} className={ROW}>
                <span className="flex-[0_0_auto] w-[40px] h-[40px] grid place-items-center rounded-md [background:var(--tint)] text-brand-accent-fg" aria-hidden="true">
                  <Icon name="card" size={22} />
                </span>
                <div className="flex flex-col gap-space-1 min-w-[0]">
                  <div className="flex items-center gap-space-2 flex-wrap">
                    <span className="text-t-body font-weight-semi text-text-hi">{c.bankName}</span>
                    {c.isDefault && (
                      <Badge tone="gold" variant="subtle">
                        {vi.account.default}
                      </Badge>
                    )}
                  </div>
                  <span className="text-t-sm font-brand-font-num text-text tracking-[0.04em] break-all">{c.maskedNumber}</span>
                  <span className="text-t-micro text-text-mid">
                    {vi.account.bankHolder}: {c.holderName}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        {adding && <NoBackendNotice />}
      </Card>
    </section>
  );
}

export function CryptoAddresses({ addresses }: { addresses: CryptoAddress[] }) {
  const [adding, setAdding] = useState(false);

  return (
    <section className="hp-section" id="vi-tien-ao" aria-label={vi.account.cryptoTitle}>
      <header className="hp-head flex-wrap">
        <Icon name="chip" size={20} className="text-brand-accent-fg flex-[0_0_auto]" />
        <div className="flex flex-col gap-space-1 min-w-[0]">
          <h2 className="hp-head-title">{vi.account.cryptoTitle}</h2>
          <p className="text-t-micro text-text-mid">{vi.account.cryptoSubtitle}</p>
        </div>
        <div className="hp-head-actions">
          <Button variant="ghost" size="sm" icon="check" className="hp-btn-ghost" onClick={() => setAdding(true)}>
            {vi.account.cryptoAdd}
          </Button>
        </div>
      </header>

      <Card variant="default" className="flex flex-col gap-space-4">

        {addresses.length === 0 ? (
          <p className="text-t-sm text-text-mid py-space-5 px-[0] text-center">{vi.account.cryptoEmpty}</p>
        ) : (
          <ul className="flex flex-col m-[0] p-[0] list-none">
            {addresses.map((a) => (
              <li key={a.id} className={ROW}>
                <span className="flex-[0_0_auto] w-[40px] h-[40px] grid place-items-center rounded-md [background:var(--tint)] text-brand-accent-fg" aria-hidden="true">
                  <Icon name="chip" size={22} />
                </span>
                <div className="flex flex-col gap-space-1 min-w-[0]">
                  <div className="flex items-center gap-space-2 flex-wrap">
                    <span className="text-t-body font-weight-semi text-text-hi">
                      {a.asset} · {a.network}
                    </span>
                    {a.isDefault && (
                      <Badge tone="gold" variant="subtle">
                        {vi.account.default}
                      </Badge>
                    )}
                  </div>
                  <span className="text-t-sm font-brand-font-num text-text tracking-[0.04em] break-all">{a.maskedAddress}</span>
                  <span className="text-t-micro text-text-mid">
                    {vi.account.cryptoNetwork}: {a.network}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        {adding && <NoBackendNotice />}
      </Card>
    </section>
  );
}
