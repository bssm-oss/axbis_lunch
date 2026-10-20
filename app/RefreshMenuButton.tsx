"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { refreshLunchMenu } from "./actions";

type Status = "idle" | "success" | "error";

const STATUS_REVERT_MS = {
    success: 3000,
    error: 5000,
} as const;

export default function RefreshMenuButton() {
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
            const result = await refreshLunchMenu();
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
                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-neutral-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <RefreshCw className="h-4 w-4" />
                )}
                {isPending ? "서버에서 데이터 가져오는 중..." : "메뉴 새로고침"}
            </button>

            {isPending && (
                <p className="text-xs text-neutral-400">
                    이미지 분석이 포함되어 최대 1분까지 걸릴 수 있습니다
                </p>
            )}

            {!isPending && status !== "idle" && (
                <p
                    className={`text-xs font-medium ${
                        status === "success" ? "text-emerald-600" : "text-red-600"
                    }`}
                >
                    {statusMessage}
                </p>
            )}
        </div>
    );
}
