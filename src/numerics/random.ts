import Mathf from "./mathf";

class Random {
	private static readonly STEP = 0x6D2B79F5;
	private static readonly RANGE = 4294967296;

	private _seed: number;

	/**
	 * Create generator
	 * @param seed - Seed (String or Number)
	*/
	public constructor(seed: string | number = Date.now()) {
		this.seed = seed;
	}

	/**
	 * Set a new seed
	 * @param x - Seed (String or Number)
	*/
	public set seed(x: string | number) {
		const value = Number(x);

		if (!Number.isFinite(value))
			throw new Error("Seed must be a finite number");

		this._seed = value >>> 0;
	}

	/**
	 * Get current seed
	*/
	public get seed(): number {
		return this._seed;
	}

	/**
	 * Get a random value [0, 1)
	*/
	public rand(): number {
		let t = this._seed = (this._seed + Random.STEP) >>> 0;

		t = Mathf.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Mathf.imul(t ^ (t >>> 7), t | 61);

		return ((t ^ (t >>> 14)) >>> 0) / Random.RANGE;
	}

	/**
	 * Get a random integer [min, max]
	 * @param min - Min
	 * @param max - Max
	*/
	public int(min: number, max: number): number {
		if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max)
			throw new Error("Invalid integer range");

		return Mathf.floor(this.rand() * (max - min + 1)) + min;
	}

	/**
	 * Get a random value [min, max)
	 * @param min - Min
	 * @param max - Max
	*/
	public range(min: number, max: number): number {
		if (!Number.isFinite(min) || !Number.isFinite(max) || min > max)
			throw new Error("Invalid range");

		return this.rand() * (max - min) + min;
	}
}

export default Random;
