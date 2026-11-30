import {
	describe,
	it,
	expect
} from "vitest";
import Collision from "./collision";
import Vector2D from "./vector-2d";
import Random from "./random";
import type {
	Point,
	Rect,
	Circle,
	Contact,
	Sweep
} from "./shapes";

describe("Collision", () => {
	it("create: exports collision class", () => {
		expect(Collision).toBeDefined();
	});

	it("create: contains small tolerance", () => {
		expect(Collision.EPSILON).toBe(1e-9);
	});

	const rect: Readonly<Rect> = Object.freeze({ x: 0, y: 0, w: 10, h: 20 });
	const circle: Readonly<Circle> = Object.freeze({ x: 0, y: 0, radius: 5 });

	describe("pointRect", () => {
		it.each<[string, Point, boolean]>([
			["inside", { x: 5, y: 5 }, true],
			["on left side", { x: 0, y: 5 }, true],
			["on right side", { x: 10, y: 5 }, true],
			["on top side", { x: 5, y: 0 }, true],
			["on bottom side", { x: 5, y: 20 }, true],
			["in top left corner", { x: 0, y: 0 }, true],
			["in bottom right corner", { x: 10, y: 20 }, true],
			["to the left", { x: -0.1, y: 5 }, false],
			["to the right", { x: 10.1, y: 5 }, false],
			["above", { x: 5, y: -100 }, false],
			["below", { x: 5, y: 20.1 }, false]
		])("point %s", (_, point, expected) => {
			expect(Collision.pointRect(point, rect)).toBe(expected);
		});

		it("pointRect: supports negative coordinates", () => {
			const rect = { x: -20, y: -20, w: 10, h: 10 };

			expect(Collision.pointRect({ x: -15, y: -15 }, rect)).toBe(true);
			expect(Collision.pointRect({ x: -5, y: -15 }, rect)).toBe(false);
		});

		it("pointRect: supports zero size", () => {
			const rect = { x: 5, y: 5, w: 0, h: 0 };

			expect(Collision.pointRect({ x: 5, y: 5 }, rect)).toBe(true);
			expect(Collision.pointRect({ x: 5, y: 6 }, rect)).toBe(false);
		});

		it("pointRect: accepts Vector2D", () => {
			expect(Collision.pointRect(new Vector2D(5, 5), rect)).toBe(true);
		});

		it("pointRect: returns false for invalid point", () => {
			expect(Collision.pointRect({ x: NaN, y: 5 }, rect)).toBe(false);
		});

		it("pointRect: returns false for negative size", () => {
			expect(Collision.pointRect({ x: -1, y: 5 }, { ...rect, w: -10 })).toBe(false);
		});
	});

	describe("pointCircle", () => {
		it.each<[string, Point, boolean]>([
			["in center", { x: 0, y: 0 }, true],
			["inside", { x: 2, y: 2 }, true],
			["on edge", { x: 3, y: 4 }, true],
			["on edge with negative coordinates", { x: -3, y: -4 }, true],
			["outside", { x: 5.1, y: 0 }, false],
			["in bounding box corner", { x: 4, y: 4 }, false]
		])("point %s", (_, point, expected) => {
			expect(Collision.pointCircle(point, circle)).toBe(expected);
		});

		it("pointCircle: supports zero radius", () => {
			const circle = { x: 5, y: 5, radius: 0 };

			expect(Collision.pointCircle({ x: 5, y: 5 }, circle)).toBe(true);
			expect(Collision.pointCircle({ x: 5, y: 6 }, circle)).toBe(false);
		});

		it("pointCircle: accepts Vector2D", () => {
			expect(Collision.pointCircle(new Vector2D(1, 1), circle)).toBe(true);
		});

		it("pointCircle: returns false for invalid point", () => {
			expect(Collision.pointCircle({ x: NaN, y: 0 }, circle)).toBe(false);
		});

		it("pointCircle: doesn't validate negative radius", () => {
			expect(Collision.pointCircle({ x: 1, y: 0 }, { ...circle, radius: -5 })).toBe(true);
		});
	});

	describe("pointSegment", () => {
		const segment = Object.freeze({ start: { x: 0, y: 0 }, end: { x: 10, y: 5 } });

		it.each<[string, Point, boolean]>([
			["in the middle", { x: 4, y: 2 }, true],
			["at start", { x: 0, y: 0 }, true],
			["at end", { x: 10, y: 5 }, true],
			["aside", { x: 4, y: 2.1 }, false],
			["on line before start", { x: -2, y: -1 }, false],
			["on line after end", { x: 12, y: 6 }, false]
		])("point %s", (_, point, expected) => {
			expect(Collision.pointSegment(point, segment)).toBe(expected);
		});

		it("pointSegment: ignores float error", () => {
			const segment = { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };

			expect(Collision.pointSegment({ x: .1 + .2, y: .3 }, segment)).toBe(true);
		});

		it("pointSegment: supports zero length", () => {
			const segment = { start: { x: 1, y: 1 }, end: { x: 1, y: 1 } };

			expect(Collision.pointSegment({ x: 1, y: 1 }, segment)).toBe(true);
			expect(Collision.pointSegment({ x: 2, y: 1 }, segment)).toBe(false);
		});

		it("pointSegment: returns false for invalid point", () => {
			const segment = { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } };

			expect(Collision.pointSegment({ x: NaN, y: 0 }, segment)).toBe(false);
		});
	});

	describe("rectRect", () => {
		it.each<[string, Rect, boolean]>([
			["partial overlap", { x: 5, y: 10, w: 10, h: 20 }, true],
			["same rect", { x: 0, y: 0, w: 10, h: 20 }, true],
			["inner rect", { x: 2, y: 2, w: 2, h: 2 }, true],
			["outer rect", { x: -5, y: -5, w: 30, h: 30 }, true],
			["crossing rect", { x: -5, y: 5, w: 20, h: 2 }, true],
			["touching side", { x: 10, y: 0, w: 5, h: 5 }, true],
			["touching corner", { x: 10, y: 20, w: 5, h: 5 }, true],
			["zero size rect inside", { x: 5, y: 5, w: 0, h: 0 }, true],
			["rect to the left", { x: -6, y: 0, w: 5, h: 5 }, false],
			["rect to the right", { x: 11, y: 0, w: 5, h: 5 }, false],
			["rect above", { x: 0, y: -6, w: 5, h: 5 }, false],
			["rect below", { x: 0, y: 21, w: 5, h: 5 }, false]
		])("%s", (_, other, expected) => {
			expect(Collision.rectRect(rect, other)).toBe(expected);
			expect(Collision.rectRect(other, rect)).toBe(expected);
		});

		it("rectRect: doesn't modify arguments", () => {
			const other = Object.freeze({ x: 5, y: 5, w: 10, h: 10 });

			expect(() => Collision.rectRect(rect, other)).not.toThrow();
		});

		it("rectRect: returns false for invalid rect", () => {
			expect(Collision.rectRect(rect, { ...rect, x: NaN })).toBe(false);
		});
	});

	describe("circleCircle", () => {
		it.each<[string, Circle, boolean]>([
			["partial overlap", { x: 6, y: 0, radius: 3 }, true],
			["same circle", { x: 0, y: 0, radius: 5 }, true],
			["inner circle", { x: 1, y: 1, radius: 1 }, true],
			["outer circle", { x: 1, y: 1, radius: 50 }, true],
			["touching circle", { x: 6, y: 8, radius: 5 }, true],
			["zero radius circle on edge", { x: -3, y: -4, radius: 0 }, true],
			["distant circle", { x: 20, y: 0, radius: 5 }, false],
			["diagonal circle", { x: 8, y: 8, radius: 5 }, false]
		])("%s", (_, other, expected) => {
			expect(Collision.circleCircle(circle, other)).toBe(expected);
			expect(Collision.circleCircle(other, circle)).toBe(expected);
		});

		it("circleCircle: doesn't modify arguments", () => {
			const other = Object.freeze({ x: 5, y: 5, radius: 5 });

			expect(() => Collision.circleCircle(circle, other)).not.toThrow();
		});

		it("circleCircle: returns false for invalid circle", () => {
			expect(Collision.circleCircle(circle, { ...circle, x: NaN })).toBe(false);
		});
	});

	describe("rectCircle", () => {
		it.each<[string, Circle, boolean]>([
			["center inside", { x: 5, y: 5, radius: 1 }, true],
			["circle covers rect", { x: 5, y: 10, radius: 50 }, true],
			["overlaps left side", { x: -2, y: 10, radius: 3 }, true],
			["overlaps right side", { x: 12, y: 10, radius: 3 }, true],
			["overlaps top side", { x: 5, y: -2, radius: 3 }, true],
			["overlaps bottom side", { x: 5, y: 22, radius: 3 }, true],
			["touches side", { x: 15, y: 10, radius: 5 }, true],
			["touches corner", { x: 13, y: 24, radius: 5 }, true],
			["zero radius inside", { x: 5, y: 5, radius: 0 }, true],
			["distant", { x: 30, y: 10, radius: 5 }, false],
			["near corner", { x: 14, y: 24, radius: 5 }, false],
			["near negative corner", { x: -4, y: -4, radius: 5 }, false]
		])("%s", (_, circle, expected) => {
			expect(Collision.rectCircle(rect, circle)).toBe(expected);
		});

		it("rectCircle: supports negative coordinates", () => {
			const rect = { x: -20, y: -20, w: 10, h: 10 };

			expect(Collision.rectCircle(rect, { x: -8, y: -15, radius: 3 })).toBe(true);
			expect(Collision.rectCircle(rect, { x: 0, y: -15, radius: 3 })).toBe(false);
		});

		it("rectCircle: doesn't modify arguments", () => {
			expect(() => Collision.rectCircle(rect, circle)).not.toThrow();
		});

		it("rectCircle: returns false for invalid circle", () => {
			expect(Collision.rectCircle(rect, { ...circle, x: NaN })).toBe(false);
		});
	});

	const expectContact = (
		contact: Contact | null,
		x: number,
		y: number,
		depth: number
	) => {
		expect(contact).not.toBeNull();
		expect(contact.normal.x).toBeCloseTo(x);
		expect(contact.normal.y).toBeCloseTo(y);
		expect(contact.depth).toBeCloseTo(depth);
	};

	const push = (shape: Point, contact: Contact) => {
		shape.x += contact.normal.x * contact.depth;
		shape.y += contact.normal.y * contact.depth;
	};

	describe("rectRectContact", () => {
		const wall: Readonly<Rect> = Object.freeze({ x: 0, y: 0, w: 10, h: 10 });

		it.each<[string, Rect, number, number, number]>([
			["from left", { x: -3, y: 3, w: 4, h: 4 }, -1, 0, 1],
			["from right", { x: 8, y: 3, w: 4, h: 4 }, 1, 0, 2],
			["from top", { x: 3, y: -3, w: 4, h: 4 }, 0, -1, 1],
			["from bottom", { x: 3, y: 8, w: 4, h: 4 }, 0, 1, 2],
			["inside near left side", { x: 1, y: 4, w: 2, h: 2 }, -1, 0, 3],
			["through smallest axis", { x: 7, y: 9, w: 5, h: 5 }, 0, 1, 1],
			["with same centers", { x: 0, y: 0, w: 10, h: 10 }, 1, 0, 10],
			["covering wall", { x: -10, y: -5, w: 22, h: 30 }, -1, 0, 12]
		])("returns contact %s", (_, rect, x, y, depth) => {
			expectContact(Collision.rectRectContact(rect, wall), x, y, depth);
		});

		it.each<[string, Rect]>([
			["distant rect", { x: 20, y: 0, w: 5, h: 5 }],
			["rect on one axis only", { x: 2, y: 20, w: 5, h: 5 }],
			["touching side", { x: 10, y: 0, w: 5, h: 5 }],
			["touching corner", { x: 10, y: 10, w: 5, h: 5 }],
			["zero size rect on side", { x: 0, y: 5, w: 0, h: 0 }]
		])("returns null for %s", (_, rect) => {
			expect(Collision.rectRectContact(rect, wall)).toBeNull();
		});

		it("rectRectContact: inverts normal when arguments are swapped", () => {
			const rect = { x: 8, y: 3, w: 4, h: 4 };

			expectContact(Collision.rectRectContact(wall, rect), -1, 0, 2);
		});

		it("rectRectContact: doesn't validate invalid position", () => {
			// Result looks like a real contact on the other axis
			const contact = Collision.rectRectContact({ ...rect, x: NaN }, rect);

			expect(contact).toEqual({ normal: { x: 0, y: 1 }, depth: 20 });
		});
	});

	describe("circleCircleContact", () => {
		it("circleCircleContact: returns contact", () => {
			const other = { x: 6, y: 8, radius: 7 };

			expectContact(Collision.circleCircleContact(other, circle), 0.6, 0.8, 2);
		});

		it("circleCircleContact: inverts normal when arguments are swapped", () => {
			const other = { x: 6, y: 8, radius: 7 };

			expectContact(Collision.circleCircleContact(circle, other), -0.6, -0.8, 2);
		});

		it("circleCircleContact: returns contact for same centers", () => {
			expectContact(Collision.circleCircleContact(circle, circle), 1, 0, 10);
		});

		it.each<[string, Circle]>([
			["distant circle", { x: 20, y: 0, radius: 5 }],
			["touching circle", { x: 6, y: 8, radius: 5 }],
			["zero radius circle on edge", { x: 3, y: 4, radius: 0 }]
		])("returns null for %s", (_, other) => {
			expect(Collision.circleCircleContact(other, circle)).toBeNull();
		});

		it("circleCircleContact: returns null for zero radius circles with same centers", () => {
			const point = { x: 1, y: 1, radius: 0 };

			expect(Collision.circleCircleContact(point, point)).toBeNull();
		});

		it("circleCircleContact: returns NaN depth for invalid position", () => {
			expect(Collision.circleCircleContact({ ...circle, x: NaN }, circle)).toHaveProperty("depth", NaN);
		});
	});

	describe("circleRectContact", () => {
		it.each<[string, Circle, number, number, number]>([
			["left side", { x: -2, y: 10, radius: 3 }, -1, 0, 1],
			["right side", { x: 12, y: 10, radius: 3 }, 1, 0, 1],
			["top side", { x: 5, y: -2, radius: 3 }, 0, -1, 1],
			["bottom side", { x: 5, y: 22, radius: 3 }, 0, 1, 1],
			["corner", { x: 13, y: 24, radius: 7 }, 0.6, 0.8, 2],
			["center near left side", { x: 2, y: 10, radius: 1 }, -1, 0, 3],
			["center near right side", { x: 8, y: 10, radius: 1 }, 1, 0, 3],
			["center near top side", { x: 5, y: 2, radius: 1 }, 0, -1, 3],
			["center near bottom side", { x: 5, y: 18, radius: 1 }, 0, 1, 3],
			["center on side", { x: 10, y: 10, radius: 3 }, 1, 0, 3],
			["center in rect center", { x: 5, y: 10, radius: 1 }, 1, 0, 6],
			["zero radius inside", { x: 2, y: 10, radius: 0 }, -1, 0, 2]
		])("returns contact: %s", (_, circle, x, y, depth) => {
			expectContact(Collision.circleRectContact(circle, rect), x, y, depth);
		});

		it.each<[string, Circle]>([
			["distant circle", { x: 30, y: 10, radius: 5 }],
			["near corner", { x: 14, y: 24, radius: 5 }],
			["touching side", { x: 15, y: 10, radius: 5 }],
			["touching corner", { x: 13, y: 24, radius: 5 }],
			["zero radius on side", { x: 10, y: 10, radius: 0 }]
		])("returns null for %s", (_, circle) => {
			expect(Collision.circleRectContact(circle, rect)).toBeNull();
		});

		it("circleRectContact: returns NaN depth for invalid position", () => {
			expect(Collision.circleRectContact({ ...circle, x: NaN }, rect)).toHaveProperty("depth", NaN);
		});
	});

	describe("contact result", () => {
		const methods: [string, (out?: Contact) => Contact | null, () => Contact | null][] = [
			[
				"rectRectContact",
				(out) => Collision.rectRectContact(rect, rect, out),
				() => Collision.rectRectContact(rect, { x: 50, y: 50, w: 1, h: 1 }, saved)
			],
			[
				"circleCircleContact",
				(out) => Collision.circleCircleContact(circle, circle, out),
				() => Collision.circleCircleContact(circle, { x: 50, y: 50, radius: 1 }, saved)
			],
			[
				"circleRectContact",
				(out) => Collision.circleRectContact(circle, rect, out),
				() => Collision.circleRectContact({ x: 50, y: 50, radius: 1 }, rect, saved)
			]
		];
		const saved: Contact = { normal: { x: 7, y: 7 }, depth: 7 };

		it.each(methods)("%s: fills passed object", (_, hit) => {
			const out = { normal: { x: 0, y: 0 }, depth: 0 };

			expect(hit(out)).toBe(out);
			expect(out.depth).toBeGreaterThan(0);
		});

		it.each(methods)("%s: creates new object by default", (_, hit) => {
			expect(hit()).not.toBe(hit());
		});

		it.each(methods)("%s: keeps passed object without contact", (_, __, miss) => {
			expect(miss()).toBeNull();
			expect(saved).toEqual({ normal: { x: 7, y: 7 }, depth: 7 });
		});
	});

	describe("contact resolution", () => {
		const random = new Random(42);
		const position = () => random.range(-20, 20);
		const size = () => random.range(0.1, 15);
		const randomRect = (): Rect => ({ x: position(), y: position(), w: size(), h: size() });
		const randomCircle = (): Circle => ({ x: position(), y: position(), radius: size() });

		const resolve = (shape: Point, check: () => Contact | null) => {
			const contact = check();
			if (!contact)
				return false;

			expect(Math.hypot(contact.normal.x, contact.normal.y)).toBeCloseTo(1);
			push(shape, contact);
			expect(check()?.depth ?? 0).toBeCloseTo(0);
			return true;
		};

		it.each<[string, () => boolean]>([
			["rectRectContact", () => {
				const a = randomRect(), b = randomRect();
				return resolve(a, () => Collision.rectRectContact(a, b));
			}],
			["circleCircleContact", () => {
				const a = randomCircle(), b = randomCircle();
				return resolve(a, () => Collision.circleCircleContact(a, b));
			}],
			["circleRectContact", () => {
				const a = randomCircle(), b = randomRect();
				return resolve(a, () => Collision.circleRectContact(a, b));
			}]
		])("%s: removes overlap of random shapes", (_, attempt) => {
			let contacts = 0;
			for (let i = 0; i < 1000; i++)
				if (attempt())
					contacts++;

			expect(contacts).toBeGreaterThan(50);
		});
	});

	describe("rectSweep", () => {
		const body: Readonly<Rect> = Object.freeze({ x: 0, y: 0, w: 10, h: 10 });
		const target: Readonly<Rect> = Object.freeze({ x: 20, y: 0, w: 10, h: 10 });

		it.each<[string, Rect, Point, number, number, number]>([
			["left side", { x: 20, y: 0, w: 10, h: 10 }, { x: 20, y: 0 }, .5, -1, 0],
			["right side", { x: -20, y: 0, w: 10, h: 10 }, { x: -40, y: 0 }, .25, 1, 0],
			["top side", { x: 0, y: 20, w: 10, h: 10 }, { x: 0, y: 40 }, .25, 0, -1],
			["bottom side", { x: 0, y: -20, w: 10, h: 10 }, { x: 0, y: -20 }, .5, 0, 1],
			["side on diagonal way", { x: 20, y: 5, w: 10, h: 30 }, { x: 20, y: 10 }, .5, -1, 0],
			["exact corner", { x: 20, y: 20, w: 10, h: 10 }, { x: 20, y: 20 }, .5, -1, 0],
			["thin wall at high speed", { x: 500, y: -5, w: .1, h: 20 }, { x: 4900, y: 0 }, .1, -1, 0],
			["side at the end of way", { x: 20, y: 0, w: 10, h: 10 }, { x: 10, y: 0 }, 1, -1, 0],
			["touching side", { x: 10, y: 0, w: 10, h: 10 }, { x: 5, y: 0 }, 0, -1, 0],
			["touching corner", { x: 10, y: 10, w: 10, h: 10 }, { x: 5, y: 5 }, 0, -1, 0],
			["overlap while moving deeper", { x: 8, y: 0, w: 10, h: 10 }, { x: 5, y: 0 }, 0, -1, 0]
		])("hits %s", (_, target, motion, time, x, y) => {
			const sweep = Collision.rectSweep(body, motion, target);

			expect(sweep).not.toBeNull();
			expect(sweep.time).toBeCloseTo(time);
			expect(sweep.normal).toEqual({ x, y });
		});

		it.each<[string, Rect, Point]>([
			["too short way", { x: 20, y: 0, w: 10, h: 10 }, { x: 9, y: 0 }],
			["moving away", { x: 20, y: 0, w: 10, h: 10 }, { x: -50, y: 0 }],
			["passing by", { x: 20, y: 30, w: 10, h: 10 }, { x: 50, y: 0 }],
			["zero motion", { x: 20, y: 0, w: 10, h: 10 }, { x: 0, y: 0 }],
			["zero motion with overlap", { x: 5, y: 0, w: 10, h: 10 }, { x: 0, y: 0 }],
			["moving out of overlap", { x: 8, y: 0, w: 10, h: 10 }, { x: -5, y: 0 }],
			["moving away from touching side", { x: 10, y: 0, w: 10, h: 10 }, { x: -5, y: 0 }],
			["moving along touching side", { x: 10, y: 0, w: 10, h: 10 }, { x: 0, y: 5 }],
			["sliding past along side", { x: 20, y: 10, w: 10, h: 10 }, { x: 50, y: 0 }],
			["grazing corner", { x: 20, y: 0, w: 10, h: 10 }, { x: 20, y: 20 }]
		])("returns null: %s", (_, target, motion) => {
			expect(Collision.rectSweep(body, motion, target)).toBeNull();
		});

		it("rectSweep: ignores float error of touching side", () => {
			const rect = { x: .1 + .2 - .1, y: 0, w: .1, h: 1 };
			const wall = { x: .3, y: 0, w: 1, h: 1 };

			expect(Collision.rectSweep(rect, { x: -1, y: 0 }, wall)).toBeNull();
			expect(Collision.rectSweep(rect, { x: 1, y: 0 }, wall).time).toBeCloseTo(0);
		});

		it("rectSweep: fills passed object only on hit", () => {
			const out: Sweep = { time: 7, normal: { x: 7, y: 7 } };

			expect(Collision.rectSweep(body, { x: 1, y: 0 }, target, out)).toBeNull();
			expect(out).toEqual({ time: 7, normal: { x: 7, y: 7 } });

			expect(Collision.rectSweep(body, { x: 20, y: 0 }, target, out)).toBe(out);
			expect(out).toEqual({ time: .5, normal: { x: -1, y: 0 } });
		});

		it("rectSweep: matches positions along random ways", () => {
			const random = new Random(13);
			const position = () => random.range(-30, 30);
			const size = () => random.range(1, 15);
			const overlaps = (a: Rect, b: Rect) =>
				Collision.isCrossing(a.x, a.w, b.x, b.w) && Collision.isCrossing(a.y, a.h, b.y, b.h);
			let hits = 0;

			for (let i = 0; i < 2000; i++) {
				const rect = { x: position(), y: position(), w: size(), h: size() };
				const wall = { x: position(), y: position(), w: size(), h: size() };
				const motion = { x: position() * 2, y: position() * 2 };
				if (overlaps(rect, wall))
					continue;

				const sweep = Collision.rectSweep(rect, motion, wall);
				const end = sweep ? sweep.time : 1;

				// No overlap before the hit
				for (let step = 0; step <= 50; step++) {
					const time = end * step / 50;
					const moved = { ...rect, x: rect.x + motion.x * time, y: rect.y + motion.y * time };
					expect(overlaps(moved, wall)).toBe(false);
				}

				if (!sweep)
					continue;

				// Touching at the hit
				const moved = { ...rect, x: rect.x + motion.x * end, y: rect.y + motion.y * end };
				const wide = { x: wall.x - 1e-6, y: wall.y - 1e-6, w: wall.w + 2e-6, h: wall.h + 2e-6 };
				expect(Collision.rectRect(moved, wide)).toBe(true);
				hits++;
			}

			expect(hits).toBeGreaterThan(50);
		});

		it("rectSweep: returns null for invalid motion", () => {
			expect(Collision.rectSweep(body, { x: NaN, y: 0 }, target)).toBeNull();
		});

		it("rectSweep: returns NaN time for invalid target", () => {
			const sweep = Collision.rectSweep(body, { x: 5, y: 0 }, { ...target, x: NaN });

			expect(sweep.time).toBeNaN();
		});
	});

	describe("isCrossing", () => {
		it.each<[string, number, boolean]>([
			["overlapping segments", 5, true],
			["same segments", 0, true],
			["touching segments", 10, false],
			["distant segments", 20, false],
			["invalid position", NaN, false]
		])("isCrossing: handles %s", (_, position, expected) => {
			expect(Collision.isCrossing(0, 10, position, 10)).toBe(expected);
			expect(Collision.isCrossing(position, 10, 0, 10)).toBe(expected);
		});
	});
});
