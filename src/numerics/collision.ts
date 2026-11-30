import Mathf from "./mathf";
import type { Point, Rect, Circle, Segment, Contact, Sweep } from "./shapes";

/**
 * Collision checks
 *
 * Touching shapes are colliding, but have no contact: there is nothing to push out.
 * Methods don't modify shapes. Sizes are not validated.
 *
 * Contact methods return null without overlap. Pass `out` to reuse
 * a result object, it's modified only when contact exists.
 * @example
 * const contact = Collision.circleRectContact(player, wall);
 * if (contact) {
 * 	player.x += contact.normal.x * contact.depth;
 * 	player.y += contact.normal.y * contact.depth;
 * }
*/
class Collision {
	/**
	 * Tolerance of float errors for moving shapes
	*/
	public static readonly EPSILON = 1e-9;

	// Reused by rectSweep to not create objects every frame
	private static readonly overlap: Contact = { normal: { x: 0, y: 0 }, depth: 0 };

	/**
	 * Check if point in rect
	 * @param point - Point
	 * @param rect - Rect
	*/
	public static pointRect(point: Point, rect: Rect): boolean {
		return point.x >= rect.x && point.x <= rect.x + rect.w
			&& point.y >= rect.y && point.y <= rect.y + rect.h;
	}

	/**
	 * Check if point in circle
	 * @param point - Point
	 * @param circle - Circle
	*/
	public static pointCircle(point: Point, circle: Circle): boolean {
		const x = point.x - circle.x;
		const y = point.y - circle.y;

		return x * x + y * y <= circle.radius * circle.radius;
	}

	/**
	 * Check if point on segment
	 * @param point - Point
	 * @param segment - Segment
	*/
	public static pointSegment(point: Point, segment: Segment): boolean {
		const { start, end } = segment;
		const dx = end.x - start.x;
		const dy = end.y - start.y;
		const length = dx * dx + dy * dy;

		// Position of the segment point closest to the point [0, 1]
		const position = length === 0 ? 0 : Mathf.clamp(
			((point.x - start.x) * dx + (point.y - start.y) * dy) / length, 0, 1
		);

		const x = point.x - start.x - dx * position;
		const y = point.y - start.y - dy * position;

		return x * x + y * y <= Collision.EPSILON * Collision.EPSILON;
	}

	/**
	 * Check if rects overlap
	 * @param a - Rect
	 * @param b - Rect
	*/
	public static rectRect(a: Rect, b: Rect): boolean {
		return a.x <= b.x + b.w && b.x <= a.x + a.w
			&& a.y <= b.y + b.h && b.y <= a.y + a.h;
	}

	/**
	 * Check if circles overlap
	 * @param a - Circle
	 * @param b - Circle
	*/
	public static circleCircle(a: Circle, b: Circle): boolean {
		const x = a.x - b.x;
		const y = a.y - b.y;
		const radius = a.radius + b.radius;

		return x * x + y * y <= radius * radius;
	}

	/**
	 * Check if rect and circle overlap
	 * @param rect - Rect
	 * @param circle - Circle
	*/
	public static rectCircle(rect: Rect, circle: Circle): boolean {
		// Distance to the rect point closest to the circle center
		const x = circle.x - Mathf.clamp(circle.x, rect.x, rect.x + rect.w);
		const y = circle.y - Mathf.clamp(circle.y, rect.y, rect.y + rect.h);

		return x * x + y * y <= circle.radius * circle.radius;
	}

	/**
	 * Get contact of rects
	 * @param a - Rect to push out
	 * @param b - Rect
	 * @param out - Result object
	*/
	public static rectRectContact(
		a: Rect,
		b: Rect,
		out?: Contact
	): Contact | null {
		// Distances to move `a` out of `b` in each direction
		const left = a.x + a.w - b.x;
		const right = b.x + b.w - a.x;
		const top = a.y + a.h - b.y;
		const bottom = b.y + b.h - a.y;

		const x = Mathf.min(left, right);
		const y = Mathf.min(top, bottom);

		if (x <= 0 || y <= 0)
			return null;

		if (x <= y)
			return Collision.contact(right <= left ? 1 : -1, 0, x, out);

		return Collision.contact(0, bottom <= top ? 1 : -1, y, out);
	}

	/**
	 * Get contact of circles
	 * @param a - Circle to push out
	 * @param b - Circle
	 * @param out - Result object
	*/
	public static circleCircleContact(
		a: Circle,
		b: Circle,
		out?: Contact
	): Contact | null {
		const x = a.x - b.x;
		const y = a.y - b.y;
		const radius = a.radius + b.radius;
		const square = x * x + y * y;

		if (square >= radius * radius)
			return null;

		const distance = Mathf.sqrt(square);

		// Same centers: any direction works, use X
		if (distance === 0)
			return Collision.contact(1, 0, radius, out);

		return Collision.contact(x / distance, y / distance, radius - distance, out);
	}

