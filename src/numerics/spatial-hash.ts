import Mathf from "./mathf";
import Collision from "./collision";
import type { Rect } from "./shapes";

interface Entry<T> {
	item: T;
	bounds: Rect;
	layer: number;
	left: number;
	right: number;
	top: number;
	bottom: number;
	visit: number;
}

class SpatialHash<T> {
	/**
	 * Mask with all layers
	*/
	public static readonly ALL = -1;

	private cellSize: number;
	private entries = new Map<T, Entry<T>>();
	private columns = new Map<number, Map<number, Set<Entry<T>>>>();
	private visits = 0;

	/**
	 * Create spatial hash
	 * @param cellSize - Cell width and height
	*/
	public constructor(cellSize: number) {
		if (!Number.isFinite(cellSize) || cellSize <= 0)
			throw new Error("Cell size must be greater than zero");

		this.cellSize = cellSize;
	}

	/**
	 * Get items count
	*/
	public get size(): number {
		return this.entries.size;
	}

	/**
	 * Insert item or update it
	 * @param item - Item
	 * @param bounds - Item area
	 * @param layer - Item layer bits
	*/
	public insert(
		item: T,
		bounds: Rect,
		layer: number = 1
	): boolean {
		this.validate(bounds);

		const { x, y, w, h } = bounds;
		const left = this.cell(x);
		const right = this.cell(x + w);
		const top = this.cell(y);
		const bottom = this.cell(y + h);
		let entry = this.entries.get(item);

		const moved = !entry
			|| entry.left !== left || entry.right !== right
			|| entry.top !== top || entry.bottom !== bottom;

		if (!entry) {
			entry = {
				item, layer, left, right, top, bottom,
				bounds: { x, y, w, h },
				visit: 0
			};
			this.entries.set(item, entry);
		} else {
			if (moved)
				this.unlink(entry);

			entry.layer = layer;
			entry.bounds.x = x;
			entry.bounds.y = y;
			entry.bounds.w = w;
			entry.bounds.h = h;
		}

		if (moved) {
			entry.left = left;
			entry.right = right;
			entry.top = top;
			entry.bottom = bottom;
			this.link(entry);
		}

		return true;
	}

	/**
	 * Remove item
	 * @param item - Item
	 * @returns False if there is no such item
	*/
	public remove(item: T): boolean {
		const entry = this.entries.get(item);
		if (!entry)
			return false;

		this.unlink(entry);
		return this.entries.delete(item);
	}

	/**
	 * Find items which overlap or touch the area, in any order
	 * @param area - Area
	 * @param mask - Layers to find
	 * @param out - Result array, it's cleared before search
	*/
	public query(
		area: Rect,
		mask: number = SpatialHash.ALL,
		out: T[] = []
	): T[] {
		this.validate(area);
		out.length = 0;

		const left = this.cell(area.x);
		const right = this.cell(area.x + area.w);
		const top = this.cell(area.y);
		const bottom = this.cell(area.y + area.h);
		const visit = ++this.visits;

		if ((right - left + 1) * (bottom - top + 1) > this.entries.size) {
			for (const entry of this.entries.values())
				this.collect(entry, area, mask, visit, out);
			return out;
		}

		for (let column = left; column <= right; column++) {
			const rows = this.columns.get(column);
			if (!rows)
				continue;

			for (let row = top; row <= bottom; row++) {
				const cell = rows.get(row);
				if (!cell)
					continue;

				for (const entry of cell)
					this.collect(entry, area, mask, visit, out);
			}
		}

		return out;
	}

	/**
	 * Remove all items
	*/
	public reset(): boolean {
		this.entries.clear();
		this.columns.clear();
		return true;
	}

	/**
	 * Add entry item to query result
	 * @param entry - Entry
	 * @param area - Query area
	 * @param mask - Query layers
	 * @param visit - Query number
	 * @param out - Result array
	*/
	private collect(
		entry: Entry<T>,
		area: Rect,
		mask: number,
		visit: number,
		out: T[]
	): void {
		if (entry.visit === visit)
			return;
		entry.visit = visit;

		if ((entry.layer & mask) !== 0 && Collision.rectRect(area, entry.bounds))
			out.push(entry.item);
	}

	/**
	 * Get cell index
	 * @param position - Position on one axis
	*/
	private cell(position: number): number {
		return Mathf.floor(position / this.cellSize);
	}

	/**
	 * Check that area is finite
	 * @param area - Area
	*/
	private validate(area: Rect): void {
		if (
			!Number.isFinite(area.x) || !Number.isFinite(area.y)
			|| !Number.isFinite(area.w) || !Number.isFinite(area.h)
		)
			throw new Error("Area must be finite");
	}

	/**
	 * Add entry to its cells
	 * @param entry - Entry
	*/
	private link(entry: Entry<T>): void {
		for (let column = entry.left; column <= entry.right; column++) {
			let rows = this.columns.get(column);
			if (!rows)
				this.columns.set(column, rows = new Map());

			for (let row = entry.top; row <= entry.bottom; row++) {
				let cell = rows.get(row);
				if (!cell)
					rows.set(row, cell = new Set());

				cell.add(entry);
			}
		}
	}

	/**
	 * Remove entry from its cells, delete empty cells
	 * @param entry - Entry
	*/
	private unlink(entry: Entry<T>): void {
		for (let column = entry.left; column <= entry.right; column++) {
			const rows = this.columns.get(column);
			if (!rows)
				continue;

			for (let row = entry.top; row <= entry.bottom; row++) {
				const cell = rows.get(row);
				if (cell?.delete(entry) && !cell.size)
					rows.delete(row);
			}

			if (!rows.size)
				this.columns.delete(column);
		}
	}
}

export default SpatialHash;
