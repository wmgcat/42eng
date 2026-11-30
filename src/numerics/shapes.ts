/**
 * Point
 * @param x - X
 * @param y - Y
*/
export interface Point {
	x: number;
	y: number;
}

/**
 * Axis-aligned rectangle
 * @param x - Left side
 * @param y - Top side
 * @param w - Width, must be zero or greater
 * @param h - Height, must be zero or greater
*/
export interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}

/**
 * Circle
 * @param x - Center X
 * @param y - Center Y
 * @param radius - Radius, must be zero or greater
*/
export interface Circle {
	x: number;
	y: number;
	radius: number;
}

/**
 * Contact of two overlapping shapes
 * @param normal - Unit vector, direction to move the first shape out of the second
 * @param depth - Distance to move along the normal
*/
export interface Contact {
	normal: Point;
	depth: number;
}

/**
 * First hit of moving shape
 * @param time - Part of the motion before the hit [0, 1]
 * @param normal - Unit vector from the hit side
*/
export interface Sweep {
	time: number;
	normal: Point;
}

/**
 * Result of movement with obstacles
 * @param x - New X
 * @param y - New Y
 * @param normal - Normals of blocked axes, zero if the axis is free
*/
export interface Move {
	x: number;
	y: number;
	normal: Point;
}

/**
 * Line segment, also a ray with limited length
 * @param start - Start point
 * @param end - End point
*/
export interface Segment {
	start: Point;
	end: Point;
}

/**
 * Ray hit
 * @param distance - Distance from the ray start
 * @param point - Hit point
 * @param normal - Unit vector from the hit surface, zero if the ray starts on the shape
*/
export interface Hit {
	distance: number;
	point: Point;
	normal: Point;
}
