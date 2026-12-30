export function auditCoolingDeltaT(supplyTempC: number, returnTempC: number) {
  if (returnTempC < supplyTempC) return 'SENSOR_FAULT';
  return returnTempC - supplyTempC < 5.5 ? 'LOW_DELTA_T_WARNING' : 'OPTIMAL';
}
