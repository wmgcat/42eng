import {
	describe,
	it,
	expect,
	beforeEach
} from "vitest";
import Byte from "./byte";

describe("Byte", () => {
	let byte: Byte<string>;

	beforeEach(() => {
		byte = new Byte([
			"left",
			"right",
			"jump"
		]);
	});

	it("create: check created keys", () => {
		expect(byte.getValue("left")).toBe(1n);
		expect(byte.getValue("right")).toBe(2n);
		expect(byte.getValue("jump")).toBe(4n);
	});

	it("create: doesn't create duplicate keys", () => {
		const byte = new Byte([
			"left",
			"right",
			"left"
		]);

		expect(byte.size).toBe(2);
		expect(byte.getValue("left")).toBe(1n);
		expect(byte.getValue("right")).toBe(2n);
	});

	it("create: works without keys", () => {
		const byte = new Byte();

		expect(byte.size).toBe(0);
		expect(byte.currentValue).toBe(0n);
	});

	it("create: works with an empty list", () => {
		const byte = new Byte([]);

		expect(byte.size).toBe(0);
		expect(byte.currentValue).toBe(0n);
	});

	it("getValue: returns zero for an unknown key", () => {
		expect(byte.getValue("unknown")).toBe(0n);
	});

	it("currentValue: returns active flags", () => {
		byte.add("right", "jump");

		expect(byte.currentValue).toBe(6n);
	});

	it("currentValue: keeps zero after unknown key", () => {
		byte.add("unknown");
		byte.clear("unknown");

		expect(byte.currentValue).toBe(0n);
	});

	it("size: returns keys count", () => {
		expect(byte.size).toBe(3);
	});

	it("size: doesn't count unknown keys", () => {
		byte.add("unknown");

		expect(byte.size).toBe(3);
	});

	it("add: activates a key", () => {
		byte.add("left");

		expect(byte.check("left")).toBe(true);
		expect(byte.check("right")).toBe(false);
		expect(byte.check("left", "right")).toBe(false);
	});

	it("add: activates multiple keys", () => {
		byte.add("left", "jump");
		
		expect(byte.check("left", "jump")).toBe(true);
		expect(byte.check("right")).toBe(false);
		expect(byte.currentValue).toBe(5n);
	});

	it("add: doesn't change an already active key", () => {
		byte.add("left");
		byte.add("left");

		expect(byte.currentValue).toBe(1n);
	});

	it("add: changes nothing without arguments", () => {
		byte.add("left");
		byte.add();

		expect(byte.currentValue).toBe(1n);
	});

	it("add: ignores an unknown key", () => {
		byte.add("unknown");

		expect(byte.currentValue).toBe(0n);
	});

	it("clear: deactivates a key", () => {
		byte.add("left", "right");
		byte.clear("left");

		expect(byte.check("left")).toBe(false);
		expect(byte.check("right")).toBe(true);
	});

	it("clear: deactivates multiple keys", () => {
		byte.add("left", "right", "jump");
		byte.clear("left", "jump");

		expect(byte.currentValue).toBe(2n);
	});

	it("clear: changes nothing without arguments", () => {
		byte.add("left", "right", "jump");
		byte.clear();

		expect(byte.currentValue).toBe(7n);
	});

	it("clear: changes nothing with an empty list", () => {
		byte.add("left", "jump");
		byte.clear(...[]);

		expect(byte.currentValue).toBe(5n);
	});

	it("clear: ignores inactive and unknown keys", () => {
		byte.add("left");
		byte.clear("right", "unknown");

		expect(byte.currentValue).toBe(1n);
	});

	it("reset: deactivates all keys", () => {
		byte.add("left", "right", "jump");
		byte.reset();

		expect(byte.currentValue).toBe(0n);
		expect(byte.check()).toBe(true);
	});

	it("reset: keeps registered keys", () => {
		byte.add("jump");
		byte.reset();
		byte.add("jump");

		expect(byte.size).toBe(3);
		expect(byte.currentValue).toBe(4n);
	});

	it("reset: handles empty flags", () => {
		byte.reset();

		expect(byte.currentValue).toBe(0n);
	});

	it("check: returns true when all keys are active", () => {
		byte.add("left", "jump");

		expect(byte.check("left", "jump")).toBe(true);
		expect(byte.check("left", "right")).toBe(false);
	});

	it("check: returns false when at least one key is inactive", () => {
		byte.add("left");
		expect(byte.check("left", "jump")).toBe(false);
	});

	it("check: returns false for an unknown key", () => {
		expect(byte.check("unknown")).toBe(false);
	});

	it("check: returns true for an empty list without active keys", () => {
		expect(byte.check()).toBe(true);
	});

	it("check: returns false for an empty list with active keys", () => {
		byte.add("left");

		expect(byte.check()).toBe(false);
	});
});
