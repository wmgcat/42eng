class Byte<K extends string> {
	private values = new Map<K, bigint>();
	private value = 0n;

	/**
	 * Create flags
	 * @param keys - Flag names
	*/
	public constructor(keys?: readonly K[]) {
		for (const key of (keys ?? [])) {
			if (this.values.has(key))
				continue;

			this.values.set(key, 1n << BigInt(this.values.size));
		}
	}

	/**
	 * Get key value from values
	 * @param key - Key
	*/
	public getValue(key: K): bigint {
		return this.values.get(key) ?? 0n;
	}

	/**
	 * Get current value
	*/
	public get currentValue(): bigint {
		return this.value;
	}

	/**
	 * Get values size
	*/
	public get size(): number {
		return this.values.size;
	}

	/**
	 * Sum keys
	 * @param keys - Keys
	*/
	public add(...keys: K[]): boolean {
		for (const key of (keys ?? []))
			this.value |= this.values.get(key) ?? 0n;

		return true;
	}

	/**
	 * Clear keys
	 * @param keys - Keys
	*/
	public clear(...keys: K[]): boolean {
		for (const key of (keys ?? []))
			this.value &= ~(this.values.get(key) ?? 0n);

		return true;
	}

	/**
	 * Full clear
	*/
	public reset(): boolean {
		this.value = 0n;
		return true;
	}

	/**
	 * Check keys in values
	 * @param keys - Keys
	*/
	public check(...keys: K[]): boolean {
		if (!keys?.length)
			return this.value === 0n;

		return keys.every((key) => {
			const value = this.values.get(key);
			return value !== undefined && (this.value & value) !== 0n;
		});
	}
}

export default Byte;
