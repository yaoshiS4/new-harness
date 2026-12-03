/* Home chrome barrel: the header, footer, dock, banner and tab bar of every
 * route, their active state, and the store a page fills with its overrides. */

export { HomeChrome, type ChromeBase, type HomeChromeProps } from "./HomeChrome";
export { HomeChromeData, type HomeChromeDataProps } from "./HomeChromeData";
export { chromeStore, type HomeChromeOverrides, type HomeChromeState } from "./chromeStore";
export { activeTab, isActiveHref, type TabId } from "./active";
export { HomeHeader, type HomeHeaderProps } from "./HomeHeader";
export { WalletPopover, type HomeWalletView, type WalletPopoverProps } from "./WalletPopover";
export { HomeAppBanner } from "./HomeAppBanner";
export { HomeFooter } from "./HomeFooter";
export { HomeDock, type HomeDockProps } from "./HomeDock";
export { HomeTabBar } from "./HomeTabBar";
export { useDisclosure, type Disclosure } from "./useDisclosure";
export { useEnvelopeStale } from "./useEnvelopeStale";
export { ChromeGlyph, type ChromeGlyphName, type ChromeGlyphProps } from "./icons";
