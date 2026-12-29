import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItem,
  advanceToNextDay,
  clamp,
  createInitialState,
  finalizeEvacuation,
  getSporeStage,
  getTrunkCapacity,
  getUsedTrunkSlots,
  giveRation,
  leaveCrewBehind,
  loadCrewIntoVan,
  performVanAction,
  toggleIsolate,
  triggerEndChronicle,
} from './state';

test('clamp never returns negative or NaN', () => {
  assert.equal(clamp(-5, 0, 100), 0);
  assert.equal(clamp(NaN, 0, 100), 0);
  assert.equal(clamp(150, 0, 100), 100);
  assert.equal(clamp(42, 0, 100), 42);
});

test('van capacity shrinks by 3 slots per passenger loaded', () => {
  const s = createInitialState(42);
  assert.equal(getTrunkCapacity(s), 22); // alone = 10 + 4*3
  loadCrewIntoVan(s, 'mother');
  assert.equal(getTrunkCapacity(s), 19);
  loadCrewIntoVan(s, 'teen');
  assert.equal(getTrunkCapacity(s), 16);
  loadCrewIntoVan(s, 'child');
  assert.equal(getTrunkCapacity(s), 13);
  loadCrewIntoVan(s, 'elder');
  assert.equal(getTrunkCapacity(s), 10);
  // Loading pet does not take a human passenger seat
  loadCrewIntoVan(s, 'pet');
  assert.equal(getTrunkCapacity(s), 10);
});

test('evacuation marks unsaved crew as missing and ensures emergency fuel', () => {
  const s = createInitialState(99);
  s.van.fuel = 2;
  loadCrewIntoVan(s, 'mother');
  finalizeEvacuation(s, 'timeout');
  assert.equal(s.phase, 'cabin');
  assert.equal(s.van.fuel, 15);
  assert.equal(s.crew.mother.status, 'in_van');
  assert.equal(s.crew.child.status, 'missing');
  assert.equal(s.crew.father.grieving, true);
});

test('spore stage transitions match 3-stage design and antifungal never cures to zero', () => {
  assert.equal(getSporeStage(0), 0);
  assert.equal(getSporeStage(15), 1);
  assert.equal(getSporeStage(55), 2);
  assert.equal(getSporeStage(88), 3);

  const s = createInitialState(77);
  s.crew.father.spore = 20;
  addItem(s, 'antifungal', 1);
  const res = giveRation(s, 'father', 'antifungal');
  assert.equal(res.ok, true);
  assert.ok(s.crew.father.spore >= 5, 'infection must never cure fully to 0');
});

test('child uses half rations effectively and boiling raw water converts to clean water', () => {
  const s = createInitialState(11);
  loadCrewIntoVan(s, 'child');
  s.crew.child.hunger = 30;
  addItem(s, 'food', 1);
  giveRation(s, 'child', 'food');
  assert.ok(s.crew.child.hunger >= 55);

  addItem(s, 'raw_water', 1);
  addItem(s, 'lighter', 1);
  const beforeWater = s.inventory.water ?? 0;
  assert.equal(performVanAction(s, 'boil_water'), true);
  assert.equal(s.inventory.water, beforeWater + 1);
});

test('isolation and leaving crew work safely and trigger chronicle on full wipeout', () => {
  const s = createInitialState(55);
  loadCrewIntoVan(s, 'teen');
  addItem(s, 'tarp', 1);
  assert.equal(toggleIsolate(s, 'teen'), true);
  assert.equal(s.crew.teen.isolated, true);
  assert.equal(leaveCrewBehind(s, 'teen'), true);
  assert.equal(s.crew.teen.status, 'left_behind');

  s.crew.father.spore = 100;
  advanceToNextDay(s);
  assert.equal(s.phase, 'chronicle');
  triggerEndChronicle(s, 'spore');
  assert.equal(getUsedTrunkSlots(s) >= 0, true);
});
