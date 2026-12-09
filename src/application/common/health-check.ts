export abstract class HealthCheck {
  abstract check(): Promise<void>;
}
