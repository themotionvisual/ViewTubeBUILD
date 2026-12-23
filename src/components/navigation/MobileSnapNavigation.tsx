import React from "react";
import {
  ArrowLeft,
  CreditCard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { getNavPaletteColor } from "../../styles/toolboxPalette";
import { NavIcon } from "./navIcons";
import { PRIMARY_NAV_ITEMS } from "./navigationContract";
import { APPLICATION_MENU_DESTINATIONS, type ApplicationMenuDestination } from "./applicationMenuContract";
import { StudioSnapAccordion, type StudioSnapAccordionItem } from "../../studio-ui/primitives/StudioSnapAccordion";
import "./mobile-snap-navigation.css";

const GREEN = "#3FEE56";
const YELLOW = "#FFDA47";
const PURPLE = "#A467F4";
const ROSE = "#FA618A";

const ACCOUNT_ICONS: Record<string, React.ReactNode> = {
  account: <UserRound aria-hidden="true" />,
  billing: <CreditCard aria-hidden="true" />,
  settings: <Settings aria-hidden="true" />,
  privacy: <ShieldCheck aria-hidden="true" />,
  integrations: <Sparkles aria-hidden="true" />,
};

export interface MobileSnapNavigationProps {
  /** Current route pathname, used for the current-page marker and the page section match. */
  pathname: string;
  onNavigate: (path: string) => void;
  onOpenMenu: () => void;
  menuOpen: boolean;
  /** Leading identity cell. Defaults to a compact ViewTube wordmark. */
  logo?: React.ReactNode;
  /** Avatar or initials for the profile section. */
  profile?: React.ReactNode;
  /** Account-group destinations for the account view; defaults to the application-menu contract. */
  accountDestinations?: readonly ApplicationMenuDestination[];
  onOpenGeminiSettings?: () => void;
  onSignOut?: () => void;
  /** Signals intent so the destination chunk can load before the tap lands. */
  onPrefetch?: (path: string) => void;
  /** Reports view changes so the shell can keep the bar revealed while the account view is open. */
  onViewChange?: (view: MobileSnapNavigationView) => void;
}

export type MobileSnapNavigationView = "primary" | "account";

type BarView = MobileSnapNavigationView;

const pageLabelFor = (item: (typeof PRIMARY_NAV_ITEMS)[number]) => item.label;

const activePageIndex = (pathname: string): number =>
  PRIMARY_NAV_ITEMS.findIndex((item) => item.path === pathname);

const pageItems = (onNavigate: (path: string) => void): StudioSnapAccordionItem[] =>
  PRIMARY_NAV_ITEMS.map((item) => ({
    id: item.id,
    accessibleLabel: pageLabelFor(item),
    label: pageLabelFor(item),
    color: getNavPaletteColor(item.paletteIndex),
    pairColor: getNavPaletteColor(item.paletteIndex + 1),
    icon: <NavIcon id={item.iconId} size={24} weight="fill" />,
    onActivate: () => onNavigate(item.path),
  }));

const accountItems = (
  pathname: string,
  destinations: readonly ApplicationMenuDestination[],
  handlers: {
    onNavigate: (path: string) => void;
    onBack: () => void;
    onOpenGeminiSettings?: () => void;
    onSignOut?: () => void;
  },
): StudioSnapAccordionItem[] => {
  const items: StudioSnapAccordionItem[] = [
    {
      id: "back",
      accessibleLabel: "Back to pages",
      label: "Back",
      color: YELLOW,
      pairColor: YELLOW,
      icon: <ArrowLeft aria-hidden="true" />,
      onActivate: handlers.onBack,
    },
  ];

  for (const destination of destinations) {
    if (destination.group !== "account") continue;
    const isAction = destination.action === "gemini-settings";
    if (!destination.path && !isAction) continue;
    items.push({
      id: `account-${destination.id}`,
      accessibleLabel: destination.label,
      label: destination.label,
      color: YELLOW,
      pairColor: YELLOW,
      icon: ACCOUNT_ICONS[destination.icon] ?? <UserRound aria-hidden="true" />,
      onActivate: isAction
        ? handlers.onOpenGeminiSettings
        : () => handlers.onNavigate(destination.path as string),
    });
  }

  if (handlers.onSignOut) {
    items.push({
      id: "sign-out",
      accessibleLabel: "Sign out",
      label: "Sign out",
      color: ROSE,
      pairColor: ROSE,
      icon: <LogOut aria-hidden="true" />,
      onActivate: handlers.onSignOut,
    });
  }

  return items;
};

/**
 * Compact mobile top navigation built on StudioSnapAccordion.
 *
 * Browsing and navigating are separate gestures: drag, swipe, wheel, and hover move the open section only, and a
 * single click, tap, or Enter navigates. The profile section slides the bar to an account view rather than opening
 * a panel, and the menu section opens the existing vertical drawer.
 */
export function MobileSnapNavigation({
  pathname,
  onNavigate,
  onOpenMenu,
  menuOpen,
  logo,
  profile,
  accountDestinations = APPLICATION_MENU_DESTINATIONS,
  onOpenGeminiSettings,
  onSignOut,
  onPrefetch,
  onViewChange,
}: MobileSnapNavigationProps) {
  const [view, setView] = React.useState<BarView>("primary");
  const currentIndex = activePageIndex(pathname);
  // The open page section follows the route: a drawer link or deep link should reveal its own page, not whatever
  // was open when the bar mounted.
  const [openIndex, setOpenIndex] = React.useState(currentIndex >= 0 ? currentIndex : 0);

  React.useEffect(() => {
    setView("primary");
    const next = activePageIndex(pathname);
    if (next >= 0) setOpenIndex(next);
  }, [pathname]);

  React.useEffect(() => {
    onViewChange?.(view);
  }, [onViewChange, view]);

  const pages = React.useMemo(() => pageItems(onNavigate), [onNavigate]);

  const accounts = React.useMemo(
    () =>
      accountItems(pathname, accountDestinations, {
        onNavigate,
        onBack: () => setView("primary"),
        onOpenGeminiSettings,
        onSignOut,
      }),
    [accountDestinations, onNavigate, onOpenGeminiSettings, onSignOut, pathname],
  );

  const accountCurrentIndex = accounts.findIndex((item) => {
    if (!item.id.startsWith("account-")) return false;
    const destination = accountDestinations.find((entry) => `account-${entry.id}` === item.id);
    return Boolean(destination?.path && destination.path === pathname);
  });

  const handleOpenChange = React.useCallback(
    (index: number) => {
      setOpenIndex(index);
      const path = PRIMARY_NAV_ITEMS[index]?.path;
      if (path) onPrefetch?.(path);
    },
    [onPrefetch],
  );

  return (
    <div
      className="vt-mobile-snap"
      data-mobile-snap-nav="true"
      data-view={view}
      data-menu-open={menuOpen ? "true" : "false"}
    >
      <div className="vt-mobile-snap__bar">
        <div className="vt-mobile-snap__logo">
          {logo ?? (
            <button type="button" onClick={() => onNavigate("/")} aria-label="Go to Dashboard">
              <span>View</span>
              <span>Tube</span>
            </button>
          )}
        </div>
        <div className="vt-mobile-snap__pages">
          <StudioSnapAccordion
            items={pages}
            accessibleLabel="Primary navigation"
            sizeVariant="compact"
            variant="saturated"
            motion="glide"
            arrows="none"
            fullBleed
            touchActivation="reveal"
            currentIndex={currentIndex >= 0 ? currentIndex : undefined}
            openIndex={openIndex}
            openOnHover
            onOpenIndexChange={handleOpenChange}
          />
        </div>
        <button
          type="button"
          className="vt-mobile-snap__action vt-mobile-snap__action--menu"
          onClick={onOpenMenu}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="vt-mobile-navigation-drawer"
          style={{ background: GREEN }}
        >
          <Menu aria-hidden="true" size={18} strokeWidth={3} />
        </button>
        <button
          type="button"
          className="vt-mobile-snap__action vt-mobile-snap__action--profile"
          onClick={() => setView((current) => (current === "account" ? "primary" : "account"))}
          aria-label="Account navigation"
          aria-expanded={view === "account"}
          style={{ background: PURPLE }}
        >
          {profile ?? <UserRound aria-hidden="true" size={18} />}
        </button>
      </div>
      <div className="vt-mobile-snap__account" aria-hidden={view === "account" ? undefined : "true"}>
        <StudioSnapAccordion
          items={accounts}
          accessibleLabel="Account navigation"
          sizeVariant="compact"
          variant="saturated"
          motion="glide"
          arrows="none"
          fullBleed
          defaultOpenIndex={0}
          currentIndex={accountCurrentIndex >= 0 ? accountCurrentIndex : undefined}
          openOnHover
        />
      </div>
    </div>
  );
}

export default MobileSnapNavigation;
