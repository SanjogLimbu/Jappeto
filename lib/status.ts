// Shared by the API and the dashboard, so it must not import server-only code.
export const finishedStatuses = ["COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"]

export function isFinished(status: string) {
    return finishedStatuses.includes(status)
}
