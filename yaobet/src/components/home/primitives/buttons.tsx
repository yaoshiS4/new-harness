/* ============================================================================
 * Home buttons — the two the shared Button does not give
 * ----------------------------------------------------------------------------
 * The gold primary is `Button variant="gold"` from "@/ui", used as it is.
 * `GhostButton` is the shared ghost with the outlined look of the home page.
 * `IconButton` is a round, icon-only control: its visual size is 44, 40 or 32
 * and its hit area is always at least 44 × 44. It needs an accessible name.
 * ==========================================================================*/

import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { Button, type ButtonProps } from "@/ui";

export type GhostButtonProps = Omit<ButtonProps, "variant">;

export function GhostButton({ className, ...rest }: GhostButtonProps) {
  return (
    <Button
      {...rest}
      variant="ghost"
      className={["hp-btn-ghost", className].filter(Boolean).join(" ")}
    />
  );
}

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> {
  /** accessible name; the icon is decoration */
  label: string;
  /** visual diameter in px; the hit area stays at least 44 */
  size?: 44 | 40 | 32;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

export function IconButton({
  label,
  size = 44,
  type = "button",
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      data-size={size}
      className={["hp-icon-btn", className].filter(Boolean).join(" ")}
    >
      {children}
    </button>
  );
}
