import Mathf from "./mathf";
import Collision from "./collision";
import type {
	Point,
	Rect,
	Move
} from "./shapes";

class Movement {
	/**
	 * Move rect between rect obstacles
	 * @param rect - Moving rect
	 * @param motion - Offset for this step
	 * @param walls - Obstacles
	 * @param out - Result object
	*/
	public static slide(
		rect: Rect,
		motion: Point,
		walls: readonly Rect[],
		out: Move = { x: 0, y: 0, normal: { x: 0, y: 0 } }
	): Move {
		const { w, h } = rect;
		const startX = rect.x;
		const startY = rect.y;
		let x = startX + motion.x;
		let y = startY + motion.y;
		let normalX = 0;
		let normalY = 0;

		if (motion.x !== 0)
			for (const wall of walls) {
				if (!Collision.isCrossing(startY, h, wall.y, wall.h))
					continue;

				if (motion.x > 0) {
					if (wall.x >= startX + w - Collision.EPSILON && wall.x - w < x) {
						x = wall.x - w;
						normalX = -1;
					}
				} else if (wall.x + wall.w <= startX + Collision.EPSILON && wall.x + wall.w > x) {
					x = wall.x + wall.w;
					normalX = 1;
				}
			}

		if (motion.y !== 0)
			for (const wall of walls) {
				if (!Collision.isCrossing(x, w, wall.x, wall.w))
					continue;

				if (motion.y > 0) {
					if (wall.y >= startY + h - Collision.EPSILON && wall.y - h < y) {
						y = wall.y - h;
						normalY = -1;
					}
				} else if (wall.y + wall.h <= startY + Collision.EPSILON && wall.y + wall.h > y) {
					y = wall.y + wall.h;
					normalY = 1;
				}
			}

		return Movement.move(x, y, normalX, normalY, out);
	}

	/**
	 * Move rect on tile grid
	 * @param rect - Moving rect
	 * @param motion - Offset for this step
	 * @param size - Tile size
	 * @param isSolid - Check if tile is obstacle
	 * @param out - Result object
	*/
	public static slideGrid(
		rect: Rect,
		motion: Point,
		size: number,
		isSolid: (column: number, row: number) => boolean,
		out: Move = { x: 0, y: 0, normal: { x: 0, y: 0 } }
	): Move {
		if (!Number.isFinite(size) || size <= 0)
			throw new Error("Tile size must be greater than zero");
		if (!Number.isFinite(motion.x) || !Number.isFinite(motion.y))
			throw new Error("Motion must be finite");

		const { w, h } = rect;
		const startY = rect.y;
		let x = rect.x + motion.x;
		let y = startY + motion.y;
		let normalX = 0;
		let normalY = 0;

		const column = Movement.findTile(
			rect.x, w, motion.x, startY, h, size, isSolid, false
		);
		if (column !== null) {
			x = motion.x > 0 ? column * size - w : (column + 1) * size;
			normalX = motion.x > 0 ? -1 : 1;
		}

		const row = Movement.findTile(
			startY, h, motion.y, x, w, size, isSolid, true
		);
		if (row !== null) {
			y = motion.y > 0 ? row * size - h : (row + 1) * size;
			normalY = motion.y > 0 ? -1 : 1;
		}

		return Movement.move(x, y, normalX, normalY, out);
	}

	/**
	 * Find the first solid tile line on the way along one axis
	 * @param position - Rect start on the movement axis
	 * @param length - Rect size on the movement axis
	 * @param motion - Offset on the movement axis
	 * @param side - Rect start on the other axis
	 * @param sideLength - Rect size on the other axis
	 * @param size - Tile size
	 * @param isSolid - Check if tile is obstacle
	 * @param vertical - Movement axis is Y
	*/
	private static findTile(
		position: number,
		length: number,
		motion: number,
		side: number,
		sideLength: number,
		size: number,
		isSolid: (column: number, row: number) => boolean,
		vertical: boolean
	): number | null {
		if (motion === 0)
			return null;

		const step = motion > 0 ? 1 : -1;
		const edge = motion > 0 ? position + length : position;
		const end = edge + motion;

		const first = Mathf.floor((side + Collision.EPSILON) / size);
		const last = Mathf.max(first, Mathf.ceil((side + sideLength - Collision.EPSILON) / size) - 1);

		let line = motion > 0
			? Mathf.ceil((edge - Collision.EPSILON) / size)
			: Mathf.floor((edge + Collision.EPSILON) / size) - 1;

		// Near side of the line must be before the end of the way
		while (motion > 0 ? line * size < end : (line + 1) * size > end) {
			for (let other = first; other <= last; other++)
				if (vertical ? isSolid(other, line) : isSolid(line, other))
					return line;

			line += step;
		}

		return null;
	}

	/**
	 * Fill move
	 * @param x - X
	 * @param y - Y
	 * @param normalX - Normal X
	 * @param normalY - Normal Y
	 * @param out - Result object
	*/
	private static move(
		x: number,
		y: number,
		normalX: number,
		normalY: number,
		out: Move
	): Move {
		out.x = x;
		out.y = y;
		out.normal.x = normalX;
		out.normal.y = normalY;

		return out;
	}
}

export default Movement;
