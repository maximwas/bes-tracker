export abstract class JobQueue {
  abstract enqueueFileProcessing(fileId: string): Promise<void>;
}
