import { useNavigate } from "react-router-dom";
import useApi from "../../hooks/useApi.js";
import { getItemStatistics } from "../../services/staffService.js";
import { getScanCount } from "../../services/analyticsService.js";
import StatCard from "../../components/staff/StatCard.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorMessage from "../../components/common/ErrorMessage.jsx";

/**
 * StatisticsPage — built from addis_caf_statistics_of_items_detail
 * (success), _loading, and _error, plus the later
 * addis_digital_caf_menu (_15_) mockup that adds a second hero card:
 * "Total QR Scans", same bg-surface-container-lowest/hero-shadow/
 * secondary-accent treatment as "Total Menu Items", just a different
 * icon (qr_code_2) and unit ("Scans"). Reuses StatCard's existing
 * variant="hero" as-is — that markup already matches the new mockup's
 * card exactly — so this stays on the app's own dark/light theme tokens
 * instead of the mockup's one-off cream/amber palette.
 *
 * Backed by GET /analytics/scans (analyticsService.getScanCount), which
 * counts every row in the QrScan table — populated automatically by
 * session_middleware.js on each visit to /menu, no extra wiring needed.
 * Fetched as its own useApi call, separate from getItemStatistics, since
 * it's a genuinely different resource (analytics vs item counts) even
 * though both render on this one page.
 *
 * Category names/icons here are the REAL 5 categories from mock/menu.json
 * (Cake, Coffee, Food, Drinks, Others with their real icons), not the
 * mockup's placeholder "Coffee/Breakfast/Lunch/Dinner" set — same
 * mismatch already caught in AddItemPage's category dropdown and
 * staffService.js's file header. Counts are computed live from
 * items[]/categories[], not hardcoded.
 *
 * All 5 categories are shown, including ones with 0 items (Drinks,
 * Others, in current mock data) — see staffService.getItemStatistics's
 * comment for why that's a deliberate call, not an oversight, and how to
 * flip it if you want empty categories hidden to match the mockup
 * literally instead.
 */

function HeaderBar({ onBack }) {
  return (
    <header className="ambient-shadow fixed top-0 z-50 flex h-14 w-full items-center px-container-margin">
      <button
        type="button"
        aria-label="Back to Dashboard"
        onClick={onBack}
        className="-ml-2 mr-2 p-2 text-primary transition-transform active:scale-95"
      >
        <span className="material-symbols-outlined">arrow_back</span>
      </button>
      <h1 className="flex-1 truncate text-center pr-10 font-display text-headline-md font-semibold text-secondary">
        Addis Digital Café
      </h1>
    </header>
  );
}

function PageSkeleton() {
  return (
    <>
      <div className="mb-xs">
        <Skeleton className="mb-2 h-6 w-40" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="mt-sm space-y-xs">
        <Skeleton className="mb-xs h-4 w-24" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    </>
  );
}

function StatisticsPage() {
  const navigate = useNavigate();
  const goToDashboard = () => navigate("/staff/dashboard");

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useApi(getItemStatistics);
  const {
    data: scanCount,
    isLoading: scanLoading,
    error: scanError,
    refetch: refetchScans,
  } = useApi(getScanCount);

  const isLoading = statsLoading || scanLoading;
  const error = statsError || scanError;
  const refetch = () => {
    refetchStats();
    refetchScans();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderBar onBack={goToDashboard} />
        <main className="mx-auto flex max-w-lg flex-col gap-md px-container-margin pb-24 pt-20">
          <PageSkeleton />
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <HeaderBar onBack={goToDashboard} />
        <ErrorMessage
          icon="database_off"
          title="Unable to Load Statistics"
          message="We encountered an error while fetching your menu statistics. Please check your connection and try again."
          retryLabel="Retry"
          onRetry={refetch}
          secondaryLabel="Go Back"
          onSecondary={goToDashboard}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <HeaderBar onBack={goToDashboard} />

      <main className="mx-auto flex max-w-lg flex-col gap-md px-container-margin pt-20">
        <div className="mb-xs">
          <h2 className="font-display text-headline-sm text-primary">
            Statistics of Items
          </h2>
          <p className="mt-base text-body-md font-body-md text-on-surface-variant">
            Inventory overview
          </p>
        </div>

        <StatCard
          variant="hero"
          icon="inventory_2"
          label="Total Menu Items"
          value={stats.totalItems}
          unit="Items"
        />

        <StatCard
          variant="hero"
          icon="qr_code_2"
          label="Total QR Scans"
          value={scanCount}
          unit="Scans"
        />

        <div className="mt-sm flex flex-col gap-xs">
          <h3 className="mb-xs pl-1 text-label-lg font-label-lg uppercase tracking-wider text-outline">
            By Category
          </h3>
          {stats.byCategory.map(({ category, itemCount }) => (
            <StatCard
              key={category.id}
              variant="row"
              icon={category.icon}
              label={category.name}
              value={itemCount}
              unit="Items"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default StatisticsPage;
