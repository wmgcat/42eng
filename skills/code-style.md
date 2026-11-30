# Prompt: code style for 42eng

Follow this style when you write or change code. The references are `src/numerics/mathf.ts` and `src/numerics/ease.ts`.

## Files and modules

- TypeScript, one class per file.
- File names are in kebab-case: `mathf.ts`, `vector-2d.ts`.
- The main class is the default export, written at the end of the file.
- Import project modules by relative paths.
- A module depends only on what it needs and does nothing on import: no global state, listeners or DOM changes.

```ts
import Mathf from "./mathf";

class Ease {
	/**
	 * InQuad
	 * @param x - Progress [0, 1]
	 * @example
	 * Ease.inQuad(0.5) // 0.2500
	*/
	public static inQuad(x: number): number {
		return x * x;
	}
}

export default Ease;
```

## Formatting

- Indent with tabs.
- Double quotes for strings, semicolons are required.
- Opening braces stay on the same line.
- One empty line between methods.
- Spaces around binary operators.
- Write fractions without the leading zero: `.5`, `.75`. Examples in comments keep it: `0.5`.

## Naming

| What | Style | Example |
|---|---|---|
| Class | PascalCase | `Mathf`, `Ease` |
| Method, property | camelCase | `toRadians`, `inOutSine` |
| Constant | UPPER_CASE | `PI`, `E` |

- Names are short. A method is named after the action or the value: `distance`, `clamp`, `lerp`.
- Conversions start with `to`: `toRadians`, `toDegrees`.
- Common math arguments keep short names: `x`, `a`, `b`, `x1`, `y1`, `min`, `max`, `step`.

## Types and signatures

- Write `public` or `private` for every method.
- Write types of all parameters and the return type.
- One or two parameters stay on one line. Three or more go one per line, and the closing bracket with the return type gets its own line.

```ts
public static clamp(
	x: number,
	min: number,
	max: number
): number {
	return Mathf.min(Mathf.max(x, min), max);
}
```

- Stateless helpers are static methods.
- Constants are `static readonly`.

## Method bodies

- Keep a method small; a single `return` expression is preferred when it stays readable.
- Use early returns for special cases instead of `else`.
- A single statement after `if` needs no braces.
- A ternary is fine for choosing between two formulas.
- Name a repeated or unclear value with `const`.
- Call static members by the class name (`Ease.outBounce`), not by `this`, so a method works when passed as a function.
- Compare with `===` and `!==`.
- Use `Mathf` instead of `Math` in other modules.
- Use `**` for powers in formulas. Exception: repeated multiplication such as `x * x * x` is fine, it's short and fast. Don't rewrite existing formulas, the result may change in the last digits.
- Multiply by `.5` instead of dividing by 2.
- Don't create objects or arrays in methods which run every frame, unless the method returns them.

## Comments

- Every public method has a JSDoc block in English. Exception: references to native members, as in `MathBase`, share one comment on the class.
- The first line is a short title.
- Each parameter: `@param name - Description`. State the range if there is one: `Progress [0, 1]`.
- Add `@example` with the result in a comment when it helps to understand the value.
- The block closes with `*/` without a leading space.
- Comments inside a method explain why, not what.

### Graphs

Methods in `Ease` also have an ASCII graph of the function after `@example`, under the `Graph:` line. A new easing method gets a graph of its own function with the same axes and size. Don't copy a graph from another method.

## Scope

- Change only what the task requires, don't reformat other code.
- Don't add dependencies.
- If existing code contradicts these rules, follow the rules in new code and report the difference.
- Add or update tests by `skills/tests.md`.
