export default function Loading() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-10 text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            이번 주 식단
          </h1>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white p-12 text-center shadow-sm">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-neutral-200 border-t-neutral-800" />
          <h2 className="mt-6 text-lg font-bold text-neutral-800">
            메뉴를 불러오는 중입니다
          </h2>
          <p className="mt-2 text-sm text-neutral-500 max-w-md leading-relaxed">
            저장된 식단을 확인하고 있습니다.
          </p>
        </div>
      </main>
    </div>
  );
}
