/* ============================================================================
 * Luxury VIP — VipHeroGuest. Badge + H1 + sub + two CTAs. NO stat
 * numbers. onRegister/onLogin surface the auth modal (wired by the parent).
 * The header's "Đăng ký" is the one filled gold action above the fold, so
 * the register CTA is the outlined ghost and login the quiet ghost.
 * ==========================================================================*/
import { getVipCopy, type Lang } from "@/lib/vip";
import { Badge, Button, Card } from "@/ui";

export function VipHeroGuest({
  lang,
  onRegister,
  onLogin,
}: {
  lang: Lang;
  onRegister: () => void;
  onLogin: () => void;
}) {
  const copy = getVipCopy(lang);

  return (
    <Card variant="vip" className="flex flex-col items-center text-center gap-space-3">
      <Badge tone="gold" variant="subtle" className="inline-flex items-center gap-space-1 tracking-[0.16em] uppercase">
        <span className="w-[10px] h-[10px] [background:var(--brand-accent)] [transform:rotate(45deg)]" aria-hidden />
        {copy.guestBadge}
      </Badge>
      <h1 className="vip-type-h1 tracking-[0.01em] text-text-hi max-w-[18ch] m-[0]">{copy.guestH1}</h1>
      <p className="text-text-mid text-t-body leading-lh-body max-w-[56ch] m-[0]">{copy.guestSub}</p>
      <div className="flex gap-space-3 flex-wrap justify-center mt-space-2 w-full max-900:[&>button]:flex-[1_1_auto]">
        <Button variant="ghost" className="hp-btn-ghost" onClick={onRegister}>
          {copy.ctaRegister}
        </Button>
        <Button variant="ghost" onClick={onLogin}>
          {copy.ctaLogin}
        </Button>
      </div>
    </Card>
  );
}
