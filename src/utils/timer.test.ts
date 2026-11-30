import {
	describe,
	it,
	expect,
	beforeEach,
	vi,
  afterEach
} from "vitest";
import Timer from "./timer";

describe("Timer", () => {
	let timer: Timer;
	let time: number;

	beforeEach(() => {
		time = 0;
		vi.spyOn(performance, "now").mockImplementation(() => time);
		timer = new Timer(1000);
	});

	afterEach(() => vi.restoreAllMocks());

	it("create: initializes timer", () => {
		expect(timer.delta).toBe(1);
		expect(timer.count).toBe(0);
	});

	it("create: applies initial offset", () => {
		const timer = new Timer(1000, 250);

		expect(timer.delta).toBe(0.75);
	});

	it("create: rejects invalid max", () => {
		expect(() => new Timer(0)).toThrow();
		expect(() => new Timer(-1)).toThrow();
		expect(() => new Timer(NaN)).toThrow();
		expect(() => new Timer(Infinity)).toThrow();
	});

	it("create: rejects invalid offset", () => {
		expect(() => new Timer(1000, -1)).toThrow();
		expect(() => new Timer(1000, 1000)).toThrow();
		expect(() => new Timer(1000, NaN)).toThrow();
		expect(() => new Timer(1000, Infinity)).toThrow();
	});

	it("stop: pauses timer", () => {
		time = 250;
		timer.stop();

		time = 1250;

		expect(timer.check()).toBe(false);
		expect(timer.delta).toBe(0.75);
	});

	it("stop: doesn't pause an already paused timer", () => {
		time = 250;
		timer.stop();

		time = 500;
		timer.stop();

		expect(timer.delta).toBe(0.75);
	});

	it("resume: continues timer", () => {
		time = 250;
		timer.stop();

		time = 1250;
		timer.resume();

		time = 1999;
		expect(timer.check()).toBe(false);

		time = 2000;
		expect(timer.check()).toBe(true);
	});

	it("resume: doesn't resume an active timer", () => {
		time = 250;
		timer.resume();

		expect(timer.delta).toBe(0.75);
	});

	it("check: returns false before expiration", () => {
		time = 999;

		expect(timer.check()).toBe(false);
	});

	it("check: returns true after expiration", () => {
		time = 1000;

		expect(timer.check()).toBe(true);
	});

	it("check: returns false when paused", () => {
		timer.stop();
		time = 1500;

		expect(timer.check()).toBe(false);
	});

	it("check: restarts timer when loop is enabled", () => {
		time = 1000;

		expect(timer.check(true)).toBe(true);
		expect(timer.check()).toBe(false);
		expect(timer.delta).toBe(1);
	});

	it("check: skips missed intervals", () => {
		time = 3500;

		expect(timer.check(true)).toBe(true);
		expect(timer.check()).toBe(false);
		expect(timer.delta).toBe(0.5);
	});

	it("delta: returns remaining progress", () => {
		time = 250;

		expect(timer.delta).toBe(0.75);
	});

	it("delta: doesn't go below zero", () => {
		time = 1500;

		expect(timer.delta).toBe(0);
	});

	it("count: returns zero before expiration", () => {
		time = 999;

		expect(timer.count).toBe(0);
	});

	it("count: returns zero right after expiration", () => {
		time = 1000;

		expect(timer.count).toBe(0);
	});

	it("count: returns zero before first full interval", () => {
		time = 1999;

		expect(timer.count).toBe(0);
	});

	it("count: returns elapsed intervals", () => {
		time = 2000;
		expect(timer.count).toBe(1);

		time = 3500;
		expect(timer.count).toBe(2);
	});

	it("count: considers initial offset", () => {
		const timer = new Timer(1000, 250);

		expect(timer.count).toBe(0);

		time = 1750;
		expect(timer.count).toBe(1);
	});

	it("count: doesn't change while paused", () => {
		time = 250;
		timer.stop();

		time = 5000;
		expect(timer.count).toBe(0);
	});

	it("count: resets after loop restart", () => {
		time = 3500;
		timer.check(true);

		expect(timer.count).toBe(0);
	});
});
