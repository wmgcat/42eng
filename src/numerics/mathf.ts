import MathBase from "./math-base";

class Mathf extends MathBase {
	/**
	 * Distance A to B
	 * @param x1 - X1
	 * @param y1 - Y1
	 * @param x2 - X2
	 * @param y2 - Y2
	*/
	public static distance(
		x1: number,
		y1: number,
		x2: number,
		y2: number
	): number {
		return Mathf.hypot(y2 - y1, x2 - x1);
	}

	/**
	 * Direction A to B
	 * @param x1 - X1
	 * @param y1 - Y1
	 * @param x2 - X2
	 * @param y2 - Y2
	*/
	public static direction(
		x1: number,
		y1: number,
		x2: number,
		y2: number
	): number {
		return Mathf.atan2(y2 - y1, x2 - x1);
	}

	/**
	 * Lerp
	 * @param a - A
	 * @param b - B
	 * @param step - Range number [0, 1]
	*/
	public static lerp(
		a: number,
		b: number,
		step: number
	): number {
		return a + step * (b - a);
	}

	/**
	 * Clamp
	 * @param x - X
	 * @param min - Min X
	 * @param max - Max X
	*/
	public static clamp(
		x: number,
		min: number,
		max: number
	): number {
		return Mathf.min(Mathf.max(x, min), max);
	}

	/**
	 * Convert x to radians
	 * @param x - X
	*/
	public static toRadians(x: number): number {
		return x * Mathf.PI / 180;
	}

	/**
	 * Convert x to degrees
	 * @param x - X
	*/
	public static toDegrees(x: number): number {
		return x / Mathf.PI * 180;
	}
}

export default Mathf;
