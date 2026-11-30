import {
	describe,
	it,
	expect,
	beforeEach
} from "vitest";
import SpatialHash from "./spatial-hash";
import Collision from "./collision";
import Random from "./random";
import type { Rect } from "./shapes";

describe("SpatialHash", () => {
	let hash: SpatialHash<string>;

	const rect = (x: number, y: number, w = 4, h = 4): Rect => ({ x, y, w, h });
	const find = (area: Rect, mask?: number) => hash.query(area, mask).sort();

	const fill = () => {
		for (let i = 0; i < 20; i++)
			hash.insert(`far-${i}`, rect(1000 + i * 20, 1000));
	};

	beforeEach(() => {
		hash = new SpatialHash(10);
		fill();
	});

	it("create: is empty", () => {
		const hash = new SpatialHash(10);

		expect(hash.size).toBe(0);
		expect(hash.query(rect(0, 0))).toEqual([]);
	});

	it.each([0, -1, NaN, Infinity])("create: rejects cell size %s", (size) => {
		expect(() => new SpatialHash(size)).toThrow();
	});

	it("size: returns items count", () => {
		hash.insert("a", rect(0, 0));
		hash.insert("b", rect(0, 0));

		expect(hash.size).toBe(22);
	});

	it("size: doesn't count the same item twice", () => {
		hash.insert("a", rect(0, 0));
		hash.insert("a", rect(5, 5));

		expect(hash.size).toBe(21);
	});

	it("insert: adds item", () => {
		hash.insert("a", rect(0, 0));

		expect(hash.size).toBe(21);
		expect(find(rect(2, 2))).toEqual(["a"]);
	});

	it("insert: moves existing item", () => {
		hash.insert("a", rect(0, 0));
		hash.insert("a", rect(100, 100));

		expect(hash.size).toBe(21);
		expect(find(rect(0, 0))).toEqual([]);
		expect(find(rect(100, 100))).toEqual(["a"]);
	});

	it("insert: updates bounds inside the same cell", () => {
		hash.insert("a", rect(0, 0, 1, 1));
		hash.insert("a", rect(8, 8, 1, 1));

		expect(find(rect(0, 0, 2, 2))).toEqual([]);
		expect(find(rect(7, 7, 2, 2))).toEqual(["a"]);
	});

	it("insert: copies bounds", () => {
		const bounds = rect(0, 0);
		hash.insert("a", bounds);
		bounds.x = 100;

		expect(find(rect(0, 0))).toEqual(["a"]);
	});

	it.each([NaN, Infinity, -Infinity])("insert: rejects bounds with %s", (value) => {
		expect(() => hash.insert("a", rect(value, 0))).toThrow();
		expect(() => hash.insert("a", rect(0, value))).toThrow();
		expect(() => hash.insert("a", rect(0, 0, value, 1))).toThrow();
		expect(() => hash.insert("a", rect(0, 0, 1, value))).toThrow();
		expect(hash.size).toBe(20);
	});

	it("query: finds only overlapping items in one cell", () => {
		hash.insert("a", rect(0, 0, 2, 2));
		hash.insert("b", rect(7, 7, 2, 2));

		expect(find(rect(1, 1, 2, 2))).toEqual(["a"]);
	});

	it("query: returns item from many cells once", () => {
		hash.insert("a", rect(0, 0, 35, 35));

		expect(find(rect(0, 0, 25, 25))).toEqual(["a"]);
		expect(find(rect(0, 0, 25, 25))).toEqual(["a"]);
	});

	it("query: finds touching item on cell border", () => {
		hash.insert("a", rect(0, 0, 10, 10));

		expect(find(rect(10, 0))).toEqual(["a"]);
		expect(find(rect(10, 10))).toEqual(["a"]);
		expect(find(rect(10.1, 0))).toEqual([]);
	});

	it("query: finds item which starts on cell border", () => {
		hash.insert("a", rect(10, 10));

		expect(find(rect(6, 6))).toEqual(["a"]);
	});

	it("query: supports negative cells", () => {
		hash.insert("a", rect(-25, -25));
		hash.insert("b", rect(-3, -3, 6, 6));

		expect(find(rect(-24, -24, 1, 1))).toEqual(["a"]);
		expect(find(rect(-2, -2, 1, 1))).toEqual(["b"]);
		expect(find(rect(1, 1, 1, 1))).toEqual(["b"]);
	});

	it("query: supports huge area", () => {
		hash.insert("a", rect(0, 0));

		expect(hash.query(rect(-1e9, -1e9, 2e9, 2e9))).toHaveLength(21);
	});

	it("query: rejects infinite area", () => {
		expect(() => hash.query(rect(0, 0, Infinity, 1))).toThrow();
	});

	it("query: clears and fills passed array", () => {
		hash.insert("a", rect(0, 0));
		const out = ["old", "values"];

		expect(hash.query(rect(0, 0), SpatialHash.ALL, out)).toBe(out);
		expect(out).toEqual(["a"]);

		hash.query(rect(50, 50), SpatialHash.ALL, out);
		expect(out).toEqual([]);
	});

	it("query: finds items with common layer bits", () => {
		const PLAYER = 1, ENEMY = 2, WALL = 4;

		hash.insert("player", rect(0, 0), PLAYER);
		hash.insert("enemy", rect(1, 1), ENEMY);
		hash.insert("wall", rect(2, 2), WALL);
		hash.insert("trap", rect(2, 2), ENEMY | WALL);

		expect(find(rect(0, 0), ENEMY)).toEqual(["enemy", "trap"]);
		expect(find(rect(0, 0), PLAYER | WALL)).toEqual(["player", "trap", "wall"]);
		expect(find(rect(0, 0))).toEqual(["enemy", "player", "trap", "wall"]);
		expect(find(rect(0, 0), 0)).toEqual([]);
		expect(find(rect(0, 0), 8)).toEqual([]);
	});

	it("query: uses the first layer by default", () => {
		hash.insert("a", rect(0, 0));

		expect(find(rect(0, 0), 1)).toEqual(["a"]);
		expect(find(rect(0, 0), 2)).toEqual([]);
	});

	it("query: supports the highest bit", () => {
		hash.insert("a", rect(0, 0), 1 << 31);

		expect(find(rect(0, 0), 1 << 31)).toEqual(["a"]);
		expect(find(rect(0, 0))).toEqual(["a"]);
	});

	it("insert: changes layer of existing item", () => {
		hash.insert("a", rect(0, 0), 1);
		hash.insert("a", rect(0, 0), 2);

		expect(find(rect(0, 0), 1)).toEqual([]);
		expect(find(rect(0, 0), 2)).toEqual(["a"]);
	});

	it("remove: removes item from all cells", () => {
		hash.insert("a", rect(0, 0, 35, 35));
		hash.insert("b", rect(0, 0));

		expect(hash.remove("a")).toBe(true);
		expect(hash.size).toBe(21);
		expect(find(rect(0, 0, 25, 25))).toEqual(["b"]);
	});

	it("remove: returns false for unknown item", () => {
		expect(hash.remove("unknown")).toBe(false);
		expect(hash.size).toBe(20);
	});

	it("reset: removes all items", () => {
		hash.insert("a", rect(0, 0));
		hash.reset();

		expect(hash.size).toBe(0);
		expect(find(rect(0, 0))).toEqual([]);

		hash.insert("a", rect(0, 0));
		expect(find(rect(0, 0))).toEqual(["a"]);
	});

	it("reset: handles empty hash", () => {
		const hash = new SpatialHash(10);
		hash.reset();

		expect(hash.size).toBe(0);
	});

	it("query: matches full search after random changes", () => {
		const hash = new SpatialHash<number>(8);
		const items = new Map<number, { bounds: Rect; layer: number }>();
		const random = new Random(99);
		const randomRect = () => rect(
			random.range(-100, 100), random.range(-100, 100),
			random.range(0, 30), random.range(0, 30)
		);
		let found = 0;

		for (let i = 0; i < 3000; i++) {
			const id = random.int(0, 150);

			if (random.rand() < .2) {
				expect(hash.remove(id)).toBe(items.delete(id));
			} else {
				const value = { bounds: randomRect(), layer: random.int(1, 7) };
				hash.insert(id, value.bounds, value.layer);
				items.set(id, value);
			}

			const area = randomRect();
			const mask = random.int(1, 7);
			const expected = [...items]
				.filter(([, value]) => (value.layer & mask) !== 0 && Collision.rectRect(area, value.bounds))
				.map(([id]) => id);
			const result = hash.query(area, mask);

			expect(result.sort((a, b) => a - b)).toEqual(expected.sort((a, b) => a - b));
			found += result.length;
		}

		expect(hash.size).toBe(items.size);
		expect(found).toBeGreaterThan(500);
	});

	it("query: ignores item without layer", () => {
		hash.insert("a", rect(0, 0), 0);

		expect(find(rect(0, 0))).toEqual([]);
	});

	it("query: finds nothing with invalid mask", () => {
		hash.insert("a", rect(0, 0));

		expect(find(rect(0, 0), NaN)).toEqual([]);
	});
});
