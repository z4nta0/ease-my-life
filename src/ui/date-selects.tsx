


// #region Imports

import { DAY_FUL_ARR } from '../utils/date.ts'; // What: Day Full Array. Why: The weekday select names each weekday in full. How: This is mapped to one option per weekday, valued by its index from Sunday.
import { ordSufFun   } from '../utils/date.ts'; // What: Ordinal Suffix Function. Why: The occurrence select spells each ordinal, such as "2nd", and the day-of-month select does too when its labels are ordinals. How: This is called with each occurrence number, and with each day number while ordLabBoo is true.

// #endregion Imports



/**
 * date-selects.tsx = Date Selects
 *
 * @summary
 * The day-of-month, weekday, month, and nth-weekday selects that the cadence
 * and schedule editors share, each taking the class and the callback its
 * editor needs, so the editors draw them the same way, along with the clamp
 * hints both editors show beside them.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const MON_FIF_STR = 'In months without a 5th, this falls on the 4th instead.';              // What: Month Fifth String. Why: Both editors name the same fallback for a monthly 5th occurrence. How: This is the hint shown while that rule is chosen.
const MON_SHO_STR = 'In shorter months, this falls on the last day.';                       // What: Month Short String. Why: Both editors name the same clamp for a monthly day past 28. How: This is the hint shown for such a day.
const YEA_FIF_STR = 'In years where that month has no 5th, this falls on the 4th instead.'; // What: Year Fifth String. Why: Both editors name the same fallback for a yearly 5th occurrence. How: This is the hint shown while that rule is chosen.

// #endregion Constants



// #region Helpers

// #region monShoFun

/**
 * monShoFun = Month Short Function
 *
 * @summary
 * Decides whether a monthly day of the month shows the short-month hint. A
 * day past 28 falls on the last day of any month too short to hold it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param domValNum - Day-Of-Month Value Number: The chosen day of the month.
 *
 * @returns The hint for a day past 28, otherwise null.
 *
 * @example
 * ```ts
 * monShoFun(31) // => 'In shorter months, this falls on the last day.'
 * ```
 *
*/

const monShoFun = ( domValNum : number ) : string | null => domValNum > 28 ? MON_SHO_STR : null; // What: Month Short Function. Why: Both editors warn of the same clamp. How: This gives the hint for a day past 28, else null.

// #endregion monShoFun

// #endregion Helpers



// #region Components

type OscProTyp = { ariLabStr : string, children : React.ReactNode, className : string, desIdeStr? : string, onChange : ( optValNum : number ) => void, value : number }; // What: Option-Select-Component Props Type. Why: Every date select shares one shell and differs only in its options and in what it hands back. How: This types the labels, class, current value, option children, and change callback OptSelCom takes.

// #region OptSelCom

/**
 * OptSelCom = Option Select Component
 *
 * @summary
 * Draws the select shell every date select shares: its class, current
 * value, accessible name, optional description, and a change that hands the
 * chosen option's value back as a number. The caller supplies the options.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariLabStr - ARIA Label String: The select's accessible name.
 * @param props.children  - Children: The select's option elements.
 * @param props.className - Class Name: The class its editor styles it with.
 * @param props.desIdeStr - Describe Identifier String: The optional ID of a
 *                          note describing the select.
 * @param props.onChange  - On Change: Called with the chosen option's value
 *                          as a number.
 * @param props.value     - Value: The current option's value.
 *
 * @returns The select holding the given options.
 *
 * @example
 * ```tsx
 * OptSelCom({ ariLabStr, children, className, ... }) // => <OptSelCom />
 * ```
 *
*/

function OptSelCom ( { ariLabStr, children, className, desIdeStr, onChange, value } : OscProTyp ) : React.JSX.Element {


	return (


		<select
			className={ className }

			value={ value }

			aria-describedby={ desIdeStr }
			aria-label={ ariLabStr }

			onChange={ ( chaEveObj ) => onChange( parseInt( chaEveObj.target.value ) ) }
		>{ /* What: Option Select Element. Why: This is the control every date select draws. How: This hands the chosen option's value to onChange as a number. */ }


			{ children }


		</select>


	);


}

// #endregion OptSelCom



type DscProTyp = { ariLabStr : string, className : string, dayCouNum : number, desIdeStr? : string, onChange : ( dayValNum : number ) => void, ordLabBoo : boolean, value : number }; // What: Day-Of-Month-Select-Component Props Type. Why: Each day select names its own role, carries its editor's class, sets its month length and label style, and hands back the chosen day. How: This types DomSelCom's props.

// #region DomSelCom

