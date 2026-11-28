
import {
	describe,
	it,
	expect,
	beforeEach,
	afterEach,
	vi
} from "vitest";
import Keyboard from "./keyboard";

describe("Keyboard", () => {
	let keyboard: Keyboard<"left" | "right" | "jump">;

	const rules = {
		KeyA: "left",
		KeyD: "right",
		Space: "jump"
	} as const;

	const dispatch = (type: "keydown" | "keyup", code: string) => {
		window.dispatchEvent(new window.KeyboardEvent(type, { code }));
	};

	beforeEach(() => {
		keyboard = new Keyboard(rules);
	});

	afterEach(() => {
		keyboard.unregistry();
	});

	it("create: initializes all states", () => {
		expect(keyboard.hold.check("left")).toBe(false);
		expect(keyboard.press.check("left")).toBe(false);
		expect(keyboard.release.check("left")).toBe(false);
	});

	it("registry: registers event listeners", () => {
		const spy = vi.spyOn(window, "addEventListener");

		keyboard.registry();

		expect(spy).toHaveBeenCalledWith("keydown", expect.any(Function));
		expect(spy).toHaveBeenCalledWith("keyup", expect.any(Function));
		expect(spy).toHaveBeenCalledWith("blur", expect.any(Function));

		spy.mockRestore();
	});

	it("registry: doesn't register listeners twice", () => {
		keyboard.registry();

		expect(keyboard.registry()).toBe(false);
	});

	it("keydown: activates hold and press", () => {
		keyboard.registry();
		dispatch("keydown", "KeyA");

		expect(keyboard.hold.check("left")).toBe(true);
		expect(keyboard.press.check("left")).toBe(true);
		expect(keyboard.release.check("left")).toBe(false);
	});

	it("keydown: doesn't repeat press while key is held", () => {
		keyboard.registry();

		dispatch("keydown", "KeyA");
		keyboard.reset();
		dispatch("keydown", "KeyA");

		expect(keyboard.hold.check("left")).toBe(true);
		expect(keyboard.press.check("left")).toBe(false);
	});

	it("keyup: activates release and clears hold", () => {
		keyboard.registry();

		dispatch("keydown", "KeyA");
		keyboard.reset();
		dispatch("keyup", "KeyA");

		expect(keyboard.hold.check("left")).toBe(false);
		expect(keyboard.press.check("left")).toBe(false);
		expect(keyboard.release.check("left")).toBe(true);
	});

	it("keyup: doesn't release an inactive key", () => {
		keyboard.registry();
		dispatch("keyup", "KeyA");

		expect(keyboard.release.check("left")).toBe(false);
	});

	it("keydown: ignores unknown keys", () => {
		keyboard.registry();
		dispatch("keydown", "KeyB");

		expect(keyboard.hold.check("left", "right", "jump")).toBe(false);
		expect(keyboard.press.check("left", "right", "jump")).toBe(false);
	});

	it("blur: releases all held keys", () => {
		keyboard.registry();

		dispatch("keydown", "KeyA");
		dispatch("keydown", "KeyD");
		dispatch("keydown", "Space");

		window.dispatchEvent(new Event("blur"));

		expect(keyboard.hold.check("left", "right", "jump")).toBe(false);
		expect(keyboard.press.check("left", "right", "jump")).toBe(false);
		expect(keyboard.release.check("left", "right", "jump")).toBe(true);
	});

	it("reset: clears press and release without changing hold", () => {
		keyboard.registry();

		dispatch("keydown", "KeyA");
		dispatch("keyup", "KeyA");
		dispatch("keydown", "KeyD");

		keyboard.reset();

		expect(keyboard.hold.check("right")).toBe(true);
		expect(keyboard.press.check("left", "right")).toBe(false);
		expect(keyboard.release.check("left")).toBe(false);
	});

	it("unregistry: removes event listeners", () => {
		const spy = vi.spyOn(window, "removeEventListener");

		keyboard.registry();
		keyboard.unregistry();

		expect(spy).toHaveBeenCalledWith("keydown", expect.any(Function));
		expect(spy).toHaveBeenCalledWith("keyup", expect.any(Function));
		expect(spy).toHaveBeenCalledWith("blur", expect.any(Function));

		spy.mockRestore();
	});

	it("unregistry: resets all states", () => {
		keyboard.registry();

		dispatch("keydown", "KeyA");
		keyboard.unregistry();

		expect(keyboard.hold.check("left")).toBe(false);
		expect(keyboard.press.check("left")).toBe(false);
		expect(keyboard.release.check("left")).toBe(false);
	});

	it("unregistry: returns false when not registered", () => {
		expect(keyboard.unregistry()).toBe(false);
	});

	it("unregistry: doesn't receive events after unregistering", () => {
		keyboard.registry();
		keyboard.unregistry();

		dispatch("keydown", "KeyA");

		expect(keyboard.hold.check("left")).toBe(false);
		expect(keyboard.press.check("left")).toBe(false);
	});
});
