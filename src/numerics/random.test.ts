import {
	describe,
	it,
	expect,
	beforeEach,
	afterEach,
	vi
} from "vitest";
import Random from "./random";

describe("Random", () => {
	let random: Random;

	beforeEach(() => {
		random = new Random(123);
	});

	afterEach(() => vi.restoreAllMocks());

	it("create: check initial seed", () => {
		expect(random.seed).toBe(123);
	});

	it("create: check string seed", () => {
		random = new Random("123");

		expect(random.seed).toBe(123);
	});

	it("create: check invalid seed", () => {
		expect(() => new Random("abc")).toThrow();
		expect(() => new Random(NaN)).toThrow();
		expect(() => new Random(Infinity)).toThrow();
	});

	it("seed: set new seed", () => {
		random.seed = 456;

		expect(random.seed).toBe(456);
	});

	it("seed: convert string to number", () => {
		random.seed = "456";

		expect(random.seed).toBe(456);
	});

	it("seed: convert value to uint32", () => {
		random.seed = -1;

		expect(random.seed).toBe(4294967295);
	});

	it("seed: reject invalid value", () => {
		expect(() => {
			random.seed = "abc";
		}).toThrow();

		expect(() => {
			random.seed = Infinity;
		}).toThrow();

		expect(random.seed).toBe(123);
	});

	it("rand: return value in [0, 1)", () => {
		for (let i = 0; i < 1000; i++) {
			const value = random.rand();

			expect(value).toBeGreaterThanOrEqual(0);
			expect(value).toBeLessThan(1);
		}
	});

	it("rand: generate deterministic sequence", () => {
		expect(random.rand()).toBeCloseTo(0.7872516233);
		expect(random.rand()).toBeCloseTo(0.1785435656);
		expect(random.rand()).toBeCloseTo(0.4953155140);
	});

	it("rand: generate same sequence with same seed", () => {
		const first = new Random(123);
		const second = new Random(123);

		for (let i = 0; i < 10; i++)
			expect(first.rand()).toBe(second.rand());
	});

	it("rand: update seed after generation", () => {
		random.rand();

		expect(random.seed).toBe(1831565936);
	});

	it("rand: reset sequence after changing seed", () => {
		const first = random.rand();

		random.seed = 123;

		expect(random.rand()).toBe(first);
	});

	it("rand: keeps sequence after millions of calls", () => {
		for (let i = 0; i < 6000000; i++)
			random.rand();

		// Value of the same position when the state stays 32 bit
		expect(random.rand()).toBeCloseTo(0.2657061175);
	});

	it("int: return integer in range", () => {
		const value = random.int(1, 10);

		expect(Number.isInteger(value)).toBe(true);
		expect(value).toBe(8);
	});

	it("int: support negative range", () => {
		const value = random.int(-5, 5);

		expect(value).toBe(3);
	});

	it("int: include minimum value", () => {
		vi.spyOn(random, "rand").mockReturnValue(0);

		expect(random.int(1, 10)).toBe(1);
	});

	it("int: include maximum value", () => {
		vi.spyOn(random, "rand").mockReturnValue(0.999999);

		expect(random.int(1, 10)).toBe(10);
	});

	it("int: support equal boundaries", () => {
		expect(random.int(5, 5)).toBe(5);
	});

	it("int: reject invalid range", () => {
		expect(() => random.int(10, 1)).toThrow();
		expect(() => random.int(1.5, 10)).toThrow();
		expect(() => random.int(1, 10.5)).toThrow();
		expect(() => random.int(NaN, 10)).toThrow();
		expect(() => random.int(1, Infinity)).toThrow();
	});

	it("int: keeps sequence after invalid range", () => {
		expect(() => random.int(10, 1)).toThrow();
		expect(random.seed).toBe(123);
	});

	it("range: return value in range", () => {
		const value = random.range(-5, 5);

		expect(value).toBeGreaterThanOrEqual(-5);
		expect(value).toBeLessThan(5);
		expect(value).toBeCloseTo(2.8725162330);
	});

	it("range: include minimum value", () => {
		vi.spyOn(random, "rand").mockReturnValue(0);

		expect(random.range(1, 10)).toBe(1);
	});

	it("range: exclude maximum value", () => {
		vi.spyOn(random, "rand").mockReturnValue(0.999999);

		expect(random.range(1, 10)).toBeLessThan(10);
	});

	it("range: support negative boundaries", () => {
		const value = random.range(-10, -5);

		expect(value).toBeGreaterThanOrEqual(-10);
		expect(value).toBeLessThan(-5);
	});

	it("range: support equal boundaries", () => {
		expect(random.range(5, 5)).toBe(5);
	});

	it("range: reject invalid range", () => {
		expect(() => random.range(10, 1)).toThrow();
		expect(() => random.range(NaN, 10)).toThrow();
		expect(() => random.range(1, Infinity)).toThrow();
	});

	it("range: keeps sequence after invalid range", () => {
		expect(() => random.range(10, 1)).toThrow();
		expect(random.seed).toBe(123);
	});
});
