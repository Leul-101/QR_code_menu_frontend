import { useNavigate } from "react-router-dom";

/**
 * DashboardPage — built from addis_caf_staff_dashboard_with_statistics
 * (success), _loading, and _home_error.
 *
 * WHY THERE ARE NO STAT CARDS HERE, even though the folder is named
 * "...with_statistics" and this project's own phase plan lists
 * "StatCard.jsx" right before "DashboardPage.jsx": I checked, not
 * assumed. The success mockup's "Secondary Stats Section (Bento style)"
 * is a literal empty div — `<div class="mt-lg grid grid-cols-2
 * gap-sm"></div>` — no children, no labels, no example numbers. The
 * loading mockup shows 3 nav-card skeletons and nothing resembling a
 * stat-card skeleton either. So "with statistics" describes the Statistics
 * of Items nav card added to this screen, not literal stat widgets on
 * Dashboard itself. Inventing stat cards here — what they'd measure, what
 * icon, what number — would be the same mistake already avoided
 * elsewhere in this project (invented UI with zero mockup backing).
 * StatCard.jsx exists and is used on StatisticsPage, where the mockup
 * actually shows real stat content.
 *
 * NO BACK BUTTON in the header, unlike every other staff page. Every
 * other page's TopAppBar back-arrow has an obvious destination (Menu
 * Management → Dashboard, Add Item → Menu Management, etc.). Dashboard is
 * the landing page staff reach right after login — there is nothing
 * upstream of it in this app to go back to. The raw export still has an
 * arrow_back button in its header (it's clearly the same shared header
 * template stamped across every staff screen), but wiring it to
 * navigate(-1) here could just as easily land back on /staff/login, which
 * isn't a real "back" destination for an authenticated user. Omitted
 * rather than wired to something that doesn't make sense.
 *
 * The error mockup's secondary "Go Back" button has the same problem —
 * there's no page to go back to from a failed Dashboard load. Moot here
 * anyway, since no error state was built at all (see below), but if one
 * gets added later, logout() is the only destination that actually makes
 * sense for that button, not navigate(-1).
 *
 * ONE THING I DID NOT BUILD, deliberately, not by oversight:
 * addis_caf_staff_dashboard_home_loading and _home_error both exist as
 * real mockups, but every nav card's icon/title/description/route on this
 * page is static — nothing here comes from an API call. There is no
 * useApi() on this page because there is nothing to fetch. Building a
 * skeleton and an error state for a request that doesn't exist would mean
 * either faking a network call with no purpose, or building dead code
 * that never renders. If you want strict visual parity anyway (e.g. a
 * brief skeleton flash on mount purely for consistency with every other
 * staff page), say so explicitly — that's a real, if unusual, ask, not
 * something to assume.
 */

const NAV_CARDS = [
  {
    icon: "restaurant_menu",
    title: "Current Menu Items",
    description: "View, edit, activate or delete existing foods and drinks.",
    to: "/staff/menu",
  },
  {
    icon: "add_circle",
    title: "Add New Item",
    description: "Create a new food or drink and add it to the menu.",
    to: "/staff/menu/add",
  },
  {
    icon: "category",
    title: "Add Category",
    description: "Create a new category to organize your food and drinks.",
    to: "/staff/categories/add",
  },
  {
    icon: "star",
    title: "Ratings & Comments",
    description: "View customer ratings and comments for every menu item.",
    to: "/staff/feedback",
  },
  {
    icon: "analytics",
    title: "Statistics of Items",
    description: "View detailed inventory overview, item counts, and performance metrics.",
    to: "/staff/statistics",
  },
];

function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="ambient-shadow fixed top-0 z-50 flex h-16 w-full items-center bg-surface px-container-margin">
        <h1 className="font-display text-headline-md font-bold text-secondary">
          Addis Digital Café
        </h1>
      </header>

      <main className="flex-1 px-container-margin pb-24 pt-[88px]">
        <section className="mb-lg">
          <h2 className="font-display text-display-lg text-primary">Welcome back</h2>
          <p className="text-body-lg font-body-lg text-on-surface-variant">
            Manage your menu and customer feedback efficiently.
          </p>
        </section>

        <div className="space-y-md">
          {NAV_CARDS.map((card) => (
            <button
              key={card.to}
              type="button"
              onClick={() => navigate(card.to)}
              className="ambient-shadow group flex w-full items-center gap-md rounded-xl bg-surface-container p-md text-left transition-all hover:bg-surface-container-high active:scale-[0.98]"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary-fixed text-secondary">
                <span className="material-symbols-outlined text-[28px]">
                  {card.icon}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-display text-headline-sm text-primary">
                  {card.title}
                </h3>
                <p className="mt-base text-body-md font-body-md text-on-surface-variant">
                  {card.description}
                </p>
              </div>
              <div className="text-secondary transition-transform group-hover:translate-x-1">
                <span className="material-symbols-outlined">arrow_forward</span>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}

export default DashboardPage;
