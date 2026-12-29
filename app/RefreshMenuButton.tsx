"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { refreshLunchMenu } from "./actions";

import type { Restaurant } from "./restaurant";

type Status = "idle" | "success" | "error";

const STATUS_REVERT_MS = {
    success: 3000,
    error: 5000,
} as const;

export default function RefreshMenuButton({ restaurant }: { restaurant: Restaurant }) {
    const [isPending, startTransition] = useTransition();
    const [status, setStatus] = useState<Status>("idle");
    const [statusMessage, setStatusMessage] = useState("");
    const revertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // 언마운트 시 예약된 상태 복구 타이머 정리
    useEffect(() => {
        return () => {
            if (revertTimer.current) {
                clearTimeout(revertTimer.current);
            }
        };
    }, []);

    const handleRefresh = () => {
        if (isPending) {
            return;
        }

        startTransition(async () => {
            const result = await refreshLunchMenu(restaurant);
            const succeeded = result.ok && result.refreshed;

            setStatus(succeeded ? "success" : "error");
            setStatusMessage(result.message);

            if (revertTimer.current) {
                clearTimeout(revertTimer.current);
            }
            revertTimer.current = setTimeout(
                () => setStatus("idle"),
                succeeded ? STATUS_REVERT_MS.success : STATUS_REVERT_MS.error,
            );
        });
    };

    return (
        <div className="mt-4 flex flex-col items-center gap-2">
            <button
                onClick={handleRefresh}
                disabled={isPending}
                aria-label="선택한 식당 메뉴 새로고침"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/70 px-5 py-2.5 text-sm font-semibold text-neutral-800 shadow-sm backdrop-blur-xl transition-all hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
                ) : (
                    <RefreshCw className="h-4 w-4" />
                )}
                {isPending ? "서버에서 데이터 가져오는 중..." : "메뉴 새로고침"}
            </button>

            {isPending && (
                <p className="text-xs text-neutral-400">
                    서버에서 최신 데이터를 확인하는 중입니다
                </p>
            )}

            {!isPending && status !== "idle" && (
                <p
                    className={`text-xs font-medium ${
                        status === "success"
                            ? "text-emerald-600"
                            : "text-red-600"
                    }`}
                >
                    {statusMessage}
                </p>
            )}
        </div>
    );
}
