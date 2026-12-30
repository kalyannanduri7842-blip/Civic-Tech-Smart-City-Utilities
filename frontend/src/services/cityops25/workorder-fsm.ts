const GRAPH: Record<string, readonly string[]> = {
  ISSUED: ['EN_ROUTE', 'CANCELLED'],
  EN_ROUTE: ['ON_SITE', 'CANCELLED'],
  ON_SITE: ['VERIFIED', 'ESCALATED'],
  VERIFIED: ['CLOSED'],
  ESCALATED: ['ON_SITE', 'CLOSED'],
  CLOSED: [],
  CANCELLED: [],
};

export function canAdvanceWorkOrder(from: string, to: string): boolean {
  return (GRAPH[from.trim().toUpperCase()] ?? []).includes(to.trim().toUpperCase());
}
