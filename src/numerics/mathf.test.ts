import {
	describe,
	it,
	expect
} from "vitest";
import Mathf from "./mathf";

describe("Mathf", () => {
	it("create: exports math class", () => {
		expect(Mathf).toBeDefined();
	});

	it("constants: returns PI and E", () => {
		expect(Mathf.PI).toBe(Math.PI);
		expect(Mathf.E).toBe(Math.E);
	});

	it("abs: returns absolute value", () => {
		expect(Mathf.abs(-5)).toBe(5);
		expect(Mathf.abs(5)).toBe(5);
		expect(Mathf.abs(0)).toBe(0);
	});

	it("floor: rounds down", () => {
		expect(Mathf.floor(5.9)).toBe(5);
		expect(Mathf.floor(-5.1)).toBe(-6);
	});

	it("ceil: rounds up", () => {
		expect(Mathf.ceil(5.1)).toBe(6);
		expect(Mathf.ceil(-5.9)).toBe(-5);
	});

	it("round: rounds to nearest integer", () => {
		expect(Mathf.round(5.5)).toBe(6);
		expect(Mathf.round(5.4)).toBe(5);
		expect(Mathf.round(-5.5)).toBe(-5);
	});

	it("sqrt: returns square root", () => {
		expect(Mathf.sqrt(25)).toBe(5);
		expect(Mathf.sqrt(0)).toBe(0);
		expect(Mathf.sqrt(0.25)).toBe(0.5);
	});

	it("pow: raises number to power", () => {
		expect(Mathf.pow(2, 3)).toBe(8);
		expect(Mathf.pow(2, -2)).toBe(0.25);
		expect(Mathf.pow(-2, 3)).toBe(-8);
		expect(Mathf.pow(5, 0)).toBe(1);
	});

	it("min: returns smallest value", () => {
		expect(Mathf.min(5, 3, 8)).toBe(3);
		expect(Mathf.min(-5, -3, -8)).toBe(-8);
	});

	it("max: returns largest value", () => {
		expect(Mathf.max(5, 3, 8)).toBe(8);
		expect(Mathf.max(-5, -3, -8)).toBe(-3);
	});

	it("random: returns value within range", () => {
		const value = Mathf.random();

		expect(value).toBeGreaterThanOrEqual(0);
		expect(value).toBeLessThan(1);
	});

	it("sin: returns sine", () => {
		expect(Mathf.sin(0)).toBe(0);
		expect(Mathf.sin(Mathf.PI / 2)).toBeCloseTo(1);
		expect(Mathf.sin(-Mathf.PI / 2)).toBeCloseTo(-1);
	});

	it("cos: returns cosine", () => {
		expect(Mathf.cos(0)).toBe(1);
		expect(Mathf.cos(Mathf.PI)).toBeCloseTo(-1);
		expect(Mathf.cos(-Mathf.PI)).toBeCloseTo(-1);
	});

	it("tan: returns tangent", () => {
		expect(Mathf.tan(0)).toBe(0);
		expect(Mathf.tan(Mathf.PI / 4)).toBeCloseTo(1);
	});

	it("atan2: returns angle", () => {
		expect(Mathf.atan2(1, 0)).toBeCloseTo(Mathf.PI / 2);
		expect(Mathf.atan2(0, 1)).toBe(0);
		expect(Mathf.atan2(-1, 0)).toBeCloseTo(-Mathf.PI / 2);
		expect(Mathf.atan2(0, -1)).toBeCloseTo(Mathf.PI);
	});

	it("hypot: returns hypotenuse", () => {
		expect(Mathf.hypot(3, 4)).toBe(5);
		expect(Mathf.hypot(-3, -4)).toBe(5);
		expect(Mathf.hypot(0, 0)).toBe(0);
	});

	it("distance: returns distance between points", () => {
		expect(Mathf.distance(0, 0, 3, 4)).toBe(5);
		expect(Mathf.distance(0, 0, 0, 0)).toBe(0);
	});

	it("distance: supports negative coordinates", () => {
		expect(Mathf.distance(-3, -4, 0, 0)).toBe(5);
		expect(Mathf.distance(-3, -4, 3, 4)).toBe(10);
	});

	it("direction: returns angle between points", () => {
		expect(Mathf.direction(0, 0, 1, 0)).toBe(0);
		expect(Mathf.direction(0, 0, 0, 1)).toBeCloseTo(Mathf.PI / 2);
		expect(Mathf.direction(0, 0, -1, 0)).toBeCloseTo(Mathf.PI);
		expect(Mathf.direction(0, 0, 0, -1)).toBeCloseTo(-Mathf.PI / 2);
	});

	it("direction: supports negative coordinates", () => {
		expect(Mathf.direction(-2, -2, -1, -1)).toBeCloseTo(Mathf.PI / 4);
		expect(Mathf.direction(2, 2, -1, -1)).toBeCloseTo(-3 * Mathf.PI / 4);
	});

	it("lerp: returns interpolated value", () => {
		expect(Mathf.lerp(0, 10, 0.5)).toBe(5);
		expect(Mathf.lerp(10, 20, 0.25)).toBe(12.5);
	});

	it("lerp: returns start and end values", () => {
		expect(Mathf.lerp(5, 10, 0)).toBe(5);
		expect(Mathf.lerp(5, 10, 1)).toBe(10);
	});

	it("lerp: supports negative values", () => {
		expect(Mathf.lerp(-10, 10, 0.5)).toBe(0);
		expect(Mathf.lerp(-10, -20, 0.5)).toBe(-15);
	});

	it("lerp: supports extrapolation", () => {
		expect(Mathf.lerp(0, 10, 2)).toBe(20);
		expect(Mathf.lerp(0, 10, -1)).toBe(-10);
	});

	it("clamp: returns value within range", () => {
		expect(Mathf.clamp(5, 0, 10)).toBe(5);
	});

	it("clamp: limits value to minimum", () => {
		expect(Mathf.clamp(-5, 0, 10)).toBe(0);
	});

	it("clamp: limits value to maximum", () => {
		expect(Mathf.clamp(15, 0, 10)).toBe(10);
	});

	it("clamp: supports negative range", () => {
		expect(Mathf.clamp(-15, -10, -5)).toBe(-10);
		expect(Mathf.clamp(-3, -10, -5)).toBe(-5);
	});

	it("clamp: supports range across zero", () => {
		expect(Mathf.clamp(-5, -10, 10)).toBe(-5);
		expect(Mathf.clamp(15, -10, 10)).toBe(10);
	});

	it("clamp: handles equal limits", () => {
		expect(Mathf.clamp(5, 3, 3)).toBe(3);
	});

	it("toRadians: converts degrees to radians", () => {
		expect(Mathf.toRadians(180)).toBe(Mathf.PI);
		expect(Mathf.toRadians(90)).toBeCloseTo(Mathf.PI / 2);
		expect(Mathf.toRadians(360)).toBeCloseTo(Mathf.PI * 2);
	});

	it("toRadians: supports negative degrees", () => {
		expect(Mathf.toRadians(-90)).toBeCloseTo(-Mathf.PI / 2);
		expect(Mathf.toRadians(-180)).toBeCloseTo(-Mathf.PI);
	});

	it("toDegrees: converts radians to degrees", () => {
		expect(Mathf.toDegrees(Mathf.PI)).toBe(180);
		expect(Mathf.toDegrees(Mathf.PI / 2)).toBe(90);
		expect(Mathf.toDegrees(Mathf.PI * 2)).toBe(360);
	});

	it("toDegrees: supports negative radians", () => {
		expect(Mathf.toDegrees(-Mathf.PI / 2)).toBe(-90);
		expect(Mathf.toDegrees(-Mathf.PI)).toBe(-180);
	});
});
