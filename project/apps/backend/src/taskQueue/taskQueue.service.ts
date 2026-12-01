import { Injectable } from '@nestjs/common';

type QueuedTask = {
  run: () => Promise<void>;
};

export const TASK_QUEUE_MAX_PENDING = 30;
export const TASK_QUEUE_CONCURRENCY = 3;

@Injectable()
export class TaskQueueService {
  private readonly pendingTasks: QueuedTask[] = [];
  private readonly queueCapacityWaiters: Array<() => void> = [];
  private reservedQueueSlots = 0;
  private activeTaskCount = 0;

  run<T>(operation: () => T | Promise<T>): Promise<T> {
    return this.acquireQueueSlot().then(
      () =>
        new Promise<T>((resolve, reject) => {
          this.reservedQueueSlots -= 1;
          this.pendingTasks.push({
            run: async () => {
              try {
                resolve(await operation());
              } catch (error) {
                reject(error);
              }
            },
          });
          this.startAvailableTasks();
        }),
    );
  }

  private acquireQueueSlot(): Promise<void> {
    if (
      this.pendingTasks.length + this.reservedQueueSlots <
      TASK_QUEUE_MAX_PENDING
    ) {
      this.reservedQueueSlots += 1;
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.queueCapacityWaiters.push(resolve);
    });
  }

  private startAvailableTasks(): void {
    while (
      this.activeTaskCount < TASK_QUEUE_CONCURRENCY &&
      this.pendingTasks.length > 0
    ) {
      const task = this.pendingTasks.shift();
      if (!task) continue;

      this.releaseQueueSlot();
      this.activeTaskCount += 1;
      void task.run().finally(() => {
        this.activeTaskCount -= 1;
        this.startAvailableTasks();
      });
    }
  }

  private releaseQueueSlot(): void {
    const resolve = this.queueCapacityWaiters.shift();
    if (!resolve) return;

    this.reservedQueueSlots += 1;
    resolve();
  }
}
