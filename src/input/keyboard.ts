import Byte from "../numerics/byte";

class Keyboard<K extends string> {
	private rules = new Map<string, K>();
	private keys: K[];
	private hasRegistry: boolean = false;
	public hold: Byte<K>;
	public press: Byte<K>;
	public release: Byte<K>;

	constructor(rules: Record<string, K>) {
		if (!rules || !Object.keys(rules).length)
			throw new Error("Keyboard rules is empty");

		for (const [ key, value ] of Object.entries(rules))
			this.rules.set(key as string, value as K);

		this.keys = [...(new Set(Object.values(rules)))];
		this.hold = new Byte(this.keys);
		this.press = new Byte(this.keys);
		this.release = new Byte(this.keys);
	}

	/**
	 * Keys event
	 * @param e - Keyboard event
	*/
	private event = (e: KeyboardEvent): void => {
		const key = this.rules.get(e.code);
		if (key === undefined)
			return;

		switch(e.type) {
			case "keydown":
				if (!this.hold.check(key))
					this.press.add(key);

				this.hold.add(key);
			break;
			case "keyup":
				if (this.hold.check(key)) {
					this.hold.clear(key);
					this.release.add(key);
				}
			break;
		}
	}

	/**
	 * Blur event
	*/
	private blur = (): void => {
		for (const key of this.keys) {
			if (this.hold.check(key)) {
				this.hold.clear(key);
				this.release.add(key);
			}
		}

		this.press.reset();
	}

	/**
	 * Registry event
	*/
	public registry(): boolean {
		if (this.hasRegistry)
			return false;

		window.addEventListener("keydown", this.event);
		window.addEventListener("keyup", this.event);
		window.addEventListener("blur", this.blur);

		this.hasRegistry = true;
		return true;
	}

	/**
	 * Unregistry event
	*/
	public unregistry(): boolean {
		if (!this.hasRegistry)
			return false;

		window.removeEventListener("keydown", this.event);
		window.removeEventListener("keyup", this.event);
		window.removeEventListener("blur", this.blur);

		this.hasRegistry = false;
		this.blur();
		this.reset();
		return true;
	}

	/**
	 * Reset press and release states
	*/
	public reset(): boolean {
		this.press.reset();
		this.release.reset();

		return true;
	}
}

export default Keyboard;
