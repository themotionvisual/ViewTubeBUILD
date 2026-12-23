export const NOTIFICATION_BUDGET_WINDOW_MS = 24 * 60 * 60 * 1_000
export const DEFAULT_NOTIFICATION_LIMIT_PER_WINDOW = 3

export type PublishNotificationPreference = "enabled" | "disabled" | "unknown"
export type NotificationBudgetStatus = "eligible" | "over-budget" | "intentionally-silent" | "unknown"

export type ScheduledNotification = {
 id: string
 scheduledAt: string | number | Date
 notificationPreference?: PublishNotificationPreference
}

export type NotificationBudgetResult = {
 id: string
 scheduledAt: string | number | Date
 notificationPreference: PublishNotificationPreference
 status: NotificationBudgetStatus
}

/**
 * Evaluates a planning heuristic for YouTube publish notifications.
 *
 * This is advisory only: it does not toggle a publish setting or guarantee
 * YouTube delivery behavior. Only explicitly enabled notifications with valid
 * timestamps are counted. Unknown preferences remain unknown rather than
 * being treated as enabled or silently disabled.
 */
export const evaluateNotificationBudget = (
 events: ReadonlyArray<ScheduledNotification>,
 limit = DEFAULT_NOTIFICATION_LIMIT_PER_WINDOW,
): NotificationBudgetResult[] => {
 const safeLimit = Number.isFinite(limit)
  ? Math.max(0, Math.floor(limit))
  : DEFAULT_NOTIFICATION_LIMIT_PER_WINDOW

 const results: NotificationBudgetResult[] = events.map((event) => ({
  id: event.id,
  scheduledAt: event.scheduledAt,
  notificationPreference: event.notificationPreference ?? "unknown",
  status: "unknown",
 }))

 const timestampFor = (value: string | number | Date) => {
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime()
  return Number.isFinite(timestamp) ? timestamp : null
 }

 const ordered = events
  .map((event, index) => ({ event, index, timestamp: timestampFor(event.scheduledAt) }))
  .sort((a, b) => {
   if (a.timestamp === null) return b.timestamp === null ? a.index - b.index : 1
   if (b.timestamp === null) return -1
   return a.timestamp - b.timestamp || a.index - b.index
  })

 const eligibleTimestamps: number[] = []

 for (const item of ordered) {
  const preference = item.event.notificationPreference ?? "unknown"

  if (preference === "disabled") {
   results[item.index].status = "intentionally-silent"
   continue
  }

  if (preference !== "enabled" || item.timestamp === null) {
   results[item.index].status = "unknown"
   continue
  }

  while (
   eligibleTimestamps.length > 0 &&
   item.timestamp - eligibleTimestamps[0] >= NOTIFICATION_BUDGET_WINDOW_MS
  ) {
   eligibleTimestamps.shift()
  }

  if (eligibleTimestamps.length >= safeLimit) {
   results[item.index].status = "over-budget"
   continue
  }

  eligibleTimestamps.push(item.timestamp)
  results[item.index].status = "eligible"
 }

 return results
}
