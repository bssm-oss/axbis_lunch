"use server";

import { revalidateTag } from "next/cache";
import { MENU_API_BASE_URL } from "./api/menu";

/**
 * 수동 갱신 버튼(Server Action) 결과. 클라이언트 버튼 상태 표시에 사용된다.
 */
export interface RefreshMenuResult {
    ok: boolean; // 요청/처리 자체가 성공했는지
    refreshed: boolean; // 백엔드 강제 크롤링이 성공했는지
    message: string; // 사용자에게 표시할 메시지
}

/**
 * 백엔드에 강제 크롤링을 요청하고 프론트 데이터 캐시를 무효화한다.
 *
 * - POST {MENU_API_BASE_URL}/meal/refresh : 신선도 조건 없이 강제 크롤링
 *   (크롤링 실패 시에도 백엔드가 기존 데이터를 반환하므로 화면이 비지 않는다)
 * - revalidateTag(..., { expire: 0 }) : 캐시를 즉시 만료시킨다. 액션 완료 후
 *   자동으로 다시 렌더링되는 서버 컴포넌트(GetWeeklyLunch)가 stale 캐시를
 *   재사용하지 않고 반드시 백엔드에서 최신 데이터를 가져오도록 한다.
 *   (stale-while-revalidate 방지 - 수동 갱신은 즉시 반영이 필요)
 */
export async function refreshLunchMenu(): Promise<RefreshMenuResult> {
    try {
        const response = await fetch(`${MENU_API_BASE_URL}/meal/refresh`, {
            method: "POST",
            cache: "no-store",
        });

        // 성공/실패와 무관하게 수동 갱신 의도이므로 캐시를 만료시킨다
        revalidateTag("lunch-menu", { expire: 0 });

        if (!response.ok) {
            return {
                ok: false,
                refreshed: false,
                message: `갱신 요청 실패 (HTTP ${response.status}). 잠시 후 다시 시도해 주세요.`,
            };
        }

        const data: { refreshed?: boolean } = await response.json();

        if (data?.refreshed) {
            return {
                ok: true,
                refreshed: true,
                message: "최신 메뉴로 갱신되었습니다.",
            };
        }

        return {
            ok: true,
            refreshed: false,
            message: "서버 크롤링에 실패했습니다. 기존 메뉴를 유지합니다.",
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
