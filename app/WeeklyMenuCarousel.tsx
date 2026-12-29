"use client";

import { useEffect, useRef, useState } from "react";

import type { DayMenu } from "./type/courses";

interface WeeklyMenuCarouselProps {
    weeklyData: DayMenu[];
    period?: string;
    isStale?: boolean;
}

// 코스별 불릿 색상 (단색, 장식 없이 구분용)
const COURSE_DOTS: Record<string, string> = {
    "A코스": "bg-amber-500",
    "B코스": "bg-sky-500",
    "공통": "bg-emerald-500",
};

const FALLBACK_DOT = "bg-neutral-400";

const COURSE_ORDER = ["A코스", "B코스", "공통"];

export default function WeeklyMenuCarousel({
    weeklyData,
    period,
    isStale,
}: WeeklyMenuCarouselProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // 초기 활성 탭: 오늘 날짜 (state 초깃값으로 설정해 effect에서 setState 불필요)
    const todayIndex = weeklyData.findIndex((item) => item.isToday);
    const [activeIndex, setActiveIndex] = useState(() =>
        todayIndex !== -1 ? todayIndex : 0,
    );

    const scrollToIndex = (index: number) => {
        setActiveIndex(index);
        if (scrollRef.current) {
            const cardWidth = scrollRef.current.clientWidth;
            scrollRef.current.scrollTo({
                left: cardWidth * index,
                behavior: "smooth",
            });
        }
    };

    // 마운트/데이터 갱신 시 오늘 날짜 카드로 즉시 정렬 (DOM 스크롤만 수행)
    useEffect(() => {
        if (todayIndex === -1) {
            return;
        }
        const el = scrollRef.current;
        if (!el) {
            return;
        }
        el.scrollTo({ left: el.clientWidth * todayIndex });
    }, [todayIndex]);

    const handleScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            const newIndex = Math.round(scrollLeft / clientWidth);
            setActiveIndex(
                (prev) =>
                    newIndex !== prev &&
                    newIndex >= 0 &&
                    newIndex < weeklyData.length
                        ? newIndex
                        : prev,
            );
        }
    };

    // 코스 표시 순서: A코스 → B코스 → 공통 → 그 외
    const courseEntries = (data: DayMenu): Array<[string, string[]]> => {
        const courses = data.courses as Record<string, string[] | undefined>;
        const ordered = COURSE_ORDER.filter(
            (name) => courses[name] && courses[name].length > 0,
        ).map((name) => [name, courses[name]!] as [string, string[]]);
        const extra = Object.entries(courses)
            .filter(
                ([name, items]) =>
                    !COURSE_ORDER.includes(name) &&
                    items &&
                    items.length > 0,
            )
            .map(([name, items]) => [name, items as string[]] as [string, string[]]);
        return [...ordered, ...extra];
    };

    return (
        <div className="space-y-6">
            {/* 메뉴 기간 배지 */}
            {period && (
                <div className="flex justify-center">
                    <span className="rounded-full border border-neutral-200 bg-white/70 px-3.5 py-1 text-xs font-medium text-neutral-500 backdrop-blur-xl">
                        {period} 메뉴{isStale ? " · 이전 식단" : ""}
                    </span>
                </div>
            )}

            {/* 요일 선택 상단 탭 */}
            <div className="flex justify-center gap-2 overflow-x-auto py-1 scrollbar-hide">
                {weeklyData.map((data, index) => (
                    <button
                        key={index}
                        onClick={() => scrollToIndex(index)}
                        className={`flex shrink-0 flex-col items-center rounded-2xl px-4 py-2.5 backdrop-blur-xl transition-all ${
                            activeIndex === index
                                ? "bg-neutral-900 text-white shadow-md"
                                : "border border-neutral-200 bg-white/70 text-neutral-500 hover:bg-white hover:text-neutral-800"
                        }`}
                    >
                        <span
                            className={`text-[11px] ${
                                activeIndex === index
                                    ? "text-neutral-400"
                                    : "text-neutral-400"
                            }`}
                        >
                            {data.date}
                        </span>
                        <span className="text-sm font-bold">{data.day}</span>
                    </button>
                ))}
            </div>

            {/* 카드 스와이프 컨테이너 */}
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth scrollbar-hide gap-4"
                style={{ scrollSnapType: "x mandatory" }}
            >
                {weeklyData.map((data, index) => {
                    const isActive = activeIndex === index;
                    const isToday = !!data.isToday;
                    const entries = courseEntries(data);

                    return (
                        <div
                            key={index}
                            className="w-full flex-shrink-0 snap-center"
                        >
                            <div
                                className={`rounded-3xl border bg-white/70 p-6 shadow-sm backdrop-blur-xl transition-all duration-300 sm:p-8 ${
                                    isToday
                                        ? "border-neutral-900/25 bg-white/90"
                                        : "border-neutral-200"
                                } ${isActive ? "opacity-100" : "opacity-60"}`}
                            >
                                {/* 카드 헤더 */}
                                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <h2 className="text-xl font-bold text-neutral-900">
                                            {data.day}요일{" "}
                                            <span className="text-sm font-normal text-neutral-500">
                                                ({data.date})
                                            </span>
                                        </h2>
                                        {isToday && (
                                            <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                                오늘
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs tabular-nums text-neutral-400">
                                        {index + 1} / {weeklyData.length}
                                    </span>
                                </div>

                                {/* 식단 코스 목록 */}
                                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                                    {entries.length === 0 && (
                                        <p className="text-sm text-neutral-500">이 날짜에 등록된 메뉴가 없습니다.</p>
                                    )}
                                    {entries.map(
                                        ([courseName, items], courseIdx) => (
                                            <div
                                                key={courseName}
                                                className={`rounded-2xl bg-neutral-50/80 p-4 ring-1 ring-neutral-200/70 ${
                                                    courseName === "공통"
                                                        ? "md:col-span-2"
                                                        : ""
                                                }`}
                                            >
                                                <div className="mb-3 flex items-center gap-2">
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            COURSE_DOTS[
                                                                courseName
                                                            ] ?? FALLBACK_DOT
                                                        }`}
                                                    />
                                                    <h3 className="text-sm font-bold text-neutral-800">
                                                        {courseName}
                                                    </h3>
                                                </div>
                                                <ul className="space-y-2 text-[15px] text-neutral-700">
                                                    {items.map(
                                                        (item, idx) => (
                                                            <li
                                                                key={idx}
                                                                className="animate-fade-up flex items-center"
                                                                style={{
                                                                    animationDelay: `${
                                                                        courseIdx *
                                                                            80 +
                                                                        idx *
                                                                            45
                                                                    }ms`,
                                                                }}
                                                            >
                                                                <span className="mr-3 h-px w-3 shrink-0 bg-neutral-300" />
                                                                {item}
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
