import { Injectable, Logger } from '@nestjs/common';

export type JobHandler = (payload: unknown) => Promise<void> | void;

@Injectable()
export class InMemoryQueue {
  private readonly logger = new Logger(InMemoryQueue.name);
  private readonly handlers = new Map<string, JobHandler>();
  private readonly pending: { name: string; payload: unknown }[] = [];
  private running = false;

  register(name: string, handler: JobHandler) {
    this.handlers.set(name, handler);
  }

  async enqueue(name: string, payload: unknown) {
    this.pending.push({ name, payload });
    void this.drain();
  }

  private async drain() {
    if (this.running) return;
    this.running = true;
    while (this.pending.length) {
      const job = this.pending.shift()!;
      const handler = this.handlers.get(job.name);
      if (!handler) {
        this.logger.warn(`No handler registered for job "${job.name}"`);
        continue;
      }
      try {
        await handler(job.payload);
      } catch (error) {
        this.logger.error(`Job "${job.name}" failed: ${String(error)}`);
      }
    }
    this.running = false;
  }
}