/**
 * DomSelCom = Day-Of-Month Select Component
 *
 * @summary
 * Draws a select of the days of a month, from the 1st up to the given day
 * count, each labeled with its ordinal suffix or its plain number, for the
 * monthly and yearly anchor days.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariLabStr - ARIA Label String: The select's accessible name.
 * @param props.className - Class Name: The class its editor styles it with.
 * @param props.dayCouNum - Day Count Number: How many days the select offers.
 * @param props.desIdeStr - Describe Identifier String: The optional ID of a
 *                          note describing the select.
 * @param props.onChange  - On Change: Called with the chosen day of the month.
 * @param props.ordLabBoo - Ordinal Label Boolean: True labels each day with
 *                          its ordinal, such as "2nd", and false with its
 *                          plain number.
 * @param props.value     - Value: The current day of the month.
 *
 * @returns The day select.
 *
 * @example
 * ```tsx
 * DomSelCom({ ariLabStr, className, dayCouNum, ... }) // => <DomSelCom />
 * ```
 *
*/

function DomSelCom ( { ariLabStr, className, dayCouNum, desIdeStr, onChange, ordLabBoo, value } : DscProTyp ) : React.JSX.Element {


	return (


		<OptSelCom
			className={ className }

			value={ value }

			ariLabStr={ ariLabStr }
			desIdeStr={ desIdeStr }

			onChange={ onChange }
		>{ /* What: Option Select Component. Why: This is the actual control for choosing a day of the month. How: This draws the shared option select around the options below, handing the chosen number to onChange. */ }


			{ Array.from( Array( dayCouNum ).keys(), ( dayIndNum ) => dayIndNum + 1 ).map( ( dayValNum ) => ( // What: Day Option List Render. Why: One option is needed per day the select offers. How: This maps a generated array sized by dayCouNum to one option per entry, keyed by its own dayValNum.


				<option
					key={ dayValNum }

					value={ dayValNum }
				>{ ordLabBoo ? ordSufFun( dayValNum ) : dayValNum }</option> // What: Day Option Element. Why: One option is needed per day the select offers. How: This renders ordSufFun's own suffixed label, or the plain number, valued by dayValNum.


			))}


		</OptSelCom>


	);


}

// #endregion DomSelCom



type DwcProTyp = { ariLabStr : string, className : string, desIdeStr? : string, onChange : ( dowValNum : number ) => void, value : number }; // What: Day-Of-Week-Select-Component Props Type. Why: Each weekday select names its own role, carries its editor's class, and hands back the chosen weekday. How: This types DowSelCom's props.

// #region DowSelCom

/**
 * DowSelCom = Day-Of-Week Select Component
 *
 * @summary
 * Draws a select of every weekday, named in full and valued by its index
 * from Sunday, for the weekly anchor day and the nth-weekday rules.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariLabStr - ARIA Label String: The select's accessible name.
 * @param props.className - Class Name: The class its editor styles it with.
 * @param props.desIdeStr - Describe Identifier String: The optional ID of a
 *                          note describing the select.
 * @param props.onChange  - On Change: Called with the chosen weekday's index.
 * @param props.value     - Value: The current weekday's index.
 *
 * @returns The weekday select.
 *
 * @example
 * ```tsx
 * DowSelCom({ ariLabStr, className, desIdeStr, ... }) // => <DowSelCom />
 * ```
 *
*/

function DowSelCom ( { ariLabStr, className, desIdeStr, onChange, value } : DwcProTyp ) : React.JSX.Element {


	return (


		<OptSelCom
			className={ className }

			value={ value }

			ariLabStr={ ariLabStr }
			desIdeStr={ desIdeStr }

			onChange={ onChange }
		>{ /* What: Option Select Component. Why: This is the actual control for choosing a weekday. How: This draws the shared option select around the options below, handing the chosen number to onChange. */ }


			{ DAY_FUL_ARR.map( ( dayNamStr, dayIndNum ) => ( // What: Weekday Option List Render. Why: One option is needed per real weekday. How: This maps DAY_FUL_ARR to one option per entry, keyed by its own dayIndNum.


				<option
					key={ dayIndNum }

					value={ dayIndNum }
				>{ dayNamStr }</option> // What: Weekday Option Element. Why: Each weekday needs its own selectable option. How: This renders dayNamStr, valued by its weekday index.


			))}


		</OptSelCom>


	);


}

// #endregion DowSelCom



type MscProTyp = { ariLabStr : string, className : string, desIdeStr? : string, monNamArr : readonly string[], onChange : ( monValNum : number ) => void, value : number }; // What: Month-Select-Component Props Type. Why: The month select shows the editor's month in its own wording and hands back the one chosen. How: This types MonSelCom's props.

// #region MonSelCom

/**
 * MonSelCom = Month Select Component
 *
 * @summary
 * Draws a select of every month, labelled by the names it is given and
 * valued by its 1-based number, shared by both yearly date modes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariLabStr - ARIA Label String: The select's accessible name.
 * @param props.className - Class Name: The class its editor styles it with.
 * @param props.desIdeStr - Describe Identifier String: The optional ID of a
 *                          note describing the select.
 * @param props.monNamArr - Month Name Array: The twelve month labels, January
 *                          first.
 * @param props.onChange  - On Change: Called with the chosen month's 1-based
 *                          number.
 * @param props.value     - Value: The current month's 1-based number.
 *
 * @returns The month select.
 *
 * @example
 * ```tsx
 * MonSelCom({ ariLabStr, className, desIdeStr, ... }) // => <MonSelCom />
 * ```
 *
*/

