import "server-only";

type LogContext = Record<string, boolean | number | string | null | undefined>;

function write(
  level: "error" | "info" | "warn",
  event: string,
  context: LogContext = {},
) {
  const entry = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...context,
  });

  console[level](entry);
}

export const logger = {
  error(event: string, context?: LogContext) {
    write("error", event, context);
  },
  info(event: string, context?: LogContext) {
    write("info", event, context);
  },
  warn(event: string, context?: LogContext) {
    write("warn", event, context);
  },
};
