import {
	describe,
	it,
	expect,
	beforeEach,
	afterEach,
	vi
} from "vitest";
import Gamepad from "./gamepad";

describe("Gamepad", () => {
	type Action = "left" | "right" | "jump";

	let gamepad: Gamepad<Action>;
	let devices: ({ connected: boolean; buttons: { pressed: boolean; value: number }[]; axes: number[]; vibrationActuator?: any; hapticActuators?: any[] } | null)[];

	const rules: Record<number, Action> = {
		0: "jump",
		12: "jump",
		14: "left",
		15: "right"
	};

	const device = () => ({
		connected: true,
		buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
		axes: [ 0, 0, 0, 0 ]
	});

	const set = (pressed: boolean, ...buttons: number[]) => {
		for (const button of buttons)
			devices[0].buttons[button] = { pressed, value: Number(pressed) };
	};

	const pull = (button: number, value: number) =>
		devices[0].buttons[button] = { pressed: value > .5, value };

	const motor = () => ({
		playEffect: vi.fn(() => Promise.resolve("complete")),
		reset: vi.fn(() => Promise.resolve("complete"))
	});

	const tilt = (...axes: number[]) => devices[0].axes = axes;

	const expectStick = (stick: { x: number; y: number }, x: number, y: number) => {
		expect(stick.x).toBeCloseTo(x);
		expect(stick.y).toBeCloseTo(y);
	};

	const blur = () => window.dispatchEvent(new Event("blur"));

	const expectIdle = () => {
		expect(gamepad.hold.check()).toBe(true);
		expect(gamepad.press.check()).toBe(true);
		expect(gamepad.release.check()).toBe(true);
	};

	beforeEach(() => {
		devices = [ device(), null ];
		vi.stubGlobal("navigator", { getGamepads: () => devices });
		gamepad = new Gamepad(rules);
	});

	afterEach(() => {
		gamepad.unregistry();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("create: initializes all states", () => {
		expectIdle();
		expect(gamepad.connected).toBe(false);
		expectStick(gamepad.leftStick, 0, 0);
		expectStick(gamepad.rightStick, 0, 0);
	});

	it.each([ undefined, null, {} ])("create: rejects empty rules %s", (rules) => {
		expect(() => new Gamepad(rules)).toThrow();
	});

	it.each([ "jump", "-1", "1.5" ])("create: rejects button %s", (button) => {
		expect(() => new Gamepad({ [button]: "jump" })).toThrow();
	});

	it.each([ -1, 1.5, NaN, Infinity ])("create: rejects gamepad index %s", (index) => {
		expect(() => new Gamepad(rules, index)).toThrow();
	});

	it.each([ -.1, 1, 2, NaN, Infinity ])("create: rejects dead zone %s", (deadZone) => {
		expect(() => new Gamepad(rules, 0, deadZone)).toThrow();
	});

	it.each([ -.1, 1, NaN, Infinity ])("create: rejects trigger zone %s", (zone) => {
		expect(() => new Gamepad(rules, 0, .15, zone)).toThrow();
	});

	it("connected: returns true after update", () => {
		gamepad.registry();
		gamepad.update();

		expect(gamepad.connected).toBe(true);
	});

	it("connected: returns false after disconnect", () => {
		gamepad.registry();
		gamepad.update();
		devices[0] = null;
		gamepad.update();

		expect(gamepad.connected).toBe(false);
	});

	it("registry: registers event listeners", () => {
		const spy = vi.spyOn(window, "addEventListener");

		expect(gamepad.registry()).toBe(true);
		expect(spy).toHaveBeenCalledWith("blur", expect.any(Function));
	});

	it("registry: doesn't register listeners twice", () => {
		gamepad.registry();

		expect(gamepad.registry()).toBe(false);
	});

	it("unregistry: removes event listeners", () => {
		const spy = vi.spyOn(window, "removeEventListener");

		gamepad.registry();

		expect(gamepad.unregistry()).toBe(true);
		expect(spy).toHaveBeenCalledWith("blur", expect.any(Function));
	});

	it("unregistry: resets all states", () => {
		gamepad.registry();
		set(true, 0);
		gamepad.update();
		gamepad.unregistry();

		expectIdle();
		expect(gamepad.connected).toBe(false);
	});

	it("unregistry: forgets blocked actions", () => {
		gamepad.registry();
		set(true, 0);
		gamepad.update();
		blur();
		gamepad.unregistry();
		gamepad.registry();
		gamepad.update();

		expect(gamepad.press.check("jump")).toBe(true);
	});

	it("unregistry: returns false when not registered", () => {
		expect(gamepad.unregistry()).toBe(false);
	});

	it("update: activates hold and press", () => {
		gamepad.registry();
		set(true, 14);

		expect(gamepad.update()).toBe(true);
		expect(gamepad.hold.check("left")).toBe(true);
		expect(gamepad.press.check("left")).toBe(true);
		expect(gamepad.release.check("left")).toBe(false);
		expect(gamepad.hold.check("right")).toBe(false);
	});

	it("update: supports several actions at once", () => {
		gamepad.registry();
		set(true, 0, 15);
		gamepad.update();

		expect(gamepad.hold.check("jump", "right")).toBe(true);
	});

	it("update: doesn't repeat press while button is held", () => {
		gamepad.registry();
		set(true, 14);
		gamepad.update();
		gamepad.reset();
		gamepad.update();

		expect(gamepad.hold.check("left")).toBe(true);
		expect(gamepad.press.check("left")).toBe(false);
	});

	it("update: activates release and clears hold", () => {
		gamepad.registry();
		set(true, 14);
		gamepad.update();
		gamepad.reset();
		set(false, 14);
		gamepad.update();

		expect(gamepad.hold.check("left")).toBe(false);
		expect(gamepad.press.check("left")).toBe(false);
		expect(gamepad.release.check("left")).toBe(true);
	});

	it("update: holds action while any of its buttons is pressed", () => {
		gamepad.registry();
		set(true, 0, 12);
		gamepad.update();
		gamepad.reset();
		set(false, 0);
		gamepad.update();

		expect(gamepad.hold.check("jump")).toBe(true);
		expect(gamepad.press.check("jump")).toBe(false);
		expect(gamepad.release.check("jump")).toBe(false);
	});

	it("update: reads gamepad by index", () => {
		const second = new Gamepad(rules, 1);
		devices[1] = device();
		devices[1].buttons[0] = { pressed: true, value: 1 };

		second.registry();
		gamepad.registry();
		second.update();
		gamepad.update();

		expect(second.hold.check("jump")).toBe(true);
		expect(gamepad.hold.check("jump")).toBe(false);
		second.unregistry();
	});

	it("update: ignores unknown buttons", () => {
		gamepad.registry();
		set(true, 1, 2);
		gamepad.update();

		expectIdle();
	});

	it("update: ignores missing buttons", () => {
		gamepad.registry();
		devices[0].buttons = [];

		expect(gamepad.update()).toBe(true);
		expectIdle();
	});

	it("update: doesn't read buttons when not registered", () => {
		set(true, 0);

		expect(gamepad.update()).toBe(false);
		expectIdle();
	});

	it.each<[string, () => void]>([
		["empty slot", () => devices[0] = null],
		["empty list", () => devices = []],
		["disconnected gamepad", () => devices[0].connected = false],
		["missing API", () => vi.stubGlobal("navigator", {})]
	])("update: releases held actions with %s", (_, disconnect) => {
		gamepad.registry();
		set(true, 0);
		gamepad.update();
		gamepad.reset();
		disconnect();

		expect(gamepad.update()).toBe(false);
		expect(gamepad.hold.check("jump")).toBe(false);
		expect(gamepad.release.check("jump")).toBe(true);
	});

	it("leftStick: reads the first pair of axes", () => {
		gamepad.registry();
		tilt(1, 0, 0, 0);
		gamepad.update();

		expectStick(gamepad.leftStick, 1, 0);
		expectStick(gamepad.rightStick, 0, 0);
	});

	it("rightStick: reads the second pair of axes", () => {
		gamepad.registry();
		tilt(0, 0, 0, -1);
		gamepad.update();

		expectStick(gamepad.leftStick, 0, 0);
		expectStick(gamepad.rightStick, 0, -1);
	});

	it.each<[string, number, number, number, number]>([
		["inside dead zone", .1, -.1, 0, 0],
		["on dead zone edge", .15, 0, 0, 0],
		["in the middle of the way", .575, 0, .5, 0],
		["negative direction", 0, -.575, 0, -.5],
		["diagonal", .345, .46, .3, .4],
		["small axis outside dead zone", .575, .01, .5, .0087]
	])("leftStick: handles %s", (_, x, y, expectedX, expectedY) => {
		gamepad.registry();
		tilt(x, y, 0, 0);
		gamepad.update();

		expectStick(gamepad.leftStick, expectedX, expectedY);
	});

	it("leftStick: limits length in the corner", () => {
		gamepad.registry();
		tilt(1, 1, 0, 0);
		gamepad.update();

		expectStick(gamepad.leftStick, Math.SQRT1_2, Math.SQRT1_2);
	});

	it("leftStick: supports zero dead zone", () => {
		const exact = new Gamepad(rules, 0, 0);
		exact.registry();
		tilt(.01, 0, 0, 0);
		exact.update();

		expectStick(exact.leftStick, .01, 0);
		exact.unregistry();
	});

	it.each<[string, number[]]>([
		["missing axes", []],
		["one axis", [ 1 ]],
		["invalid axes", [ NaN, 1, Infinity, 0 ]]
	])("leftStick: ignores %s", (_, axes) => {
		gamepad.registry();
		tilt(...axes);
		gamepad.update();

		expectStick(gamepad.leftStick, 0, 0);
		expectStick(gamepad.rightStick, 0, 0);
	});

	it("leftStick: keeps the same object", () => {
		const stick = gamepad.leftStick;
		gamepad.registry();
		tilt(1, 0, 0, 0);
		gamepad.update();

		expect(gamepad.leftStick).toBe(stick);
	});

	it("update: doesn't read sticks when not registered", () => {
		tilt(1, 0, 1, 0);
		gamepad.update();

		expectStick(gamepad.leftStick, 0, 0);
		expectStick(gamepad.rightStick, 0, 0);
	});

	it("update: stops sticks after disconnect", () => {
		gamepad.registry();
		tilt(1, 0, 0, 1);
		gamepad.update();
		devices[0].connected = false;
		gamepad.update();

		expectStick(gamepad.leftStick, 0, 0);
		expectStick(gamepad.rightStick, 0, 0);
	});

	it("unregistry: stops sticks and forgets blocked sticks", () => {
		gamepad.registry();
		tilt(1, 0, 0, 1);
		gamepad.update();
		blur();
		gamepad.unregistry();

		expectStick(gamepad.leftStick, 0, 0);
		gamepad.registry();
		gamepad.update();
		expectStick(gamepad.leftStick, 1, 0);
		expectStick(gamepad.rightStick, 0, 1);
	});

	it("reset: doesn't change sticks", () => {
		gamepad.registry();
		tilt(1, 0, 0, 1);
		gamepad.update();
		gamepad.reset();

		expectStick(gamepad.leftStick, 1, 0);
		expectStick(gamepad.rightStick, 0, 1);
	});

	it("blur: stops sticks until they return to center", () => {
		gamepad.registry();
		tilt(1, 0, 0, 1);
		gamepad.update();
		blur();
		expectStick(gamepad.leftStick, 0, 0);

		// The second blur must keep the block
		blur();
		gamepad.update();
		expectStick(gamepad.leftStick, 0, 0);
		expectStick(gamepad.rightStick, 0, 0);

		tilt(0, 0, 0, 1);
		gamepad.update();
		tilt(1, 0, 0, 1);
		gamepad.update();
		expectStick(gamepad.leftStick, 1, 0);
		expectStick(gamepad.rightStick, 0, 0);
	});

	it("blur: doesn't block centered stick", () => {
		gamepad.registry();
		gamepad.update();
		blur();
		tilt(1, 0, 0, 0);
		gamepad.update();

		expectStick(gamepad.leftStick, 1, 0);
	});

	it("value: returns zero before update", () => {
		expect(gamepad.value("jump")).toBe(0);
	});

	it.each<[string, number, number]>([
		["released button", 0, 0],
		["value inside zone", .04, 0],
		["value on zone edge", .05, 0],
		["half pressed button", .525, .5],
		["fully pressed button", 1, 1],
		["too large value", 2, 1],
		["negative value", -1, 0],
		["invalid value", NaN, 0]
	])("value: handles %s", (_, value, expected) => {
		gamepad.registry();
		pull(14, value);
		gamepad.update();

		expect(gamepad.value("left")).toBeCloseTo(expected);
	});

	it("value: supports zero trigger zone", () => {
		const exact = new Gamepad(rules, 0, .15, 0);
		exact.registry();
		pull(14, .01);
		exact.update();

		expect(exact.value("left")).toBeCloseTo(.01);
		exact.unregistry();
	});

	it("value: returns the largest value of action buttons", () => {
		gamepad.registry();
		pull(0, .2);
		pull(12, .81);
		gamepad.update();

		expect(gamepad.value("jump")).toBeCloseTo(.8);
	});

	it("value: returns zero for unknown action", () => {
		gamepad.registry();
		set(true, 0);
		gamepad.update();

		expect(gamepad.value("unknown" as Action)).toBe(0);
	});

	it("value: doesn't change hold", () => {
		gamepad.registry();
		pull(14, .3);
		gamepad.update();

		expect(gamepad.value("left")).toBeGreaterThan(0);
		expect(gamepad.hold.check("left")).toBe(false);
	});

	it("update: ignores values when not registered", () => {
		pull(14, 1);
		gamepad.update();

		expect(gamepad.value("left")).toBe(0);
	});

	it("update: clears values after disconnect", () => {
		gamepad.registry();
		pull(14, 1);
		gamepad.update();
		devices[0] = null;
		gamepad.update();

		expect(gamepad.value("left")).toBe(0);
	});

	it("reset: doesn't change values", () => {
		gamepad.registry();
		pull(14, 1);
		gamepad.update();
		gamepad.reset();

		expect(gamepad.value("left")).toBe(1);
	});

	it("blur: stops values until buttons are released", () => {
		gamepad.registry();
		pull(14, .3);
		gamepad.update();
		blur();

		expect(gamepad.value("left")).toBe(0);
		blur();
		gamepad.update();
		expect(gamepad.value("left")).toBe(0);

		pull(14, 0);
		gamepad.update();
		pull(14, 1);
		gamepad.update();
		expect(gamepad.value("left")).toBe(1);
	});

	it("unregistry: clears values and blocks", () => {
		gamepad.registry();
		pull(14, 1);
		gamepad.update();
		blur();
		gamepad.unregistry();

		expect(gamepad.value("left")).toBe(0);
		gamepad.registry();
		gamepad.update();
		expect(gamepad.value("left")).toBe(1);
	});

	it("vibrate: plays effect on both motors", () => {
		const actuator = devices[0].vibrationActuator = motor();
		gamepad.registry();

		expect(gamepad.vibrate(200, 1, .5)).toBe(true);
		expect(actuator.playEffect).toHaveBeenCalledWith("dual-rumble", {
			duration: 200,
			strongMagnitude: 1,
			weakMagnitude: .5
		});
	});

	it.each<[string, number[], number, number]>([
		["full magnitude by default", [ 100 ], 1, 1],
		["equal magnitudes by default", [ 100, .3 ], .3, .3]
	])("vibrate: uses %s", (_, args, strong, weak) => {
		const actuator = devices[0].vibrationActuator = motor();
		gamepad.registry();
		gamepad.vibrate(...args as [number, number?]);

		expect(actuator.playEffect).toHaveBeenCalledWith("dual-rumble", {
			duration: 100,
			strongMagnitude: strong,
			weakMagnitude: weak
		});
	});

	it("vibrate: uses the largest magnitude for one motor", () => {
		const pulse = vi.fn(() => Promise.resolve(true));
		devices[0].hapticActuators = [ { pulse } ];
		gamepad.registry();

		expect(gamepad.vibrate(200, .2, .7)).toBe(true);
		expect(pulse).toHaveBeenCalledWith(.7, 200);
	});

	it("vibrate: uses gamepad by index", () => {
		const first = devices[0].vibrationActuator = motor();
		devices[1] = device();
		const second = devices[1].vibrationActuator = motor();
		const other = new Gamepad(rules, 1);
		other.registry();
		other.vibrate(100);

		expect(second.playEffect).toHaveBeenCalled();
		expect(first.playEffect).not.toHaveBeenCalled();
		other.unregistry();
	});

	it.each([ -1, NaN, Infinity ])("vibrate: rejects duration %s", (duration) => {
		const actuator = devices[0].vibrationActuator = motor();
		gamepad.registry();

		expect(() => gamepad.vibrate(duration)).toThrow();
		expect(actuator.playEffect).not.toHaveBeenCalled();
	});

	it.each([ -.1, 1.1, NaN, Infinity ])("vibrate: rejects magnitude %s", (value) => {
		const actuator = devices[0].vibrationActuator = motor();
		gamepad.registry();

		expect(() => gamepad.vibrate(100, value, 0)).toThrow();
		expect(() => gamepad.vibrate(100, 0, value)).toThrow();
		expect(actuator.playEffect).not.toHaveBeenCalled();
	});

	it("vibrate: returns false when not registered", () => {
		const actuator = devices[0].vibrationActuator = motor();

		expect(gamepad.vibrate(100)).toBe(false);
		expect(actuator.playEffect).not.toHaveBeenCalled();
	});

	it.each<[string, () => void]>([
		["missing motor", () => {}],
		["null motor", () => devices[0].vibrationActuator = null],
		["empty motor list", () => devices[0].hapticActuators = []],
		["motor without methods", () => devices[0].vibrationActuator = {}],
		["empty slot", () => devices[0] = null],
		["missing API", () => vi.stubGlobal("navigator", {})]
	])("vibrate: returns false with %s", (_, prepare) => {
		prepare();
		gamepad.registry();

		expect(gamepad.vibrate(100)).toBe(false);
		expect(gamepad.stopVibration()).toBe(false);
	});

	it("vibrate: ignores browser rejection", async () => {
		const result = Promise.reject(new Error("rejected"));
		const spy = vi.spyOn(result, "catch");
		devices[0].vibrationActuator = { playEffect: () => result };
		gamepad.registry();

		expect(gamepad.vibrate(100)).toBe(true);
		expect(spy).toHaveBeenCalled();
	});

	it("stopVibration: stops motors", () => {
		const actuator = devices[0].vibrationActuator = motor();
		gamepad.registry();

		expect(gamepad.stopVibration()).toBe(true);
		expect(actuator.reset).toHaveBeenCalledTimes(1);
	});

	it("stopVibration: stops one motor by empty pulse", () => {
		const pulse = vi.fn(() => Promise.resolve(true));
		devices[0].hapticActuators = [ { pulse } ];
		gamepad.registry();

		expect(gamepad.stopVibration()).toBe(true);
		expect(pulse).toHaveBeenCalledWith(0, 0);
	});

	it("stopVibration: returns false when not registered", () => {
		const actuator = devices[0].vibrationActuator = motor();

		expect(gamepad.stopVibration()).toBe(false);
		expect(actuator.reset).not.toHaveBeenCalled();
	});

	it.each<[string, () => void]>([
		["blur", () => blur()],
		["unregistry", () => gamepad.unregistry()]
	])("%s: stops vibration", (_, action) => {
		const actuator = devices[0].vibrationActuator = motor();
		gamepad.registry();
		action();

		expect(actuator.reset).toHaveBeenCalledTimes(1);
	});

	it("blur: releases all held actions", () => {
		gamepad.registry();
		set(true, 0, 14, 15);
		gamepad.update();
		blur();

		expect(gamepad.hold.check()).toBe(true);
		expect(gamepad.press.check()).toBe(true);
		expect(gamepad.release.check("left", "right", "jump")).toBe(true);
	});

	it("blur: doesn't press again while button isn't released", () => {
		gamepad.registry();
		set(true, 0);
		gamepad.update();
		blur();
		gamepad.reset();
		gamepad.update();

		expectIdle();
	});

	it("blur: allows press after button is released", () => {
		gamepad.registry();
		set(true, 0);
		gamepad.update();
		blur();
		set(false, 0);
		gamepad.update();
		set(true, 0);
		gamepad.update();

		expect(gamepad.hold.check("jump")).toBe(true);
		expect(gamepad.press.check("jump")).toBe(true);
	});

	it("blur: doesn't release inactive actions", () => {
		gamepad.registry();
		blur();

		expectIdle();
	});

	it("reset: clears press and release without changing hold", () => {
		gamepad.registry();
		set(true, 14);
		gamepad.update();
		set(false, 14);
		set(true, 15);
		gamepad.update();

		expect(gamepad.reset()).toBe(true);
		expect(gamepad.hold.check("right")).toBe(true);
		expect(gamepad.press.check()).toBe(true);
		expect(gamepad.release.check()).toBe(true);
	});

	it("reset: handles idle states", () => {
		gamepad.reset();

		expectIdle();
	});
});
