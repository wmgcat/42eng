import Byte from "../numerics/byte";
import Mathf from "../numerics/mathf";
import Vector2D from "../numerics/vector-2d";

type Device = NonNullable<ReturnType<Navigator["getGamepads"]>[number]>;

interface Actuator {
	playEffect?: (type: string, params: Record<string, number>) => Promise<unknown>;
	reset?: () => Promise<unknown>;
	pulse?: (value: number, duration: number) => Promise<unknown>;
}

interface Haptics {
	vibrationActuator?: Actuator | null;
	hapticActuators?: readonly Actuator[];
}

class Gamepad<K extends string> {
	private rules = new Map<K, number[]>();
	private keys: K[];
	private index: number;
	private deadZone: number;
	private hasRegistry: boolean = false;
	private hasDevice: boolean = false;
	private values = new Map<K, number>();
	private triggerZone: number;
	private blockedValues: Byte<K>;
	private blocked: Byte<K>;
	private blockedLeft: boolean = false;
	private blockedRight: boolean = false;
	public hold: Byte<K>;
	public press: Byte<K>;
	public release: Byte<K>;
	public readonly leftStick = new Vector2D();
	public readonly rightStick = new Vector2D();

	/**
	 * Create gamepad
	 * @param rules - Actions by button numbers
	 * @param index - Gamepad number, zero for the first player
	 * @param deadZone - Ignored stick length [0, 1)
	 * @param triggerZone - Ignored analog value of buttons [0, 1)
	*/
	public constructor(
		rules: Record<number, K>,
		index: number = 0,
		deadZone: number = .15,
		triggerZone: number = .05
	) {
		if (!rules || !Object.keys(rules).length)
			throw new Error("Gamepad rules is empty");
		if (!Number.isInteger(index) || index < 0)
			throw new Error("Gamepad index must be a non-negative integer");
		if (!Number.isFinite(deadZone) || deadZone < 0 || deadZone >= 1)
			throw new Error("Gamepad dead zone must be in [0, 1)");
		if (!Number.isFinite(triggerZone) || triggerZone < 0 || triggerZone >= 1)
			throw new Error("Gamepad trigger zone must be in [0, 1)");

		for (const [ button, key ] of Object.entries(rules) as [string, K][]) {
			const value = Number(button);
			if (!Number.isInteger(value) || value < 0)
				throw new Error("Gamepad button must be a non-negative integer");

			const buttons = this.rules.get(key);
			if (buttons)
				buttons.push(value);
			else
				this.rules.set(key, [ value ]);
		}

		this.index = index;
		this.deadZone = deadZone;
		this.triggerZone = triggerZone;
		this.keys = [...this.rules.keys()];
		this.hold = new Byte(this.keys);
		this.press = new Byte(this.keys);
		this.release = new Byte(this.keys);
		this.blocked = new Byte(this.keys);
		this.blockedValues = new Byte(this.keys);
	}

	/**
	 * Check gamepad is connected at the last update
	*/
	public get connected(): boolean {
		return this.hasDevice;
	}

	/**
	 * Get analog value of action, the largest of its buttons
	 * @param key - Action
	 * @returns Value [0, 1], zero for an unknown action
	*/
	public value(key: K): number {
		return this.values.get(key) ?? 0;
	}

	/**
	 * Blur event
	*/
	private blur = (): void => {
		for (const key of this.keys) {
			if (this.hold.check(key)) {
				this.hold.clear(key);
				this.release.add(key);
				this.blocked.add(key);
			}

			if (this.value(key) > 0) {
				this.values.set(key, 0);
				this.blockedValues.add(key);
			}
		}

		this.press.reset();
		this.blockedLeft = this.stop(this.leftStick) || this.blockedLeft;
		this.blockedRight = this.stop(this.rightStick) || this.blockedRight;
		this.stopVibration();
	}

	/**
	 * Registry event
	*/
	public registry(): boolean {
		if (this.hasRegistry)
			return false;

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

		window.removeEventListener("blur", this.blur);
		this.stopVibration();

		this.hasRegistry = false;
		this.hasDevice = false;
		this.hold.reset();
		this.blocked.reset();
		this.blockedValues.reset();
		this.values.clear();
		this.blockedLeft = false;
		this.blockedRight = false;
		this.stop(this.leftStick);
		this.stop(this.rightStick);
		this.reset();
		return true;
	}

	/**
	 * Read buttons and sticks state
	 * @returns False if not registered or gamepad is disconnected
	*/
	public update(): boolean {
		if (!this.hasRegistry)
			return false;

		const device = this.device();
		this.hasDevice = !!device;

		for (const key of this.keys) {
			this.change(key, this.hasDevice && this.isDown(device, key));
			this.measure(key, this.hasDevice ? this.strength(device, key) : 0);
		}

		const axes = this.hasDevice ? device.axes : undefined;
		this.blockedLeft = this.move(
			this.leftStick, axes?.[0], axes?.[1], this.blockedLeft
		);
		this.blockedRight = this.move(
			this.rightStick, axes?.[2], axes?.[3], this.blockedRight
		);

		return this.hasDevice;
	}

