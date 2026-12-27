// Each train shuttles between two termini. The clock describes a full round trip,
// including dwell and cosine acceleration, so a suspended tab resumes consistently.
/** @param {number} time @param {number} phase */
export function trainPosition(time, phase, {start=27,distance=105,run=30}={}) {
  const dwell=5, half=run+dwell;
  const t=(time+phase)%(2*half), u=Math.max(0,((t%half)-dwell)/run);
  const progress=(1-Math.cos(Math.PI*u))*.5;
  return start+distance*(t<half?progress:1-progress);
}