	/**
	 * Get contact of circle and rect
	 * @param circle - Circle to push out
	 * @param rect - Rect
	 * @param out - Result object
	*/
	public static circleRectContact(
		circle: Circle,
		rect: Rect,
		out?: Contact
	): Contact | null {
		const x = circle.x - Mathf.clamp(circle.x, rect.x, rect.x + rect.w);
		const y = circle.y - Mathf.clamp(circle.y, rect.y, rect.y + rect.h);
		const square = x * x + y * y;

		// Center outside rect: push from the closest rect point
		if (square > 0) {
			if (square >= circle.radius * circle.radius)
				return null;

			const distance = Mathf.sqrt(square);
			return Collision.contact(x / distance, y / distance, circle.radius - distance, out);
		}

		// Center inside rect: push through the closest side
		const left = circle.x - rect.x;
		const right = rect.x + rect.w - circle.x;
		const top = circle.y - rect.y;
		const bottom = rect.y + rect.h - circle.y;

		const horizontal = Mathf.min(left, right);
		const vertical = Mathf.min(top, bottom);
		const depth = Mathf.min(horizontal, vertical) + circle.radius;

		if (depth <= 0)
			return null;

		if (horizontal <= vertical)
			return Collision.contact(right <= left ? 1 : -1, 0, depth, out);

		return Collision.contact(0, bottom <= top ? 1 : -1, depth, out);
	}

	/**
	 * Find the first hit of moving rect
	 *
	 * Touching rect hits only when it moves into the target.
	 * Overlapping rect hits at time 0 only when it moves deeper.
	 * @param rect - Moving rect
	 * @param motion - Offset for this step, for example velocity * dt
	 * @param target - Static rect
	 * @param out - Result object, modified only on hit
	*/
	public static rectSweep(
		rect: Rect,
		motion: Point,
		target: Rect,
		out?: Sweep
	): Sweep | null {
		const overlapX = Mathf.min(rect.x + rect.w - target.x, target.x + target.w - rect.x);
		const overlapY = Mathf.min(rect.y + rect.h - target.y, target.y + target.h - rect.y);

		if (overlapX > Collision.EPSILON && overlapY > Collision.EPSILON) {
			const { normal } = Collision.rectRectContact(rect, target, Collision.overlap);
			if (motion.x * normal.x + motion.y * normal.y >= 0)
				return null;

			return Collision.sweep(0, normal.x, normal.y, out);
		}

		// Time interval of overlap on each axis
		const entryX = Collision.entryTime(rect.x, rect.w, motion.x, target.x, target.w);
		const entryY = Collision.entryTime(rect.y, rect.h, motion.y, target.y, target.h);
		const exit = Mathf.min(
			Collision.exitTime(rect.x, rect.w, motion.x, target.x, target.w),
			Collision.exitTime(rect.y, rect.h, motion.y, target.y, target.h)
		);
		const entry = Mathf.max(entryX, entryY);

		if (entry >= exit || exit <= 0 || entry > 1)
			return null;

		const time = Mathf.max(entry, 0);
		if (entryX >= entryY)
			return Collision.sweep(time, motion.x > 0 ? -1 : 1, 0, out);

		return Collision.sweep(time, 0, motion.y > 0 ? -1 : 1, out);
	}

	/**
	 * Time when segments start to overlap
	 * @param position - Moving segment start
	 * @param size - Moving segment size
	 * @param motion - Offset
	 * @param target - Target segment start
	 * @param targetSize - Target segment size
	*/
	private static entryTime(
		position: number,
		size: number,
		motion: number,
		target: number,
		targetSize: number
	): number {
		if (motion > 0)
			return (target - position - size) / motion;
		if (motion < 0)
			return (target + targetSize - position) / motion;

		return Collision.isCrossing(position, size, target, targetSize) ? -Infinity : Infinity;
	}

	/**
	 * Time when segments stop to overlap
	 * @param position - Moving segment start
	 * @param size - Moving segment size
	 * @param motion - Offset
	 * @param target - Target segment start
	 * @param targetSize - Target segment size
	*/
	private static exitTime(
		position: number,
		size: number,
		motion: number,
		target: number,
		targetSize: number
	): number {
		if (motion > 0)
			return (target + targetSize - position - Collision.EPSILON) / motion;
		if (motion < 0)
			return (target - position - size + Collision.EPSILON) / motion;

		return Collision.isCrossing(position, size, target, targetSize) ? Infinity : -Infinity;
	}

	/**
	 * Check if segments overlap more than touching
	 * @param a - First segment start
	 * @param aSize - First segment size
	 * @param b - Second segment start
	 * @param bSize - Second segment size
	*/
	public static isCrossing(
		a: number,
		aSize: number,
		b: number,
		bSize: number
	): boolean {
		return a + aSize > b + Collision.EPSILON && a < b + bSize - Collision.EPSILON;
	}

	/**
	 * Fill sweep
	 * @param time - Time
	 * @param x - Normal X
	 * @param y - Normal Y
	 * @param out - Result object
	*/
	private static sweep(
		time: number,
		x: number,
		y: number,
		out: Sweep = { time: 0, normal: { x: 0, y: 0 } }
	): Sweep {
		out.time = time;
		out.normal.x = x;
		out.normal.y = y;

		return out;
	}

	/**
	 * Fill contact
	 * @param x - Normal X
	 * @param y - Normal Y
	 * @param depth - Depth
	 * @param out - Result object
	*/
	private static contact(
		x: number,
		y: number,
		depth: number,
		out: Contact = { normal: { x: 0, y: 0 }, depth: 0 }
	): Contact {
		out.normal.x = x;
		out.normal.y = y;
		out.depth = depth;

		return out;
	}
}

export default Collision;
