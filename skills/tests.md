# Prompt: tests for 42eng

Write tests for the given module. The reference for style is `src/numerics/mathf.test.ts`.

## Before you start

1. Read the whole module: every public method, property, getter and setter.
2. For each one, work out the expected behavior from the code and comments: result, state changes, errors.
3. If the module already has tests, extend them and don't remove existing checks without a reason.

## File

- Place it next to the module: `mathf.ts` → `mathf.test.ts`.
- Use `vitest`, import only what you need, one name per line.
- Indent with tabs, use double quotes for strings, semicolons are required.
- Import the tested module by a relative path.

```ts
import {
	describe,
	it,
	expect
} from "vitest";
import Mathf from "./mathf";

describe("Mathf", () => {
	it("create: exports math class", () => {
		expect(Mathf).toBeDefined();
	});

	it("clamp: limits value to minimum", () => {
		expect(Mathf.clamp(-5, 0, 10)).toBe(0);
	});

	it("clamp: returns max for inverted limits", () => {
		expect(Mathf.clamp(5, 10, 0)).toBe(0);
	});
});
```

## Structure

- One `describe` named after the class.
- The first test is `create: ...`: the class is exported or an instance is created with the correct initial state.
- The following tests go in the order of class members, tests of one method stay together.
- Use nested `describe` and `it.each` only when there are many similar cases and the file would be repetitive without them.

## Names

Format: `"method: what happens"`, in English, starting with a lowercase letter.

| Description starts with | When to use |
|---|---|
| `returns ...` | result |
| `supports ...` | valid special input: negative numbers, zero range |
| `limits ...` | value is limited |
| `handles ...` | degenerate case |
| `rejects ...` | error on invalid input |
| `ignores ...` | invalid input is silently skipped |
| `keeps ...`, `doesn't ...` | something must not change |

## Rules

- One test checks one behavior. Several `expect` calls are fine if they are different inputs for that same behavior.
- A test doesn't depend on other tests or on the run order. Create shared initial state in `beforeEach`.
- Mock time, randomness and events with `vi`; after mocking, call `vi.restoreAllMocks()` in `afterEach`.
- Write expected values as literals, don't calculate them with the same algorithm as the code.
- Compare integers and exact values with `toBe`, fractions with `toBeCloseTo`, objects with `toEqual`.
- Check ranges with `toBeGreaterThanOrEqual` and `toBeLessThan`.
- Add comments only where the name and the code don't explain why the result is expected.

## Positive tests

For each method, check what applies:

- common case;
- range limits and values exactly on the limit;
- zero, negative and fractional numbers;
- equal or empty arguments;
- return value of a method which returns `this`;
- whether the object and the arguments are modified.

## Negative tests (required)

Every method which takes arguments or depends on state must have at least one negative test. If a negative case is impossible, say so in your answer.

| Situation | What to check | Example |
|---|---|---|
| Method validates input | an error is thrown | `expect(() => random.int(10, 1)).toThrow()` |
| Error while changing state | state stays the same | value doesn't change after an invalid `seed` |
| Method answers "no" | returns `false` or `null` | `check("unknown")`, ray which misses the target |
| Unknown key or object | call changes nothing | `byte.add("unknown")` |
| Call in a wrong state | repeated or premature call is safe | `stop()` on an already stopped timer |
| Result object `out` | not modified on failure | `collision.test.ts` |
| Method doesn't validate input | actual behavior is fixed by the test | `Mathf.sqrt(-1)` returns `NaN` |

Values for checking invalid input: `NaN`, `Infinity`, `-Infinity`, negative size, swapped `min` and `max`, empty list, omitted optional argument.

```ts
it("sqrt: returns NaN for negative value", () => {
	expect(Mathf.sqrt(-1)).toBeNaN();
});

it("lerp: returns NaN for invalid step", () => {
	expect(Mathf.lerp(0, 10, NaN)).toBeNaN();
});

it("min: returns Infinity without arguments", () => {
	expect(Mathf.min()).toBe(Infinity);
});
```

Don't pass values of a wrong type through `as any` unless the method checks them at runtime.

## Scope

- Change test files only. Don't fix the source code.
- If a behavior looks like a bug, don't adjust the expectation to it. Keep the test with the correct expectation and report it: method, input, expected and actual result.
- If the code and comments don't make clear which behavior is correct, ask.

## Verification

Run `npx vitest run`. In your answer, state how many tests passed, which ones failed and why, and which cases are not covered.
