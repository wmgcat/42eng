import {
	describe,
	it,
	expect
} from "vitest";
import Raycast from "./raycast";
import Collision from "./collision";
import Random from "./random";
import type {
	Point,
	Rect,
	Circle,
	Segment,
	Hit
} from "./shapes";

describe("Raycast", () => {
	it("create: exports raycast class", () => {
		expect(Raycast).toBeDefined();
	});

	const ray = (x1: number, y1: number, x2: number, y2: number): Segment => ({
		start: { x: x1, y: y1 },
		end: { x: x2, y: y2 }
	});

	const expectHit = (
		hit: Hit | null,
		distance: number,
		point: [number, number],
		normal: [number, number]
	) => {
		expect(hit).not.toBeNull();
		expect(hit.distance).toBeCloseTo(distance);
		expect(hit.point.x).toBeCloseTo(point[0]);
		expect(hit.point.y).toBeCloseTo(point[1]);
		expect(hit.normal.x).toBeCloseTo(normal[0]);
		expect(hit.normal.y).toBeCloseTo(normal[1]);
	};

	describe("segment", () => {
		const wall = ray(10, -5, 10, 5);

		it.each<[string, Segment, Segment, number, [number, number], [number, number]]>([
			["crossing", ray(0, 0, 20, 0), wall, 10, [10, 0], [-1, 0]],
			["crossing from other side", ray(20, 0, 0, 0), wall, 10, [10, 0], [1, 0]],
			["crossing reversed segment", ray(0, 0, 20, 0), ray(10, 5, 10, -5), 10, [10, 0], [-1, 0]],
			["diagonal", ray(0, 0, 8, 8), ray(0, 8, 8, 0), Math.hypot(4, 4), [4, 4], [-Math.SQRT1_2, -Math.SQRT1_2]],
			["with ray end", ray(0, 0, 10, 0), wall, 10, [10, 0], [-1, 0]],
			["segment end", ray(0, 5, 20, 5), wall, 10, [10, 5], [-1, 0]],
			["on same line", ray(0, 0, 20, 0), ray(15, 0, 5, 0), 5, [5, 0], [-1, 0]],
			["touching on same line", ray(0, 0, 10, 0), ray(10, 0, 15, 0), 10, [10, 0], [-1, 0]],
			["zero length segment", ray(0, 0, 20, 0), ray(7, 0, 7, 0), 7, [7, 0], [-1, 0]],
			["from start on segment", ray(10, 0, 20, 0), wall, 0, [10, 0], [0, 0]],
			["from start inside same line", ray(7, 0, 20, 0), ray(5, 0, 15, 0), 0, [7, 0], [0, 0]],
			["zero length ray on segment", ray(10, 2, 10, 2), wall, 0, [10, 2], [0, 0]]
		])("hits %s", (_, from, target, distance, point, normal) => {
			expectHit(Raycast.segment(from, target), distance, point, normal);
		});

		it.each<[string, Segment, Segment]>([
			["too short ray", ray(0, 0, 9, 0), wall],
			["segment behind", ray(0, 0, -20, 0), wall],
			["passing by", ray(0, 6, 20, 6), wall],
			["parallel segment", ray(0, 0, 20, 0), ray(0, 1, 20, 1)],
			["segment behind on same line", ray(0, 0, 20, 0), ray(-10, 0, -5, 0)],
			["segment ahead on same line", ray(0, 0, 4, 0), ray(5, 0, 10, 0)],
			["zero length segment aside", ray(0, 0, 20, 0), ray(7, 1, 7, 1)],
			["zero length ray", ray(0, 0, 0, 0), wall]
		])("returns null: %s", (_, from, target) => {
			expect(Raycast.segment(from, target)).toBeNull();
		});

		it("segment: crosses symmetrically on random segments", () => {
			const random = new Random(5);
			const next = () => random.range(-10, 10);
			let hits = 0;

			for (let i = 0; i < 1000; i++) {
				const a = ray(next(), next(), next(), next());
				const b = ray(next(), next(), next(), next());
				const first = Raycast.segment(a, b);
				const second = Raycast.segment(b, a);

				expect(first === null).toBe(second === null);
				if (!first)
					continue;

				expect(first.point.x).toBeCloseTo(second.point.x);
				expect(first.point.y).toBeCloseTo(second.point.y);
				hits++;
			}

			expect(hits).toBeGreaterThan(50);
		});

		it("segment: returns NaN distance for invalid ray end", () => {
			const hit = Raycast.segment(ray(-9, 0, NaN, 0), { start: { x: 1, y: -1 }, end: { x: 1, y: 1 } });

			expect(hit.distance).toBeNaN();
		});
	});

	describe("rect", () => {
		const rect: Readonly<Rect> = Object.freeze({ x: 10, y: -5, w: 10, h: 10 });

		it.each<[string, Segment, number, [number, number], [number, number]]>([
			["left side", ray(0, 0, 30, 0), 10, [10, 0], [-1, 0]],
			["right side", ray(30, 0, 0, 0), 10, [20, 0], [1, 0]],
			["top side", ray(15, -15, 15, 15), 10, [15, -5], [0, -1]],
			["bottom side", ray(15, 15, 15, -15), 10, [15, 5], [0, 1]],
			["side on diagonal way", ray(0, -2, 20, 2), Math.hypot(10, 2), [10, 0], [-1, 0]],
			["exact corner", ray(5, -10, 15, 0), Math.hypot(5, 5), [10, -5], [-1, 0]],
			["grazed corner", ray(5, 0, 15, -10), Math.hypot(5, 5), [10, -5], [-1, 0]],
			["along side", ray(0, -5, 30, -5), 10, [10, -5], [-1, 0]],
			["with ray end", ray(0, 0, 10, 0), 10, [10, 0], [-1, 0]],
			["from inside", ray(15, 0, 30, 0), 0, [15, 0], [0, 0]],
			["from side outwards", ray(10, 0, 0, 0), 0, [10, 0], [0, 0]],
			["zero length ray inside", ray(15, 0, 15, 0), 0, [15, 0], [0, 0]]
		])("hits %s", (_, from, distance, point, normal) => {
			expectHit(Raycast.rect(from, rect), distance, point, normal);
		});

		it.each<[string, Segment]>([
			["too short ray", ray(0, 0, 9, 0)],
			["rect behind", ray(0, 0, -30, 0)],
			["rect behind on diagonal", ray(25, 10, 35, 20)],
			["passing by", ray(0, 6, 30, 6)],
			["passing near corner", ray(5, -11, 15, -1.1 - 10)],
			["vertical ray aside", ray(9, -15, 9, 15)],
			["zero length ray outside", ray(0, 0, 0, 0)]
		])("returns null: %s", (_, from) => {
			expect(Raycast.rect(from, rect)).toBeNull();
		});

		it("rect: returns NaN distance for invalid ray end", () => {
			const hit = Raycast.rect(ray(-9, 0, NaN, 0), { x: -5, y: -5, w: 10, h: 10 });

			expect(hit.distance).toBeNaN();
		});
	});

	describe("circle", () => {
		const circle: Readonly<Circle> = Object.freeze({ x: 10, y: 0, radius: 5 });

		it.each<[string, Segment, number, [number, number], [number, number]]>([
			["from left", ray(0, 0, 30, 0), 5, [5, 0], [-1, 0]],
			["from right", ray(30, 0, 0, 0), 15, [15, 0], [1, 0]],
			["from top", ray(10, -20, 10, 20), 15, [10, -5], [0, -1]],
			["aside of center", ray(0, 3, 30, 3), 6, [6, 3], [-.8, .6]],
			["tangent", ray(0, 5, 30, 5), 10, [10, 5], [0, 1]],
			["with ray end", ray(0, 0, 5, 0), 5, [5, 0], [-1, 0]],
			["from inside", ray(10, 1, 30, 1), 0, [10, 1], [0, 0]],
			["from edge outwards", ray(5, 0, 0, 0), 0, [5, 0], [0, 0]]
		])("hits %s", (_, from, distance, point, normal) => {
			expectHit(Raycast.circle(from, circle), distance, point, normal);
		});

		it("circle: hits zero radius circle", () => {
			const point = { x: 7, y: 0, radius: 0 };

			expectHit(Raycast.circle(ray(0, 0, 20, 0), point), 7, [7, 0], [-1, 0]);
		});

		it.each<[string, Segment]>([
			["too short ray", ray(0, 0, 4.9, 0)],
			["circle behind", ray(0, 0, -30, 0)],
			["passing by", ray(0, 5.1, 30, 5.1)],
			["zero length ray outside", ray(0, 0, 0, 0)]
		])("returns null: %s", (_, from) => {
			expect(Raycast.circle(from, circle)).toBeNull();
		});

		it("circle: returns NaN distance for invalid ray end", () => {
			const hit = Raycast.circle(ray(-9, 0, NaN, 0), { x: 0, y: 0, radius: 5 });

			expect(hit.distance).toBeNaN();
		});
	});

	describe("hit result", () => {
		const through = ray(0, 0, 20, 0);
		const away = ray(0, 0, -20, 0);
		const methods: [string, (from: Segment, out?: Hit) => Hit | null][] = [
			["segment", (from, out) => Raycast.segment(from, ray(10, -5, 10, 5), out)],
			["rect", (from, out) => Raycast.rect(from, { x: 10, y: -5, w: 5, h: 10 }, out)],
			["circle", (from, out) => Raycast.circle(from, { x: 15, y: 0, radius: 5 }, out)]
		];
		const empty = (): Hit => ({ distance: 7, point: { x: 7, y: 7 }, normal: { x: 7, y: 7 } });

		it.each(methods)("%s: fills passed object", (_, cast) => {
			const out = empty();

			expect(cast(through, out)).toBe(out);
			expectHit(out, 10, [10, 0], [-1, 0]);
		});

		it.each(methods)("%s: keeps passed object without hit", (_, cast) => {
			const out = empty();

			expect(cast(away, out)).toBeNull();
			expect(out).toEqual(empty());
		});

		it.each(methods)("%s: creates new object by default", (_, cast) => {
			expect(cast(through)).not.toBe(cast(through));
		});
	});

	describe("random rays", () => {
		const random = new Random(21);
		const next = () => random.range(-20, 20);

		const check = (contains: (point: Point) => boolean, from: Segment, hit: Hit | null) => {
			const length = Math.hypot(from.end.x - from.start.x, from.end.y - from.start.y);
			const end = hit ? hit.distance / length : 1;

			// Ray is outside before the hit
			for (let step = 0; step < 50; step++) {
				const time = end * step / 50;
				const point = {
					x: from.start.x + (from.end.x - from.start.x) * time,
					y: from.start.y + (from.end.y - from.start.y) * time
				};
				if (end > 0)
					expect(contains(point)).toBe(false);
			}
		};

		it("rect: returns the first hit", () => {
			let hits = 0;

			for (let i = 0; i < 1000; i++) {
				const from = ray(next(), next(), next(), next());
				const rect = { x: next(), y: next(), w: random.range(1, 15), h: random.range(1, 15) };
				const hit = Raycast.rect(from, rect);

				check(point => Collision.pointRect(point, rect), from, hit);
				if (!hit)
					continue;

				const wide = { x: rect.x - 1e-6, y: rect.y - 1e-6, w: rect.w + 2e-6, h: rect.h + 2e-6 };
				expect(Collision.pointRect(hit.point, wide)).toBe(true);
				hits++;
			}

			expect(hits).toBeGreaterThan(50);
		});

		it("circle: returns the first hit", () => {
			let hits = 0;

			for (let i = 0; i < 1000; i++) {
				const from = ray(next(), next(), next(), next());
				const circle = { x: next(), y: next(), radius: random.range(1, 10) };
				const hit = Raycast.circle(from, circle);

				check(point => Collision.pointCircle(point, circle), from, hit);
				if (!hit)
					continue;

				const wide = { ...circle, radius: circle.radius + 1e-6 };
				expect(Collision.pointCircle(hit.point, wide)).toBe(true);
				hits++;
			}

			expect(hits).toBeGreaterThan(50);
		});
	});
});
