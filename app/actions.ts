"use server";

import { revalidateTag } from "next/cache";
import { MENU_API_BASE_URL, matchesRestaurant, menuCacheTag } from "./api/menu";
import { isRestaurant, type Restaurant } from "./restaurant";
import type { MealResponse } from "./type/courses";

/**
 * 수동 갱신 버튼(Server Action) 결과. 클라이언트 버튼 상태 표시에 사용된다.
 */
export interface RefreshMenuResult {
    ok: boolean; // 요청/처리 자체가 성공했는지
    refreshed: boolean; // 선택한 식당의 저장 데이터를 확인했는지
    message: string; // 사용자에게 표시할 메시지
}

/**
 * 백엔드에서 최신 저장 데이터를 확인하고 프론트 데이터 캐시를 무효화한다.
 *
 * 크롤링 자체는 백엔드가 하지 않고 GitHub Actions 크론이 커밋으로 수행한다.
 * - POST {MENU_API_BASE_URL}/meal/refresh : 백엔드가 저장된 최신 데이터 반환
 * - revalidateTag(..., { expire: 0 }) : 캐시를 즉시 만료시킨다. 액션 완료 후
 *   자동으로 다시 렌더링되는 서버 컴포넌트(GetWeeklyLunch)가 stale 캐시를
 *   재사용하지 않고 반드시 백엔드에서 최신 커밋 데이터를 가져오도록 한다.
 *   (stale-while-revalidate 방지 - 수동 갱신은 즉시 반영이 필요)
 */
export async function refreshLunchMenu(restaurant: Restaurant): Promise<RefreshMenuResult> {
    if (!isRestaurant(restaurant)) {
        return { ok: false, refreshed: false, message: "식당을 선택해 주세요." };
    }
    try {
        const response = await fetch(`${MENU_API_BASE_URL}/meal/refresh?ps_db=${restaurant}`, {
            method: "POST",
            cache: "no-store",
        });

        // 성공/실패와 무관하게 수동 갱신 의도이므로 캐시를 만료시킨다
        revalidateTag(menuCacheTag(restaurant), { expire: 0 });

        if (!response.ok) {
            return {
                ok: false,
                refreshed: false,
                message: `갱신 요청 실패 (HTTP ${response.status}). 잠시 후 다시 시도해 주세요.`,
            };
        }

        const data: { refreshed?: boolean; data?: MealResponse } = await response.json();

        if (data?.refreshed && data.data && matchesRestaurant(data.data, restaurant)) {
            return {
                ok: true,
                refreshed: true,
                message: "최신 메뉴로 갱신되었습니다.",
            };
        }

        return {
            ok: true,
            refreshed: false,
            message: "선택한 식당의 식단을 아직 불러올 수 없습니다.",
        };
    } catch (error) {
        console.error("Failed to force refresh lunch menu:", error);
        return {
            ok: false,
            refreshed: false,
            message: "갱신 요청이 실패했습니다. 잠시 후 다시 시도해 주세요.",
        };
    }
}
