[![npm version](https://img.shields.io/npm/v/@itrocks/precision?logo=npm)](https://www.npmjs.org/package/@itrocks/precision)
[![npm downloads](https://img.shields.io/npm/dm/@itrocks/precision)](https://www.npmjs.org/package/@itrocks/precision)
[![GitHub](https://img.shields.io/github/last-commit/itrocks-ts/precision?color=2dba4e&label=commit&logo=github)](https://github.com/itrocks-ts/precision)
[![issues](https://img.shields.io/github/issues/itrocks-ts/precision)](https://github.com/itrocks-ts/precision/issues)
[![discord](https://img.shields.io/discord/1314141024020467782?color=7289da&label=discord&logo=discord&logoColor=white)](https://25.re/ditr)

# precision

@Precision decorator to define fixed or adaptive precision for numbers and dates.

*This documentation was written by an artificial intelligence and may contain errors or approximations.
It has not yet been fully reviewed by a human. If anything seems unclear or incomplete,
please feel free to contact the author of this package.*

## Installation

```bash
npm i @itrocks/precision
```

## Usage

Apply `@Precision` to a property. A single argument fixes the display precision. Two arguments set the minimum
display precision and the maximum precision for display and storage. Subclasses inherit the decorated precision.

```ts
import { Day, Minute, Precision } from '@itrocks/precision'

class Appointment
{
	@Precision(0, 2)
	cost = 0

	@Precision(Minute)
	starts = new Date()

	@Precision(Day, Minute)
	ends?: Date
}
```

With a value of `12.5`, the cost displays one decimal place. A start at midnight displays `00:00` after the date.
An end at midnight displays the date alone. Both times display `09:00` at nine o'clock.

### Dates in it.rocks

Use the string constants `Day`, `Hour`, `Minute`, `Second` and `Millisecond` in order from coarsest to finest.
An undecorated `Date` has the same precision as `@Precision(Day)`.

The [core transformers](https://github.com/itrocks-ts/core-transformers) use the local date format.
The [MySQL maintainer](https://github.com/itrocks-ts/mysql-maintainer) derives the column type from the maximum.

| Precision                     | Midnight    | 09:00       | 09:12:34.567 | MySQL         |
| ----------------------------- | ----------- | ----------- | ------------ | ------------- |
| `Day`                         | Date only   | Date only   | Date only    | `DATE`        |
| `Day, Hour`                   | Date only   | `9h`        | `9h`         | `DATETIME`    |
| `Day, Minute`                 | Date only   | `09:00`     | `09:13`      | `DATETIME`    |
| `Day, Second`                 | Date only   | `09:00`     | `09:12:35`   | `DATETIME`    |
| `Day, Millisecond`            | Date only   | `09:00`     | `09:12:34.567` | `DATETIME(3)` |
| `Minute`                      | `00:00`     | `09:00`     | `09:13`      | `DATETIME`    |

Time components follow the date. With an adaptive range, non-zero seconds require `HH:MM:SS` and non-zero
milliseconds require `HH:MM:SS.MMM`. A fixed precision includes trailing zeroes.

Input and storage round to the nearest maximum unit, rounding halfway values upwards. For example, `23:30` at
hour precision becomes midnight the next day. Day precision keeps the local calendar day.

## API

- `Precision(minimum, maximum?)` accepts two numeric digit counts or two `DateUnit` constants. Omitting `maximum`
  sets it to `minimum`. A mixed pair throws a `TypeError`. A reversed date range throws a `RangeError`.
- `precisionOf(target, property)` reads the declared bounds on a class or instance. For an undecorated property,
  it uses the [reflected type](https://github.com/itrocks-ts/reflect). A `Date` defaults to `Day` for both bounds,
  including optional dates with no value. Numbers default to `WHOLE` with both bounds set to `0`.
- `NumberPrecision` holds numeric `minimum` and `maximum` bounds. `DatePrecision` holds `DateUnit` bounds.
- `roundDate(value, unit)` returns the rounded local date without mutating the input. Millisecond precision
  returns the original date.
