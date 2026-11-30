import {
	describe,
	it,
	expect
} from "vitest";
import Ease from "./ease";

describe("Ease", () => {
	const methods = [
		"inSine",
		"outSine",
		"inOutSine",
		"inQuad",
		"outQuad",
		"inOutQuad",
		"inCubic",
		"outCubic",
		"inOutCubic",
		"inQuart",
		"outQuart",
		"inOutQuart",
		"inQuint",
		"outQuint",
		"inOutQuint",
		"inExpo",
		"outExpo",
		"inOutExpo",
		"inCirc",
		"outCirc",
		"inOutCirc",
		"inBack",
		"outBack",
		"inOutBack",
		"inElastic",
		"outElastic",
		"inOutElastic",
		"inBounce",
		"outBounce",
		"inOutBounce"
	] as const;

	it("create: exports easing instance", () => {
		expect(Ease).toBeDefined();
	});

	describe("endpoints", () => {
		it.each(methods)("%s: returns 0 at start", (method) => {
			expect(Ease[method](0)).toBeCloseTo(0);
		});

		it.each(methods)("%s: returns 1 at end", (method) => {
			expect(Ease[method](1)).toBeCloseTo(1);
		});
	});

	describe("invalid progress", () => {
		// These methods check start by !x, which is true for NaN
		const start: readonly string[] = [
			"inOutExpo",
			"inElastic",
			"outElastic",
			"inOutElastic"
		];

		it.each(methods.filter(method => !start.includes(method)))("%s: returns NaN for NaN", (method) => {
			expect(Ease[method](NaN)).toBeNaN();
		});

		it.each(methods.filter(method => start.includes(method)))("%s: handles NaN as start", (method) => {
			expect(Ease[method](NaN)).toBe(0);
		});

		it("inCirc: returns NaN above range", () => {
			expect(Ease.inCirc(2)).toBeNaN();
		});

		it("outCirc: returns NaN below range", () => {
			expect(Ease.outCirc(-1)).toBeNaN();
		});

		it("inOutCirc: returns NaN outside range", () => {
			expect(Ease.inOutCirc(-1)).toBeNaN();
			expect(Ease.inOutCirc(2)).toBeNaN();
		});

		it("inQuad: doesn't limit progress", () => {
			expect(Ease.inQuad(2)).toBe(4);
		});
	});

	describe("basic easing", () => {
		it("inQuad: accelerates", () => {
			expect(Ease.inQuad(0.5)).toBe(0.25);
		});

		it("outQuad: decelerates", () => {
			expect(Ease.outQuad(0.5)).toBe(0.75);
		});

		it("inOutQuad: returns midpoint", () => {
			expect(Ease.inOutQuad(0.5)).toBe(0.5);
		});
	});

	describe("special easing", () => {
		it("inOutExpo: returns midpoint", () => {
			expect(Ease.inOutExpo(0.5)).toBe(0.5);
		});

		it("inOutElastic: returns midpoint", () => {
			expect(Ease.inOutElastic(0.5)).toBeCloseTo(0.5);
		});

		it("inOutElastic: stays finite after midpoint", () => {
			expect(Number.isFinite(Ease.inOutElastic(0.75))).toBe(true);
		});

		it("outBounce: returns values within expected range", () => {
			for (let x = 0; x <= 1; x += 0.01) {
				const value = Ease.outBounce(x);

				expect(value).toBeGreaterThanOrEqual(0);
				expect(value).toBeLessThanOrEqual(1);
			}
		});
	});
});
