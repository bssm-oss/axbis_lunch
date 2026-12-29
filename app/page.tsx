import Link from "next/link";
import { isRestaurant, restaurants, type Restaurant } from "./restaurant";
import { Suspense } from "react";
import { GetWeeklyLunch } from "./api/menu";
import WeeklyMenuCarousel from "./WeeklyMenuCarousel";
import RefreshMenuButton from "./RefreshMenuButton";
import AxbisLogo from "./icons/AxbisLogo";

export const dynamic = "force-dynamic";

// 수동 갱신 Server Action이 백엔드 응답을 기다리므로 여유 있게 상향
export const maxDuration = 60;

function MenuLoadingFallback() {
  return (
    <div className="animate-fade-up rounded-3xl border border-neutral-200 bg-white/70 p-12 text-center shadow-sm backdrop-blur-xl">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-700" />
      <h2 className="mt-6 text-lg font-bold text-neutral-800">
        주간 메뉴를 불러오는 중입니다
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
        선택한 식당의 식단을 확인하고 있습니다.
      </p>
    </div>
  );
}

/** 백엔드에 메뉴 데이터가 없을 때 (크롤링 실패, 신규 주간 대기 등) */
function MenuEmptyState() {
  return (
    <div className="animate-fade-up rounded-3xl border border-neutral-200 bg-white/70 p-12 text-center shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-4xl">
        🍱
      </div>
      <h2 className="mt-6 text-lg font-bold text-neutral-800">
        선택한 식당의 식단을 불러올 수 없습니다
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
        잠시 후 메뉴를 새로고침해 주세요.
      </p>
    </div>
  );
}

async function MenuList({ restaurant }: { restaurant: Restaurant }) {
  const { days, period, isStale } = await GetWeeklyLunch(restaurant);

  if (days.length === 0) {
    return <MenuEmptyState />;
  }

  return <WeeklyMenuCarousel weeklyData={days} period={period} isStale={isStale} />;
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const { ps_db } = await searchParams;
  const restaurant = isRestaurant(ps_db) ? ps_db : "b7";
  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-10 text-center">
          <AxbisLogo className="mx-auto h-7 w-auto text-neutral-900" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            이번 주 식단
          </h1>
          <nav aria-label="식당 선택" className="mx-auto mt-5 inline-flex gap-1 rounded-full border border-neutral-200 bg-white/70 p-1">
            {restaurants.map(({ id, name }) => (
              <Link
                key={id}
                href={id === "b7" ? "/" : `/?ps_db=${id}`}
                aria-current={restaurant === id ? "page" : undefined}
                scroll={false}
                prefetch={false}
                className={`rounded-full px-6 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${restaurant === id ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"}`}
              >
                {name}
              </Link>
            ))}
          </nav>
          <RefreshMenuButton key={restaurant} restaurant={restaurant} />
        </div>

        <Suspense key={restaurant} fallback={<MenuLoadingFallback />}>
          <MenuList restaurant={restaurant} />
        </Suspense>
      </main>
    </div>
  );
}
