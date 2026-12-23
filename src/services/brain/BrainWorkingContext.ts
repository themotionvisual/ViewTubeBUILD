export interface WorkingContext {
 channelId: string | null
 projectId: string | null
 videoId: string | null
 dateRange: string | null
}

export interface WorkingContextLock {
 locked: boolean
 context: WorkingContext
}

export type WorkingContextField = keyof WorkingContext

export interface ResolvedWorkingContext {
 effective: WorkingContext
 locked: boolean
 /** Fields where the live surface now points somewhere other than the lock. */
 drift: WorkingContextField[]
}

const FIELDS: WorkingContextField[] = ["channelId", "projectId", "videoId", "dateRange"]

/** A lock needs a channel; without one the context stays unlocked. */
export const lockWorkingContext = (context: WorkingContext): WorkingContextLock =>
 context.channelId ? { locked: true, context: { ...context } } : { locked: false, context: { ...context } }

export const unlockWorkingContext = (lock: WorkingContextLock): WorkingContextLock => ({ ...lock, locked: false })

/**
 * While locked the Brain keeps the locked scope and reports drift instead of
 * silently following the page. A live field that is empty is not drift.
 */
export const resolveWorkingContext = (
 live: WorkingContext,
 lock: WorkingContextLock | null,
): ResolvedWorkingContext => {
 if (!lock?.locked) return { effective: { ...live }, locked: false, drift: [] }
 const drift = FIELDS.filter((field) => live[field] !== null && live[field] !== lock.context[field])
 return { effective: { ...lock.context }, locked: true, drift }
}
