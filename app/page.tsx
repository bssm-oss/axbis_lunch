import { Suspense } from "react";
import { GetWeeklyLunch } from "./api/menu";
import WeeklyMenuCarousel from "./WeeklyMenuCarousel";
import RefreshMenuButton from "./RefreshMenuButton";
import AxbisLogo from "./icons/AxbisLogo";

export const dynamic = "force-dynamic";

// 수동 갱신 버튼의 Server Action이 백엔드 크롤링(최대 60초)을 기다리므로 타임아웃 상향
export const maxDuration = 60;

function MenuLoadingFallback() {
  return (
    <div className="animate-fade-up rounded-3xl border border-neutral-200 bg-white/70 p-12 text-center shadow-sm backdrop-blur-xl">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-700" />
      <h2 className="mt-6 text-lg font-bold text-neutral-800">
        주간 메뉴를 불러오는 중입니다
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
        이미지 분석 및 데이터 조회를 수행하고 있습니다. 잠시만 기다려 주세요.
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
        아직 이번 주 메뉴가 등록되지 않았습니다
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
        서버에 메뉴 데이터가 없습니다. 아래 버튼으로 강제 갱신을 시도해 보세요.
      </p>
      <RefreshMenuButton />
    </div>
  );
}

async function MenuList() {
  // GetWeeklyLunch()가 { days, period, postDate } 구조를 반환한다
  const { days, period } = await GetWeeklyLunch();

  if (days.length === 0) {
    return <MenuEmptyState />;
  }

  return <WeeklyMenuCarousel weeklyData={days} period={period} />;
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-10 text-center">
          <AxbisLogo className="mx-auto h-7 w-auto text-neutral-900" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            이번 주 점심 메뉴
          </h1>
          <RefreshMenuButton />
        </div>

        <Suspense fallback={<MenuLoadingFallback />}>
          <MenuList />
        </Suspense>
      </main>
    </div>
  );
}