	/**
	 * Reset press and release states
	*/
	public reset(): boolean {
		this.press.reset();
		this.release.reset();

		return true;
	}

	/**
	 * Start vibration, it replaces the current one
	 * Browser can reject too long effects.
	 * Firefox has one motor, so it gets the largest magnitude.
	 * @param duration - Milliseconds
	 * @param strong - Low frequency motor [0, 1]
	 * @param weak - High frequency motor [0, 1]
	 * @returns False if not registered or vibration isn't supported
	 * @example
	 * gamepad.vibrate(200, 1, .5);
	*/
	public vibrate(
		duration: number,
		strong: number = 1,
		weak: number = strong
	): boolean {
		if (!Number.isFinite(duration) || duration < 0)
			throw new Error("Vibration duration must be zero or greater");
		if (!(strong >= 0 && strong <= 1) || !(weak >= 0 && weak <= 1))
			throw new Error("Vibration magnitude must be in [0, 1]");

		const actuator = this.actuator();

		if (actuator?.playEffect) {
			this.silence(actuator.playEffect("dual-rumble", {
				duration,
				strongMagnitude: strong,
				weakMagnitude: weak
			}));
			return true;
		}

		if (actuator?.pulse) {
			this.silence(actuator.pulse(Mathf.max(strong, weak), duration));
			return true;
		}

		return false;
	}

	/**
	 * Stop vibration
	 * @returns False if not registered or vibration isn't supported
	*/
	public stopVibration(): boolean {
		const actuator = this.actuator();

		if (actuator?.reset) {
			this.silence(actuator.reset());
			return true;
		}

		if (actuator?.pulse) {
			this.silence(actuator.pulse(0, 0));
			return true;
		}

		return false;
	}

	/**
	 * Get connected browser gamepad
	*/
	private device(): Device | undefined {
		const device = navigator.getGamepads?.()[this.index];
		return device?.connected ? device : undefined;
	}

	/**
	 * Get vibration motor of registered gamepad
	*/
	private actuator(): Actuator | undefined {
		if (!this.hasRegistry)
			return undefined;

		const device = this.device() as unknown as Haptics | undefined;
		return device?.vibrationActuator ?? device?.hapticActuators?.[0];
	}

	/**
	 * Ignore vibration failure, the game can work without it
	 * @param result - Browser answer
	*/
	private silence(result: Promise<unknown> | undefined): void {
		result?.catch(() => {});
	}

	/**
	 * Get the largest analog value of action buttons
	 * @param device - Browser gamepad
	 * @param key - Action
	*/
	private strength(device: Device, key: K): number {
		let result = 0;

		for (const button of this.rules.get(key)) {
			const value = device.buttons[button]?.value;
			if (value > result)
				result = value;
		}

		return result;
	}

	/**
	 * Set analog value with trigger zone
	 * @param key - Action
	 * @param value - Browser value
	*/
	private measure(key: K, value: number): void {
		if (value <= this.triggerZone) {
			this.blockedValues.clear(key);
			this.values.set(key, 0);
			return;
		}

		if (this.blockedValues.check(key))
			return;

		this.values.set(key, Mathf.min((value - this.triggerZone) / (1 - this.triggerZone), 1));
	}

	/**
	 * Check any button of action is pressed
	 * @param device - Browser gamepad
	 * @param key - Action
	*/
	private isDown(device: Device, key: K): boolean {
		for (const button of this.rules.get(key))
			if (device.buttons[button]?.pressed)
				return true;

		return false;
	}

	/**
	 * Set stick position with dead zone
	 * @param stick - Stick
	 * @param x - Horizontal axis
	 * @param y - Vertical axis
	 * @param blocked - Stick waits for return to the dead zone
	 * @returns Stick is still blocked
	*/
	private move(
		stick: Vector2D,
		x: number,
		y: number,
		blocked: boolean
	): boolean {
		const length = Mathf.hypot(x, y);

		if (!(length > this.deadZone) || length === Infinity) {
			stick.set(0, 0);
			return false;
		}

		if (blocked)
			return true;

		const scale = Mathf.min((length - this.deadZone) / (1 - this.deadZone), 1) / length;
		stick.set(x * scale, y * scale);

		return false;
	}

	/**
	 * Stop stick
	 * @param stick - Stick
	 * @returns Stick was moved
	*/
	private stop(stick: Vector2D): boolean {
		const moved = stick.x !== 0 || stick.y !== 0;
		stick.set(0, 0);

		return moved;
	}

	/**
	 * Change action states
	 * @param key - Action
	 * @param down - Action buttons are pressed
	*/
	private change(key: K, down: boolean): void {
		if (!down) {
			this.blocked.clear(key);

			if (this.hold.check(key)) {
				this.hold.clear(key);
				this.release.add(key);
			}
			return;
		}

		if (this.blocked.check(key))
			return;

		if (!this.hold.check(key))
			this.press.add(key);

		this.hold.add(key);
	}
}

export default Gamepad;
