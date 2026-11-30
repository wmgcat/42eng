import {
	describe,
	it,
	expect,
	afterEach,
	vi
} from "vitest";
import Movement from "./movement";
import Random from "./random";
import type { Point, Rect, Move } from "./shapes";

describe("Movement", () => {
	it("create: exports movement class", () => {
		expect(Movement).toBeDefined();
	});

	afterEach(() => vi.restoreAllMocks());

	const player: Readonly<Rect> = Object.freeze({ x: 0, y: 0, w: 10, h: 10 });

	const expectMove = (
		move: Move,
		x: number,
		y: number,
		normalX: number,
		normalY: number
	) => {
		expect(move.x).toBeCloseTo(x);
		expect(move.y).toBeCloseTo(y);
		expect(move.normal).toEqual({ x: normalX, y: normalY });
	};

	describe("slide", () => {
		const wall: Readonly<Rect> = Object.freeze({ x: 20, y: -50, w: 1, h: 100 });

		it("slide: moves freely without walls", () => {
			expectMove(Movement.slide(player, { x: 5, y: -7 }, []), 5, -7, 0, 0);
		});

		it.each<[string, Rect, Point, number, number, number, number]>([
			["right", { x: 20, y: 0, w: 5, h: 10 }, { x: 30, y: 0 }, 10, 0, -1, 0],
			["left", { x: -20, y: 0, w: 5, h: 10 }, { x: -30, y: 0 }, -15, 0, 1, 0],
			["bottom", { x: 0, y: 20, w: 10, h: 5 }, { x: 0, y: 30 }, 0, 10, 0, -1],
			["top", { x: 0, y: -20, w: 10, h: 5 }, { x: 0, y: -30 }, 0, -15, 0, 1]
		])("stops at wall on %s side", (_, wall, motion, x, y, normalX, normalY) => {
			expectMove(Movement.slide(player, motion, [wall]), x, y, normalX, normalY);
		});

		it("slide: doesn't pass through thin wall at high speed", () => {
			expectMove(Movement.slide(player, { x: 100000, y: 0 }, [wall]), 10, 0, -1, 0);
		});

		it("slide: slides along wall", () => {
			expectMove(Movement.slide(player, { x: 30, y: 15 }, [wall]), 10, 15, -1, 0);
		});

		it("slide: stops in inner corner", () => {
			const floor = { x: -50, y: 20, w: 100, h: 1 };

			expectMove(Movement.slide(player, { x: 30, y: 30 }, [wall, floor]), 10, 10, -1, -1);
		});

		it("slide: stops at the nearest wall in any order", () => {
			const near = { x: 15, y: 0, w: 1, h: 10 };

			expectMove(Movement.slide(player, { x: 30, y: 0 }, [wall, near]), 5, 0, -1, 0);
			expectMove(Movement.slide(player, { x: 30, y: 0 }, [near, wall]), 5, 0, -1, 0);
		});

		it("slide: blocks touching wall only in its direction", () => {
			const wall = { x: 10, y: 0, w: 5, h: 10 };

			expectMove(Movement.slide(player, { x: 5, y: 0 }, [wall]), 0, 0, -1, 0);
			expectMove(Movement.slide(player, { x: -5, y: 0 }, [wall]), -5, 0, 0, 0);
			expectMove(Movement.slide(player, { x: 0, y: 5 }, [wall]), 0, 5, 0, 0);
		});

		it("slide: walks over seams of floor", () => {
			const floor = [0, 1, 2, 3].map(i => ({ x: i * 10, y: 10, w: 10, h: 10 }));
			let body = { ...player };

			for (let i = 0; i < 10; i++) {
				const move = Movement.slide(body, { x: 2.5, y: 1 }, floor);
				expect(move.normal).toEqual({ x: 0, y: -1 });
				body = { ...body, x: move.x, y: move.y };
			}

			expect(body.x).toBeCloseTo(25);
			expect(body.y).toBeCloseTo(0);
		});

		it("slide: doesn't stick with fractional coordinates", () => {
			const wall = { x: 0.7, y: -50, w: 1, h: 100 };
			const body = { x: 0, y: 0, w: 0.1, h: 0.1 };
			const first = Movement.slide(body, { x: 5, y: 0 }, [wall]);
			const second = Movement.slide({ ...body, x: first.x }, { x: 5, y: 3 }, [wall]);

			expectMove(second, 0.6, 3, -1, 0);
		});

		it("slide: doesn't stop at wall behind the way", () => {
			expectMove(Movement.slide(player, { x: 10, y: 0 }, [wall]), 10, 0, 0, 0);
		});

		it("slide: ignores overlapping wall", () => {
			const wall = { x: 5, y: 5, w: 10, h: 10 };

			expectMove(Movement.slide(player, { x: 3, y: 3 }, [wall]), 3, 3, 0, 0);
		});

		it("slide: keeps position without motion", () => {
			expectMove(Movement.slide(player, { x: 0, y: 0 }, [wall]), 0, 0, 0, 0);
		});

		it("slide: fills passed object", () => {
			const out = { x: 7, y: 7, normal: { x: 1, y: 1 } };

			expect(Movement.slide(player, { x: 1, y: 2 }, [], out)).toBe(out);
			expectMove(out, 1, 2, 0, 0);
		});

		it("slide: doesn't modify arguments", () => {
			const motion = Object.freeze({ x: 30, y: 0 });
			const walls = Object.freeze([wall]);

			expect(() => Movement.slide(player, motion, walls)).not.toThrow();
		});

		it("slide: doesn't validate invalid motion", () => {
			const move = Movement.slide(player, { x: NaN, y: 0 }, []);

			expect(move.x).toBeNaN();
			expect(move.y).toBe(0);
		});
	});

	describe("slideGrid", () => {
		const tiles = (...list: [number, number][]) =>
			(column: number, row: number) =>
				list.some(([x, y]) => x === column && y === row);

		it("slideGrid: moves freely on empty grid", () => {
			expectMove(Movement.slideGrid(player, { x: 25, y: -37 }, 10, tiles()), 25, -37, 0, 0);
		});

		it.each<[string, [number, number], Point, number, number, number, number]>([
			["right", [3, 0], { x: 100, y: 0 }, 20, 0, -1, 0],
			["left", [-3, 0], { x: -100, y: 0 }, -20, 0, 1, 0],
			["bottom", [0, 3], { x: 0, y: 100 }, 0, 20, 0, -1],
			["top", [0, -3], { x: 0, y: -100 }, 0, -20, 0, 1]
		])("stops at tile on %s side", (_, tile, motion, x, y, normalX, normalY) => {
			const move = Movement.slideGrid(player, motion, 10, tiles(tile));

			expectMove(move, x, y, normalX, normalY);
		});

		it("slideGrid: checks every tile along the rect side", () => {
			const body = { x: 0, y: 0, w: 10, h: 35 };

			expectMove(Movement.slideGrid(body, { x: 50, y: 0 }, 10, tiles([3, 2])), 20, 0, -1, 0);
		});

		it("slideGrid: walks over floor", () => {
			const floor = (_: number, row: number) => row === 1;

			expectMove(Movement.slideGrid(player, { x: 25, y: 5 }, 10, floor), 25, 0, 0, -1);
		});

		it("slideGrid: passes through gap of the same size", () => {
			const wall = (column: number, row: number) => column === 3 && row !== 0;

			expectMove(Movement.slideGrid(player, { x: 50, y: 0 }, 10, wall), 50, 0, 0, 0);
		});

		it("slideGrid: blocks touching tile", () => {
			expectMove(Movement.slideGrid(player, { x: 5, y: 0 }, 10, tiles([1, 0])), 0, 0, -1, 0);
		});

		it("slideGrid: ignores overlapping tile", () => {
			expectMove(Movement.slideGrid(player, { x: 5, y: 0 }, 10, tiles([0, 0])), 5, 0, 0, 0);
		});

		it("slideGrid: doesn't check tiles without motion", () => {
			const isSolid = vi.fn(() => true);

			expectMove(Movement.slideGrid(player, { x: 0, y: 0 }, 10, isSolid), 0, 0, 0, 0);
			expect(isSolid).not.toHaveBeenCalled();
		});

		it.each([0, -1, NaN, Infinity])("slideGrid: rejects tile size %s", (size) => {
			expect(() => Movement.slideGrid(player, { x: 1, y: 0 }, size, tiles())).toThrow();
		});

		it.each([NaN, Infinity, -Infinity])("slideGrid: rejects motion %s", (value) => {
			expect(() => Movement.slideGrid(player, { x: value, y: 0 }, 10, tiles())).toThrow();
			expect(() => Movement.slideGrid(player, { x: 0, y: value }, 10, tiles())).toThrow();
		});

		it("slideGrid: matches slide on random maps", () => {
			const random = new Random(7);
			const size = 8;
			let blocked = 0;

			for (let i = 0; i < 300; i++) {
				const solid = new Set<string>();
				const walls: Rect[] = [];

				for (let column = -10; column <= 10; column++)
					for (let row = -10; row <= 10; row++)
						if (random.rand() < .15) {
							solid.add(`${column}:${row}`);
							walls.push({ x: column * size, y: row * size, w: size, h: size });
						}

				const body = {
					x: random.range(-30, 30), y: random.range(-30, 30),
					w: random.range(1, 20), h: random.range(1, 20)
				};
				const motion = { x: random.range(-30, 30), y: random.range(-30, 30) };
				const expected = Movement.slide(body, motion, walls);
				const move = Movement.slideGrid(
					body, motion, size,
					(column, row) => solid.has(`${column}:${row}`)
				);

				expectMove(move, expected.x, expected.y, expected.normal.x, expected.normal.y);
				if (move.normal.x || move.normal.y)
					blocked++;
			}

			expect(blocked).toBeGreaterThan(50);
		});
	});
});
