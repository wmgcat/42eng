import Mathf from "./mathf";
import Collision from "./collision";
import type {
	Point,
	Rect,
	Circle,
	Segment,
	Hit
} from "./shapes";

class Raycast {
	/**
	 * Cast ray to segment
	 * @param ray - Ray
	 * @param segment - Segment
	 * @param out - Result object
	*/
	public static segment(
		ray: Segment,
		segment: Segment,
		out?: Hit
	): Hit | null {
		if (Collision.pointSegment(ray.start, segment))
			return Raycast.hit(ray, 0, 0, 0, out);

		const rx = ray.end.x - ray.start.x;
		const ry = ray.end.y - ray.start.y;
		const sx = segment.end.x - segment.start.x;
		const sy = segment.end.y - segment.start.y;
		const x = segment.start.x - ray.start.x;
		const y = segment.start.y - ray.start.y;

		const rayLength = Mathf.hypot(rx, ry);
		if (rayLength === 0)
			return null;

		const segmentLength = Mathf.hypot(sx, sy);
		const cross = rx * sy - ry * sx;

		if (Mathf.abs(cross) <= Collision.EPSILON * rayLength * segmentLength) {
			if (Mathf.abs(x * ry - y * rx) > Collision.EPSILON * rayLength)
				return null;

			const square = rayLength * rayLength;
			const first = (x * rx + y * ry) / square;
			const second = ((x + sx) * rx + (y + sy) * ry) / square;
			const time = Mathf.min(first, second);

			if (time < 0 || time > 1 + Collision.EPSILON)
				return null;

			return Raycast.hit(ray, time, -rx / rayLength, -ry / rayLength, out);
		}

		const time = (x * sy - y * sx) / cross;
		const position = (x * ry - y * rx) / cross;

		if (
			time < 0 || time > 1 + Collision.EPSILON
			|| position < -Collision.EPSILON || position > 1 + Collision.EPSILON
		)
			return null;

		const side = cross > 0 ? 1 : -1;
		return Raycast.hit(
			ray,
			time,
			-sy * side / segmentLength,
			sx * side / segmentLength,
			out
		);
	}

	/**
	 * Cast ray to rect
	 * @param ray - Ray
	 * @param rect - Rect
	 * @param out - Result object
	*/
	public static rect(
		ray: Segment,
		rect: Rect,
		out?: Hit
	): Hit | null {
		if (Collision.pointRect(ray.start, rect))
			return Raycast.hit(ray, 0, 0, 0, out);

		const x = ray.end.x - ray.start.x;
		const y = ray.end.y - ray.start.y;

		let entryX = -Infinity, exitX = Infinity;
		let entryY = -Infinity, exitY = Infinity;

		if (x !== 0) {
			entryX = ((x > 0 ? rect.x : rect.x + rect.w) - ray.start.x) / x;
			exitX = ((x > 0 ? rect.x + rect.w : rect.x) - ray.start.x) / x;
		} else if (ray.start.x < rect.x || ray.start.x > rect.x + rect.w)
			return null;

		if (y !== 0) {
			entryY = ((y > 0 ? rect.y : rect.y + rect.h) - ray.start.y) / y;
			exitY = ((y > 0 ? rect.y + rect.h : rect.y) - ray.start.y) / y;
		} else if (ray.start.y < rect.y || ray.start.y > rect.y + rect.h)
			return null;

		const entry = Mathf.max(entryX, entryY);
		const exit = Mathf.min(exitX, exitY);

		if (entry < 0 || entry > 1 + Collision.EPSILON || entry > exit + Collision.EPSILON)
			return null;

		if (entryX >= entryY)
			return Raycast.hit(ray, entry, x > 0 ? -1 : 1, 0, out);

		return Raycast.hit(ray, entry, 0, y > 0 ? -1 : 1, out);
	}

	/**
	 * Cast ray to circle
	 * @param ray - Ray
	 * @param circle - Circle
	 * @param out - Result object
	*/
	public static circle(
		ray: Segment,
		circle: Circle,
		out?: Hit
	): Hit | null {
		if (Collision.pointCircle(ray.start, circle))
			return Raycast.hit(ray, 0, 0, 0, out);

		const rx = ray.end.x - ray.start.x;
		const ry = ray.end.y - ray.start.y;
		const x = ray.start.x - circle.x;
		const y = ray.start.y - circle.y;
		const square = rx * rx + ry * ry;
		const approach = -(x * rx + y * ry);

		if (square === 0 || approach <= 0)
			return null;

		const closest = approach / square;
		const closestX = x + rx * closest;
		const closestY = y + ry * closest;
		const half = circle.radius * circle.radius - closestX * closestX - closestY * closestY;

		if (half < -Collision.EPSILON)
			return null;

		const time = Mathf.max(closest - Mathf.sqrt(Mathf.max(half, 0) / square), 0);
		if (time > 1 + Collision.EPSILON)
			return null;

		const normalX = x + rx * time;
		const normalY = y + ry * time;
		const length = Mathf.hypot(normalX, normalY);

		if (length <= Collision.EPSILON) {
			const rayLength = Mathf.sqrt(square);
			return Raycast.hit(ray, time, -rx / rayLength, -ry / rayLength, out);
		}

		return Raycast.hit(ray, time, normalX / length, normalY / length, out);
	}

	/**
	 * Fill hit
	 * @param ray - Ray
	 * @param time - Part of the ray before the hit [0, 1]
	 * @param normalX - Normal X
	 * @param normalY - Normal Y
	 * @param out - Result object
	*/
	private static hit(
		ray: Segment,
		time: number,
		normalX: number,
		normalY: number,
		out: Hit = { distance: 0, point: { x: 0, y: 0 }, normal: { x: 0, y: 0 } }
	): Hit {
		const part = Mathf.min(time, 1);
		const x = ray.end.x - ray.start.x;
		const y = ray.end.y - ray.start.y;
		const point: Point = out.point;

		out.distance = Mathf.hypot(x, y) * part;
		point.x = ray.start.x + x * part;
		point.y = ray.start.y + y * part;
		out.normal.x = normalX + 0;
		out.normal.y = normalY + 0;

		return out;
	}
}

export default Raycast;
