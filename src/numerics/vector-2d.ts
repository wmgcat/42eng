import Mathf from "./mathf";

/**
 * 2D vector
 *
 * Methods that transform the vector modify it and return it.
 * Use copy() to keep the original.
 * @example
 * const direction = velocity.copy().normalize();
*/
class Vector2D {
	public x: number = 0;
	public y: number = 0;

	/**
	 * Create vector
	 * @param x - X
	 * @param y - Y
	*/
	public constructor(x?: number, y?: number) {
		this.x = x ?? 0;
		this.y = y ?? 0;
	}

	/**
	 * Get vector angle
	*/
	public get angle(): number {
		return Mathf.atan2(this.y, this.x);
	}

	/**
	 * Add vector
	 * @param vector - Vector2D
	*/
	public add(vector: Vector2D): Vector2D {
		this.x += vector.x;
		this.y += vector.y;

		return this;
	}

	/**
	 * Set coords
	 * @param x - X
	 * @param y - Y
	*/
	public set(x: number, y: number): Vector2D {
		this.x = x;
		this.y = y;

		return this;
	}

	/**
	 * Sub vector
	 * @param vector - Vector2D
	*/
	public sub(vector: Vector2D): Vector2D {
		this.x -= vector.x;
		this.y -= vector.y;

		return this;
	}

	/**
	 * Set magnitude
	 * @param x - X
	*/
	public setMagnitude(x: number): Vector2D {
		const mag = Mathf.hypot(this.x, this.y);
		if (mag === 0)
			return this;

		const scale = x / mag;
		this.x *= scale;
		this.y *= scale;

		return this;
	}

	/**
	 * Get distance between vectors
	 * @param vector - Vector2D
	*/
	public distance(vector: Vector2D): number {
		return Mathf.distance(this.x, this.y, vector.x, vector.y);
	}

	/**
	 * Invert vector
	*/
	public invert(): Vector2D {
		this.x = -this.x;
		this.y = -this.y;

		return this;
	}

	/**
	 * Copy vector
	*/
	public copy(): Vector2D {
		return new Vector2D(this.x, this.y);
	}

	/**
	 * Dot product
	 * @param vector - Vector2D
	*/
	public dot(vector: Vector2D): number {
		return this.x * vector.x + this.y * vector.y;
	}

	/**
	 * Rotate vector
	 * @param angle - Rotate angle
	*/
	public rotate(angle: number): Vector2D {
		const cos = Mathf.cos(angle);
		const sin = Mathf.sin(angle);
		const x = this.x;

		this.x = x * cos - this.y * sin;
		this.y = x * sin + this.y * cos;

		return this;
	}

	/**
	 * Normalize vector
	*/
	public normalize(): Vector2D {
		return this.setMagnitude(1);
	}
}

export default Vector2D;
