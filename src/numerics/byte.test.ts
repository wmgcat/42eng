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

	it("clear: deactivates a key", () => {
		byte.add("left", "right");
		byte.clear("left");

		expect(byte.check("left")).toBe(false);
    expect(byte.check("right")).toBe(true);
	});

	it("clear: clears all keys without arguments", () => {
		byte.add("left", "right", "jump");
		byte.clear();

		expect(byte.currentValue).toBe(0n);
		expect(byte.check("left", "right", "jump")).toBe(false);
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

	it("check: returns true for an empty list", () => {
		expect(byte.check()).toBe(true);
	});
});
