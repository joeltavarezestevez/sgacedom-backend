export function logError(error, context = {}) {
  console.error('❌ ERROR:', {
    message: error?.message,
    stack: error?.stack,
    ...context,
    timestamp: new Date().toISOString()
  });
}