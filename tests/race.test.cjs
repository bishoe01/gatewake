'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../race');
const pilot = require('./flight.cjs');

const sample = R.hz / 15;
const date = n => R.day(new Date(2026, 11, 29 + n));

function fly(day) {
  const s = R.create(R.daily(day));
  let up = false, crates = 0, close = 0;
  for (const [stage, leg] of R.t.legs.entries()) {
    assert.equal(s.stage, stage);
    assert.equal(s.at, 0);
    for (let i = 0; i < leg.ticks; i++) {
      if (i % sample === 0) up = pilot(s);
      const events = R.step(s, up);
      if (events.includes('crate')) crates++;
      if (events.includes('near') && s.event.msg === 'CLOSE CALL') close++;
    }
    assert.equal(s.at, leg.ticks, day);
    if (stage === R.t.legs.length - 1) break;
    assert.equal(s.mode, 'choose');
    assert.equal(new Set([...s.picked, ...s.offer]).size, stage + 2);
    const tick = s.tick;
    R.step(s, true);
    R.choose(s, -1);
    assert.equal(s.tick, tick);
    assert.equal(s.mode, 'choose');
    R.choose(s, pilot.pick(s));
  }
  assert.equal(s.mode, 'result');
  assert.ok(s.alerts.includes('end'));
  assert.equal(s.tick, R.t.total);
  assert.equal(s.trace.length, R.t.total / 6);
  return {s, crates, close};
}

test('Local dates reproduce the route, weather, upgrades and flight', () => {
  assert.equal(R.day(new Date(2027, 0, 1, 0, 0)), '2027-1-1');
  assert.deepEqual(fly(date(0)), fly(date(0)));
  const a = R.create(R.daily(date(0))), b = R.create(R.daily(date(1)));
  assert.notDeepEqual(a.events, b.events);
  assert.notEqual(R.weather(a, 50), R.weather(b, 50));
  assert.deepEqual(a.events.map(e => e.tick), b.events.map(e => e.tick));
});

test('A wave bounces the craft, bypasses lightning protection and can end a run', () => {
  const s = R.create(3);
  s.shields = 2;
  s.y = 665;
  s.v = 300;
  assert.deepEqual(R.step(s, false), ['hit']);
  assert.equal(s.y, 656);
  assert.ok(s.v < 0 && s.splash > 0);
  assert.equal(s.hull, 3);
  assert.equal(s.shields, 2);
  for (let i = 0; i < R.t.total && s.mode === 'play'; i++) R.step(s, false);
  assert.equal(s.hull, 0);
  assert.ok(s.alerts.includes('fail'));
  const frozen = structuredClone(s);
  R.step(s, true);
  assert.deepEqual(s, frozen);
});

// Isolate individual contacts on the next physics tick.
function contact(s, kind, y = s.y) {
  s.events = [{kind, tick: s.at + 1, y, phase: 0, hit: false}];
  return R.step(s, true);
}

test('Lightning damage, immunity, repair and surplus supplies are distinct', () => {
  const s = R.create(1);
  s.streak = 3;
  assert.deepEqual(contact(s, 'cell'), ['hit']);
  assert.equal(s.streak, 0);
  assert.deepEqual(contact(s, 'cell'), []);
  assert.equal(s.hull, 3);
  assert.deepEqual(contact(s, 'crate'), ['crate']);
  assert.equal(s.hull, 4);
  assert.equal(s.points, 100);
  contact(s, 'crate');
  assert.equal(s.points, 450);
  assert.equal(s.hull, s.maxHull);
});

test('Shield charges absorb lightning and star balloons grant three safe seconds', () => {
  const s = R.create(2);
  s.shields = 2;
  assert.deepEqual(contact(s, 'cell'), ['near']);
  assert.equal(s.shields, 1);
  assert.equal(s.damage, 0);
  s.picked.push('star');
  assert.deepEqual(contact(s, 'balloon'), ['bonus']);
  assert.equal(s.pops, 1);
  assert.equal(s.inv, R.hz * 3);
  assert.deepEqual(contact(s, 'cell'), []);
  assert.equal(s.shields, 1);
});

test('Rafts require cable reach, score once per pair and reset the streak on a miss', () => {
  const s = R.create(7);
  s.y = 430;
  assert.deepEqual(contact(s, 'raft', 704), []);
  s.picked.push('cable');
  s.boost = 1;
  assert.deepEqual(R.step(s, true), ['rescue']);
  R.step(s, true);
  assert.equal(s.saved, 2);
  assert.equal(s.points, 1000);
  assert.equal(s.boost, 0);
  contact(s, 'raft', 704);
  assert.equal(s.points, 1590);
  s.y = 220;
  contact(s, 'raft', 704);
  for (let i = 0; i < 40; i++) R.step(s, true);
  assert.equal(s.missed, 2);
  assert.equal(s.streak, 0);
  assert.equal(s.best, 2);
  assert.equal(s.saved, 4);
});

test('Rescues outrank points, ties favor arrival order, and a new day clears the board', () => {
  const id = date(0), b = R.empty(id);
  const s = R.create(4);
  assert.equal(R.record(b, s, id), null);
  s.mode = 'result';
  assert.equal(R.record(b, s, id), null);
  s.saved = 2;
  s.points = 5000;
  const first = R.record(b, s, id);
  const tie = R.record(first.board, s, id);
  assert.equal(tie.rank, 2);
  const top = R.record(tie.board, {...s, saved: 4, points: 1000}, id);
  assert.deepEqual(top.board.rows.map(r => r.n), [3, 1, 2]);
  assert.equal(R.record(top.board, s, date(1)).n, 1);
  assert.deepEqual(R.valid(top.board, date(1)), R.empty(date(1)));
  assert.deepEqual(R.valid({...top.board, trace: [666]}, id), b);
});

test('1,000 daily flights finish in 51 active seconds and retain eight ranks plus the best trace', t => {
  assert.equal(R.t.total, 51 * R.hz);
  const id = 'synthetic-tournament';
  let board = R.empty(id), leader, damaged = 0, near = 0;
  const scores = [];
  for (let n = 1; n <= 1000; n++) {
    const day = date(n - 1);
    const {s, crates, close} = fly(day);
    assert.equal(s.saved, 24, day);
    assert.equal(s.missed, 0, day);
    assert.equal(s.pops, 15, day);
    assert.equal(crates, 6, day);
    if (s.damage) damaged++;
    near += close;
    const rank = 1 + scores.filter(row => row.points >= s.points).length;
    scores.push({n, saved: s.saved, points: s.points});
    if (rank === 1) leader = s.trace;
    const rec = R.record(board, s, id);
    assert.equal(rec.n, n);
    assert.equal(rec.rank, rank > 8 ? 0 : rank);
    board = rec.board;
    assert.equal(board.rows.length, Math.min(8, n));
    assert.deepEqual(board.trace, leader);
  }
  assert.ok(near > 0);
  assert.equal(R.valid(board, id).count, 1000);
  assert.deepEqual(board.rows, scores.sort((a, b) => b.points - a.points).slice(0, 8));
  t.diagnostic(`15 Hz, 1,000 dates, ${damaged} damaged flights, ${near} close calls`);
});
