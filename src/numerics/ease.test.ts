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
		it.each(methods)(" %s: returns 0 at start", (method) => {
			expect(Ease[method](0)).toBeCloseTo(0);
		});

		it.each(methods)(" %s: returns 1 at end", (method) => {
			expect(Ease[method](1)).toBeCloseTo(1);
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
