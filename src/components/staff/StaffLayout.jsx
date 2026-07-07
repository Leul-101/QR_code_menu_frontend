import { NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Spinner from "../common/Spinner.jsx";

/**
 * StaffLayout — REBUILT. The first version of this file (Phase 3, before
 * any staff mockup existed) invented a desktop sidebar + mobile hamburger
 * drawer with four nav links. Real mockups now exist
 * (addis_caf_staff_dashboard_with_statistics, addis_caf_menu_management_
 * high_fi, addis_caf_ratings_comments_restructured, addis_caf_statistics_
 * of_items_detail) and all of them agree: staff pages are mobile-first
 * like the customer app, not a desktop admin panel. Real structure is a
 * fixed BottomNavBar with exactly two items — Dashboard and Logout — plus
 * a per-page TopAppBar (back arrow + page title, sometimes a trailing
 * icon). Navigating to Menu Management / Add Item / Add Category /
 * Ratings / Statistics happens through cards ON the Dashboard page
 * itself, not through persistent nav links — there is no sidebar
 * anywhere in the real design. The old sidebar/drawer version is gone.
 *
 * Still combines two responsibilities, per how this phase was scoped:
 *   1. Route guard — unchanged in behavior from the first version.
 *   2. BottomNavBar chrome — this part IS consistent across every staff
 *      mockup seen so far, so it belongs here once, not duplicated on
 *      every Phase 4 page.
 *
 * Deliberately NOT built here: the per-page TopAppBar. Its title and
 * trailing action (e.g. a "more_vert" menu on Menu Management) differ
 * page to page, so — same reasoning as CategoryPage/ItemDetailPage each
 * owning their own header rather than forcing a one-size-fits-all shared
 * component — each Phase 4 page builds its own TopAppBar against its own
 * real mockup instead of this layout guessing a generic one now.
 *
 * The real mockups' static bottom nav always shows "Dashboard" as the
 * active/highlighted tab, even on screens that clearly aren't Dashboard
 * (e.g. Menu Management's export still marks Dashboard active). That's a
 * static-mockup artifact — each export is a frozen single state, so the
 * designer didn't bother varying it per screen. Reproducing that literally
 * in a real app would show "Dashboard" as active while looking at Ratings,
 * which is a genuine UX bug, not a faithful detail. Using NavLink's real
 * active-route matching instead.
 */
const BOTTOM_NAV_ITEMS = [
  { to: "/staff/dashboard", label: "Dashboard", icon: "dashboard" },
];

function StaffLayout() {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner size={32} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/staff/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-24">
        <Outlet />
      </main>

      {/* BottomNavBar — matches the real mockup exactly: fixed, two pill
          items, Dashboard + Logout, h-20. */}
      <nav className="ambient-shadow fixed bottom-0 z-50 flex h-20 w-full items-center justify-around bg-surface px-4 pb-2">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center rounded-full px-6 py-2 transition-all active:scale-90 ${
                isActive
                  ? "bg-secondary-container text-on-secondary-container"
                  : "text-on-surface-variant hover:bg-surface-container-high"
              }`
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="font-label-lg text-label-lg">{item.label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={logout}
          className="flex flex-col items-center justify-center rounded-full px-6 py-2 text-on-surface-variant transition-all hover:bg-surface-container-high active:scale-90"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="font-label-lg text-label-lg">Logout</span>
        </button>
      </nav>
    </div>
  );
}

export default StaffLayout;
