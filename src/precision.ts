import { fileOf }          from '@itrocks/class-file'
import { isObject }        from '@itrocks/class-type'
import { ObjectOrType }    from '@itrocks/class-type'
import { decorate }        from '@itrocks/decorator/property'
import { decoratorOf }     from '@itrocks/decorator/property'
import { ReflectProperty } from '@itrocks/reflect'

export type DateUnit = typeof Day | typeof Hour | typeof Minute | typeof Second | typeof Millisecond

export interface DatePrecision
{
	maximum: DateUnit
	minimum: DateUnit
}

export interface NumberPrecision
{
	maximum: number
	minimum: number
}

export const Day         = 'day'
export const Hour        = 'hour'
export const Millisecond = 'millisecond'
export const Minute      = 'minute'
export const Second      = 'second'

const DAY: DatePrecision = { minimum: Day, maximum: Day }
const PRECISION          = Symbol('precision')
const units              = [Day, Hour, Minute, Second, Millisecond]

export const WHOLE = { minimum: 0, maximum: 0 }

export function Precision<T extends object>(minimum: number, maximum?: number): ReturnType<typeof decorate<T>>
export function Precision<T extends object>(minimum: DateUnit, maximum?: DateUnit): ReturnType<typeof decorate<T>>
export function Precision<T extends object>(minimum: number | DateUnit, maximum = minimum)
{
	if (typeof minimum !== typeof maximum) {
		throw new TypeError('Precision must use two numbers or two date units')
	}
	if (
		(typeof minimum === 'string') && (typeof maximum === 'string')
		&& (units.indexOf(minimum) > units.indexOf(maximum))
	) {
		throw new RangeError('Date precision must run from the coarser to the finer unit')
	}
	return decorate<T>(PRECISION, { minimum, maximum })
}

export function precisionOf<K extends PropertyKey>(
	target: ObjectOrType<Partial<Record<K, Date | null>>>, property: K
): DatePrecision
export function precisionOf<K extends PropertyKey>(
	target: ObjectOrType<Partial<Record<K, number | null>>>, property: K
): NumberPrecision
export function precisionOf<T extends object>(target: ObjectOrType<T>, property: keyof T)
	: DatePrecision | NumberPrecision
export function precisionOf<T extends object>(target: ObjectOrType<T>, property: keyof T)
{
	const precision = decoratorOf<DatePrecision | NumberPrecision | undefined, T>(target, property, PRECISION)
	if (precision) return precision
	const isDate = fileOf(target)
		? (new ReflectProperty(target, property).type?.type === Date)
		: (isObject(target) && (target[property] instanceof Date))
	return isDate ? DAY : WHOLE
}

export function roundDate(value: Date, unit: DateUnit): Date
{
	if (unit === Millisecond) return value
	const date = new Date(value)
	if (unit === Day) {
		date.setHours(0, 0, 0, 0)
	}
	else if (unit === Hour) {
		date.setHours(date.getHours() + Math.round(date.getMinutes() / 60), 0, 0, 0)
	}
	else if (unit === Minute) {
		date.setMinutes(date.getMinutes() + Math.round(date.getSeconds() / 60), 0, 0)
	}
	else {
		date.setSeconds(date.getSeconds() + Math.round(date.getMilliseconds() / 1000), 0)
	}
	return date
}
