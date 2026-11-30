import {
	describe,
	it,
	expect,
    beforeEach
} from "vitest";
import Vector2D from "./vector-2d";

describe("Vector2D", () => {
	let vector: Vector2D;

	beforeEach(() => {
		vector = new Vector2D(3, 4);
	});

	it("create: initializes vector", () => {
		expect(vector.x).toBe(3);
		expect(vector.y).toBe(4);
	});

	it("create: initializes zero vector by default", () => {
		const vector = new Vector2D();

		expect(vector.x).toBe(0);
		expect(vector.y).toBe(0);
	});

	it("create: initializes missing coordinates", () => {
		const vector = new Vector2D(5);

		expect(vector.x).toBe(5);
		expect(vector.y).toBe(0);
	});

	it("angle: returns vector angle", () => {
		expect(new Vector2D(1, 0).angle).toBe(0);
		expect(new Vector2D(0, 1).angle).toBeCloseTo(Math.PI / 2);
		expect(new Vector2D(-1, 0).angle).toBeCloseTo(Math.PI);
		expect(new Vector2D(0, -1).angle).toBeCloseTo(-Math.PI / 2);
	});

	it("angle: supports negative coordinates", () => {
		expect(new Vector2D(-1, -1).angle).toBeCloseTo(-3 * Math.PI / 4);
		expect(new Vector2D(1, -1).angle).toBeCloseTo(-Math.PI / 4);
	});

	it("add: adds vector coordinates", () => {
		vector.add(new Vector2D(2, 3));

		expect(vector.x).toBe(5);
		expect(vector.y).toBe(7);
	});

	it("add: supports negative coordinates", () => {
		vector.add(new Vector2D(-5, -6));

		expect(vector.x).toBe(-2);
		expect(vector.y).toBe(-2);
	});

	it("add: returns current vector", () => {
		expect(vector.add(new Vector2D(1, 1))).toBe(vector);
	});

	it("sub: subtracts vector coordinates", () => {
		vector.sub(new Vector2D(2, 3));

		expect(vector.x).toBe(1);
		expect(vector.y).toBe(1);
	});

	it("sub: supports negative coordinates", () => {
		vector.sub(new Vector2D(-5, -6));

		expect(vector.x).toBe(8);
		expect(vector.y).toBe(10);
	});

	it("sub: returns current vector", () => {
		expect(vector.sub(new Vector2D(1, 1))).toBe(vector);
	});

	it("setMagnitude: sets vector magnitude", () => {
		vector.setMagnitude(10);

		expect(vector.x).toBeCloseTo(6);
		expect(vector.y).toBeCloseTo(8);
	});

	it("setMagnitude: reduces vector magnitude", () => {
		vector.setMagnitude(2.5);

		expect(vector.x).toBeCloseTo(1.5);
		expect(vector.y).toBeCloseTo(2);
	});

	it("setMagnitude: supports negative magnitude", () => {
		vector.setMagnitude(-5);

		expect(vector.x).toBeCloseTo(-3);
		expect(vector.y).toBeCloseTo(-4);
	});

	it("setMagnitude: supports zero magnitude", () => {
		vector.setMagnitude(0);

		expect(vector.x).toBe(0);
		expect(vector.y).toBe(0);
	});

	it("setMagnitude: handles zero vector", () => {
		const vector = new Vector2D();

		expect(vector.setMagnitude(10)).toBe(vector);
		expect(vector.x).toBe(0);
		expect(vector.y).toBe(0);
	});

	it("setMagnitude: returns current vector", () => {
		expect(vector.setMagnitude(10)).toBe(vector);
	});

	it("distance: returns distance between vectors", () => {
		expect(vector.distance(new Vector2D(0, 0))).toBe(5);
	});

	it("distance: supports negative coordinates", () => {
		expect(
			new Vector2D(-3, -4).distance(new Vector2D(0, 0))
		).toBe(5);
	});

	it("distance: returns zero for same coordinates", () => {
		expect(vector.distance(new Vector2D(3, 4))).toBe(0);
	});

	it("invert: returns inverted vector", () => {
		const result = vector.invert();

		expect(result.x).toBe(-3);
		expect(result.y).toBe(-4);
	});

	it("invert: doesn't modify original vector", () => {
		vector.invert();

		expect(vector.x).toBe(3);
		expect(vector.y).toBe(4);
	});

	it("copy: returns vector copy", () => {
		const result = vector.copy();

		expect(result).toEqual(vector);
		expect(result).not.toBe(vector);
	});

	it("copy: doesn't share reference", () => {
		const result = vector.copy();

		result.x = 10;
		result.y = 20;

		expect(vector.x).toBe(3);
		expect(vector.y).toBe(4);
	});

	it("dot: returns dot product", () => {
		expect(vector.dot(new Vector2D(2, 3))).toBe(18);
	});

	it("dot: returns zero for perpendicular vectors", () => {
		expect(
			new Vector2D(1, 0).dot(new Vector2D(0, 1))
		).toBe(0);
	});

	it("dot: returns negative value for opposite directions", () => {
		expect(
			new Vector2D(1, 0).dot(new Vector2D(-1, 0))
		).toBe(-1);
	});

	it("dot: supports negative coordinates", () => {
		expect(
			new Vector2D(-2, -3).dot(new Vector2D(4, 5))
		).toBe(-23);
	});

	it("rotate: rotates vector by 90 degrees", () => {
		const vector = new Vector2D(1, 0).rotate(Math.PI / 2);

		expect(vector.x).toBeCloseTo(0);
		expect(vector.y).toBeCloseTo(1);
	});

	it("rotate: rotates vector by 180 degrees", () => {
		vector.rotate(Math.PI);

		expect(vector.x).toBeCloseTo(-3);
		expect(vector.y).toBeCloseTo(-4);
	});

	it("rotate: rotates vector by negative angle", () => {
		const vector = new Vector2D(1, 0).rotate(-Math.PI / 2);

		expect(vector.x).toBeCloseTo(0);
		expect(vector.y).toBeCloseTo(-1);
	});

	it("rotate: preserves vector magnitude", () => {
		const magnitude = Math.hypot(vector.x, vector.y);

		vector.rotate(Math.PI / 3);

		expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(magnitude);
	});

	it("rotate: returns current vector", () => {
		expect(vector.rotate(Math.PI / 2)).toBe(vector);
	});

	it("normalize: returns unit vector", () => {
		const result = vector.normalize();

		expect(Math.hypot(result.x, result.y)).toBeCloseTo(1);
	});

	it("normalize: doesn't modify original vector", () => {
		vector.normalize();

		expect(vector.x).toBe(3);
		expect(vector.y).toBe(4);
	});

	it("normalize: supports negative coordinates", () => {
		const result = new Vector2D(-3, -4).normalize();

		expect(result.x).toBeCloseTo(-0.6);
		expect(result.y).toBeCloseTo(-0.8);
	});

	it("normalize: handles zero vector", () => {
		const vector = new Vector2D();
		const result = vector.normalize();

		expect(result.x).toBe(0);
		expect(result.y).toBe(0);
	});
});
