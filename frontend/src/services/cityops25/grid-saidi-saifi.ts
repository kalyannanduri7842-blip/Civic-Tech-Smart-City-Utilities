export function computeFeederReliability(totalCustomers: number, customerInterruptions: number, customerMinutesLost: number) {
  if (totalCustomers <= 0 || customerInterruptions < 0 || customerMinutesLost < 0) throw new Error('Invalid outage inputs');
  return {
    saidiMinutes: Number((customerMinutesLost / totalCustomers).toFixed(2)),
    saifiEvents: Number((customerInterruptions / totalCustomers).toFixed(3)),
  };
}