function MonSelCom ( { ariLabStr, className, desIdeStr, monNamArr, onChange, value } : MscProTyp ) : React.JSX.Element {


	return (


		<OptSelCom
			className={ className }

			value={ value }

			ariLabStr={ ariLabStr }
			desIdeStr={ desIdeStr }

			onChange={ onChange }
		>{ /* What: Option Select Component. Why: This is the actual control for choosing a month. How: This draws the shared option select around the options below, handing the chosen number to onChange. */ }


			{ monNamArr.map( ( monNamStr, monIndNum ) => ( // What: Month Option List Render. Why: One option is needed per real month. How: This maps monNamArr to one option per entry, keyed by its own monIndNum.


				<option
					key={ monIndNum }

					value={ monIndNum + 1 }
				>{ monNamStr }</option> // What: Month Option Element. Why: Each month needs its own selectable option. How: This renders monNamStr, valued by its 1-based month number.


			))}


		</OptSelCom>


	);


}

// #endregion MonSelCom



type NecProTyp = { className : string, desIdeStr? : string, dowValNum : number, onPatChaFun : ( patValObj : { nthOrdinal? : number, nthWeekday? : number } ) => void, ordValNum : number }; // What: Nth-Select-Component Props Type. Why: The pair shows the rule's occurrence and weekday, carries its editor's class, and hands back each change as a patch. How: This types NthSelCom's props.

// #region NthSelCom

/**
 * NthSelCom = Nth Select Component
 *
 * @summary
 * Draws an nth-weekday rule's two selects, which occurrence (1st through
 * 5th) and which weekday, as true siblings with no wrapper of their own,
 * for the monthly and yearly cadences alike.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.className   - Class Name: The class its editor styles both
 *                            selects with.
 * @param props.desIdeStr   - Describe Identifier String: The optional ID of a
 *                            note describing both selects.
 * @param props.dowValNum   - Day-Of-Week Value Number: The rule's weekday
 *                            index.
 * @param props.onPatChaFun - On Patch Change Function: Called with a patch
 *                            naming the changed field.
 * @param props.ordValNum   - Ordinal Value Number: The rule's occurrence.
 *
 * @returns The ordinal and weekday selects.
 *
 * @example
 * ```tsx
 * NthSelCom({ className, desIdeStr, dowValNum, ... }) // => <NthSelCom />
 * ```
 *
*/

function NthSelCom ( { className, desIdeStr, dowValNum, onPatChaFun, ordValNum } : NecProTyp ) : React.JSX.Element {


	return (


		<>{ /* What: Nth Selects Fragment. Why: The week-of-month and weekday selects are true siblings with no shared wrapper of their own. How: This groups both selects without adding an extra DOM node. */ }


			<OptSelCom
				className={ className }

				value={ ordValNum }

				ariLabStr='Week of the month'
				desIdeStr={ desIdeStr }

				onChange={ ( newOrdNum ) => onPatChaFun( { nthOrdinal : newOrdNum } ) }
			>{ /* What: Option Select Component. Why: An nth-weekday rule needs its own occurrence, 1st through 5th. How: This commits the chosen number as the rule's nthOrdinal. */ }


				{ [ 1, 2, 3, 4, 5 ].map( ( ordOptNum ) => ( // What: Ordinal Option List Render. Why: One option is needed per possible occurrence, 1st through 5th. How: This maps the fixed [1..5] array to one option per entry, keyed by its own ordOptNum.


					<option
						key={ ordOptNum }

						value={ ordOptNum }
					>{ ordSufFun( ordOptNum ) }</option> // What: Ordinal Option Element. Why: Each week-of-month ordinal needs its own selectable option. How: This renders ordSufFun's own suffixed label, valued by ordOptNum.


				))}


			</OptSelCom>



			<DowSelCom
				className={ className }

				value={ dowValNum }

				ariLabStr='Weekday'
				desIdeStr={ desIdeStr }

				onChange={ ( newDowNum ) => onPatChaFun( { nthWeekday : newDowNum } ) }
			/>{ /* What: Day-Of-Week Select Component. Why: An nth-weekday rule also needs its own target weekday. How: This commits the chosen index as the rule's nthWeekday. */ }


		</>


	);


}

// #endregion NthSelCom

// #endregion Components



// #region Exports

export { DomSelCom, DowSelCom, MON_FIF_STR, monShoFun, MonSelCom, NthSelCom, YEA_FIF_STR }; // What: Named Exports. Why: This makes the selects and their clamp hints available to the editors. How: This exports each by name at the end of the file.

// #endregion Exports


