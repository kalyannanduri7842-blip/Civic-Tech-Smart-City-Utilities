import { verifyPumpRunAmps } from '../../modules/sprint100/pump-run-amps';

describe('verifyPumpRunAmps', () => {
  it('passes valid pump_run_amps_val inside [5, 45] amps', () => {
    const res = verifyPumpRunAmps({ subjectId: 'drainage-100-a', measured: 25.0 });
    expect(res.passed).toBe(true);
    expect(res.ceilingMargin).toBeGreaterThanOrEqual(0);
  });

  it('rejects out-of-range measurements above 45 and invalid inputs', () => {
    expect(verifyPumpRunAmps({ subjectId: 'drainage-100-b', measured: 55.0 }).passed).toBe(false);
    expect(() => verifyPumpRunAmps({ subjectId: '', measured: 25.0 })).toThrow('subjectId');
    expect(() => verifyPumpRunAmps({ subjectId: 'drainage-100-c', measured: -3 })).toThrow('pump_run_amps_val');
  });
});
