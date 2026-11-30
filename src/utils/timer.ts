import Mathf from "../numerics/mathf";

class Timer {
	private value: number;
	private max: number;
	private pause: boolean = false;
	private save: number = 0;

	constructor(max: number, offset?: number) {
		if (!Number.isFinite(max) || max <= 0)
			throw new Error("Timer max must be greater than zero");
		if (offset !== undefined && (!Number.isFinite(offset) || offset < 0 || offset >= max))
			throw new Error("Timer offset must be between 0 and max");
		this.max = max;
		this.value = performance.now() + max - (offset ?? 0);
	}

	/**
	 * Pause timer
	*/
	public stop(): void {
		if (this.pause)
			return;
		
		this.pause = true;
		this.save = this.value - performance.now();
	}

	/**
	 * Resume timer
	*/
	public resume(): void {
		if (!this.pause)
			return;

		this.pause = false;
		this.value = performance.now() + this.save;
	}

	/**
	 * Current time
	*/
	private get remaining(): number {
		return this.pause ? this.save : this.value - performance.now();
	}

	/**
	 * Check timer done
	 * @param loop - Reset timer before done
	*/
	public check(loop: boolean = false): boolean {
		const remaining = this.remaining;

		if (this.pause || remaining > 0)
			return false;

		if (loop)
			this.value += (Mathf.floor(-remaining / this.max) + 1) * this.max;
		return true;
	}

	/**
	 * Get delta
	*/
	public get delta(): number {
		return Mathf.clamp(this.remaining / this.max, 0, 1);
	}

	/**
	 * Get full intervals elapsed after timer done
	*/
	public get count(): number {
		return Mathf.floor(Mathf.max(-this.remaining, 0) / this.max);
	}
}

export default Timer;
