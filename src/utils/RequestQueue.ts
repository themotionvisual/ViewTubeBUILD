export interface QueueOptions {
    concurrency?: number;
    delayMs?: number;
    maxRetries?: number;
}

type Task<T> = () => Promise<T>;

export class RequestQueue {
    private concurrency: number;
    private delayMs: number;
    private maxRetries: number;

    private activeCount = 0;
    private queue: Array<{
        task: Task<any>;
        resolve: (val: any) => void;
        reject: (err: any) => void;
        retries: number;
    }> = [];

    constructor(options: QueueOptions = {}) {
        this.concurrency = options.concurrency ?? 2;
        this.delayMs = options.delayMs ?? 300;
        this.maxRetries = options.maxRetries ?? 3;
    }

    public add<T>(task: Task<T>): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            this.queue.push({ task, resolve, reject, retries: 0 });
            this.processNext();
        });
    }

    private async processNext() {
        if (this.activeCount >= this.concurrency || this.queue.length === 0) {
            return;
        }

        const item = this.queue.shift();
        if (!item) return;

        this.activeCount++;

        try {
            const result = await item.task();
            item.resolve(result);
        } catch (error: any) {
            if (item.retries < this.maxRetries && this.isRetryable(error)) {
                console.warn(`[RequestQueue] Task failed, retrying (${item.retries + 1}/${this.maxRetries})...`);
                item.retries++;
                // Put it back at the front of the queue.
                this.queue.unshift(item);
            } else {
                item.reject(error);
            }
        } finally {
            this.activeCount--;
            // Enforce pacing delay before launching the next task.
            if (this.delayMs > 0) {
                setTimeout(() => this.processNext(), this.delayMs);
            } else {
                this.processNext();
            }
        }
    }

    private isRetryable(error: any): boolean {
        const status = Number(error?.status ?? error?.code);
        // A 429 is an explicit provider throttle/quota response. Retrying it
        // here multiplies requests across every caller and can create a retry
        // storm. Surface it to the feature boundary so it can show a quota state.
        if (status === 429) return false;
        if (status >= 500 && status <= 599) return true;

        const message = String(error?.message || "").toLowerCase();
        if (/quota|resource[_ ]exhausted|rate.?limit|too many requests|paid plan/.test(message)) {
            return false;
        }
        return false;
    }
}

// Export standard pre-configured queues.
export const ytApiQueue = new RequestQueue({ concurrency: 3, delayMs: 400 });
export const geminiQueue = new RequestQueue({ concurrency: 1, delayMs: 2000, maxRetries: 1 });
