'use strict';
// Film-only autopilot. Sample at 15 Hz and hold the returned button between calls.

// Pass each storm on the side that lines up the next pickup.
const clearance = [
  {804: 125, 1236: null},
  {204: 130, 558: null, 888: 153, 1122: null, 1498: 137, 1692: 259},
  {234: 138, 502: -307, 744: 270, 858: 167, 1272: null, 1506: 219, 1627: -170, 1794: 135}
];
function target(s) {
  for (const e of s.events) {
    if (e.hit) continue;
    if (e.kind === 'raft') return 534;
    if (e.tick < s.at) continue;
    if (e.kind === 'cell') {
      const offset = clearance[s.stage][e.tick];
      if (offset == null) continue; // An adjacent pickup already sets the path.
      return e.y + offset;
    }
    // The second sector's high crate overlaps a low rescue.
    if (s.stage === 1 && e.tick === 1332) continue;
    // Catch the balloon low to start the dive before the wind reverses.
    if (s.stage === 2 && e.tick === 1018) return e.y + 16;
    return e.y;
  }
  return 315;
}
function pilot(s) {
  const v = s.v + s.wind;
  return s.y + v * (1/30 + Math.abs(v)/3400) > target(s);
}
pilot.pick = s => {
  const order = ['fins', 'winch', 'shield', 'star', 'hull', 'cable'];
  return +(order.indexOf(s.offer[1]) < order.indexOf(s.offer[0]));
};
module.exports = pilot;
