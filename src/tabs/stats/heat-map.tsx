


// #region Imports

import cssModObj from './heat-map.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in heat-map.module.css to its hashed module class.
import React     from 'react';                 // What: React. Why: The heatmap's grid and detail branch are grouped under React's own fragment. How: This is used directly (React.Fragment) instead of importing individual named exports.


import { CarSurCom    } from '../../ui/card-surface.tsx'; // What: Card Surface Component. Why: The heatmap card shares the same card chrome as every other stat card. How: This wraps the whole heatmap card.
import { isoMidFun    } from '../../utils/date.ts';       // What: ISO Midnight Function. Why: A saved day string becomes a local-midnight Date for its header. How: This is called with the selected day's string.
import { useFocHanFun } from '../../ui/focus-handoff.ts'; // What: Use Focus Handoff Function. Why: A year arrow that disables itself must hand focus on. How: This is called once in HeaMapCom.

// #endregion Imports



/**
 * heat-map.tsx = Heat Map
 *
 * @summary
 * The Stats tab's activity heatmap card: a day-by-day grid of tinted cells
 * (one per calendar day in the shown window), the "less ... more" legend
 * beside its kicker, an optional year pager, and the detail list of whatever
 * was picked or completed on a tapped day. The tab owns the data and the
 * selection state, and this file draws them.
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

const HEA_LEG_ARR = [ cssModObj.hetCelItaLevel0, cssModObj.hetCelItaLevel1, cssModObj.hetCelItaLevel2, cssModObj.hetCelItaLevel3, cssModObj.hetCelItaLevel4 ]; // What: Heat Legend Array. Why: The legend draws one swatch per heat level, and a hashed module class can't be built from a string. How: This lists each level's swatch module class in order, mapped to the legend's five swatches.
const HEA_LEV_ARR = [ cssModObj.hetCelButLevel0, cssModObj.hetCelButLevel1, cssModObj.hetCelButLevel2, cssModObj.hetCelButLevel3, cssModObj.hetCelButLevel4 ]; // What: Heat Level Array. Why: A day's cell tints by its completion level, and a hashed module class can't be built from a string. How: This lists each level's module class in order, so HEA_LEV_ARR[ levValNum ] picks the cell's tint.

// #endregion Constants



// #region Helpers

// #region couLevFun

/**
 * couLevFun = Count Level Function
 *
 * @summary
 * Converts a raw day count of completed reminders into a 0-4 heat level
 * for the heatmap. Reminders have no "possible" denominator the way picks
 * do (there's no fixed daily total to divide by), so this is a raw volume
 * scale rather than a ratio like the pick heatmap uses.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param donCouNum - Done Count Number: How many reminders were completed
 *                    that day.
 *
 * @returns A heat level from 0 (none) to 4 (four or more).
 *
 * @example
 * ```ts
 * couLevFun(6) // => 4
 * ```
 *
*/

function couLevFun ( donCouNum : number ) : number {


	return donCouNum <= 0 ? 0 : donCouNum >= 4 ? 4 : donCouNum; // What: Heat Level Return. Why: Zero and negative counts show as empty, four or more caps at the darkest cell, and anything between maps onto itself. How: This is a plain clamp of donCouNum into the 0-4 range.


}

// #endregion couLevFun

// #endregion Helpers



// #region Components

// #region HeaLegCom

/**
 * HeaLegCom = Heat Legend Component
 *
 * @summary
 * Renders the small "less ... more" heat-scale legend shown beside the
 * heatmap, made up of one static swatch per heat level (0 through 4).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props - This component does not use any props.
 *
 * @returns The heat-scale legend row.
 *
 * @example
 * ```tsx
 * HeaLegCom() // => <HeaLegCom />
 * ```
 *
*/

function HeaLegCom () : React.JSX.Element {


	return (


		<div className={ cssModObj.hetLegDiv }>{ /* What: Heat Legend Div Element. Why: This groups the "less"/"more" labels and the 5 swatches into one row. How: This renders those 7 children in a fixed left-to-right order. */ }


			<span>less</span>{ /* What: Less Span Element. Why: The scale needs a label at its dim end. How: This renders the literal word "less". */ }

			{ HEA_LEG_ARR.map( ( levClaStr ) => ( // What: Heat Legend Swatch Render. Why: The scale needs one reference swatch per heat level, from empty to darkest. How: This maps each level's module class to a plain, non-interactive swatch, keyed by that class.


				<i
					key={ levClaStr }

					className={` ${ cssModObj.hetCelIta }   ${ levClaStr } `}
				/> // What: Heat Cell Italic Element. Why: Each swatch is a reference cell for one heat level. How: This is a plain, non-interactive colored cell styled by hetCelIta and its level modifier, the legend's own cell classes.


			))}

			<span>more</span>{ /* What: More Span Element. Why: The scale needs a label at its dark end. How: This renders the literal word "more". */ }


		</div>


	);


}

// #endregion HeaLegCom



type HmcProTyp = { actDayNum : number, actYeaNum : number | null, datYeaArr : number[], heaDayArr : { datStr : string, donNum : number, iteArr : { donBoo : boolean, namStr : string }[], totNum : number }[], heaDirStr : string, heaSelStr : string | null, isaRemBoo : boolean, onSelDayFun : ( datIsoStr : string | null ) => void, onYeaJumFun : ( yeaCurNum : number, sliDirStr : string ) => void, ranInsStr : string, ranKicStr : string, scoValStr : string, yeaPagBoo : boolean }; // What: Heat-Map-Component Props Type. Why: The heatmap card reads the tab's range, scope, day cells, and selection, and reports a tapped day or a paged year back. How: This types HeaMapCom's props, one field per value it reads and one per callback it calls.

// #region HeaMapCom

/**
 * HeaMapCom = Heat Map Component
 *
 * @summary
 * Renders the heatmap card: the kicker naming the range and the legend, the
 * year pager while "All time" spans more than one calendar year, then either
 * a message when no day has any activity or the grid of day cells with the
 * detail of the tapped day beneath it. A cell's tint is its day's done count
 * for reminders and its done-over-total ratio for picks. The cells are
 * laid out in a grid that the module's own rules set, so its columns and
 * wrapping follow the card's width.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actDayNum   - Active Day Number: How many days have any
 *                            activity, zero meaning the empty message shows.
 * @param props.actYeaNum   - Active Year Number: The calendar year the grid
 *                            shows, or null when the whole range is one grid.
 * @param props.datYeaArr   - Data Year Array: The calendar years the pager
 *                            steps through, in order, from the earliest
 *                            logged day through the current one.
 * @param props.heaDayArr   - Heat Day Array: One entry per day in the shown
 *                            window, with its date, done and total counts,
 *                            and items.
 * @param props.heaDirStr   - Heat Direction String: Which edge the grid slides
 *                            in from after a year change.
 * @param props.heaSelStr   - Heat Selected String: The tapped day's date, or
 *                            null when none is selected.
 * @param props.isaRemBoo   - Is-A Reminder Boolean: Whether the Reminders
 *                            scope is the active one.
 * @param props.onSelDayFun - On Select Day Function: Called with a tapped
 *                            cell's date, or null to clear the selection.
 * @param props.onYeaJumFun - On Year Jump Function: Called with the year to
 *                            show and the slide direction when a pager arrow
 *                            is pressed.
 * @param props.ranInsStr   - Range Inside String: The range phrase the empty
 *                            message appends, empty for all time.
 * @param props.ranKicStr   - Range Kicker String: The range phrased as the
 *                            card's kicker.
 * @param props.scoValStr   - Scope Value String: The active scope, `all`,
 *                            a picker's ID, or `reminders`.
 * @param props.yeaPagBoo   - Year Paging Boolean: Whether the year pager
 *                            shows.
 *
 * @returns The heatmap card.
 *
 * @example
 * ```tsx
 * HeaMapCom({ actDayNum, actYeaNum, datYeaArr, ... }) // => <HeaMapCom />
 * ```
 *
*/

function HeaMapCom ( { actDayNum, actYeaNum, datYeaArr, heaDayArr, heaDirStr, heaSelStr, isaRemBoo, onSelDayFun, onYeaJumFun, ranInsStr, ranKicStr, scoValStr, yeaPagBoo } : HmcProTyp ) : React.JSX.Element {


	// #region Hint Return Tracking

	const [ hasSelBoo, setHasSelBoo ] = React.useState( false ); // What: Has Selected Boolean And Setter. Why: The hint arrives with motion only once it comes back after a day was shown, not as the card first draws. How: This turns true the first time a selected day renders.


	React.useEffect( () => { if ( heaSelStr ) setHasSelBoo( true ); }, [ heaSelStr ] ); // What: Selection Seen Effect. Why: The returning hint needs to know a detail panel was shown before it. How: This records that a day was selected. // What: Effect Dependency Array. Why: This effect only needs to re-run when the selection changes. How: heaSelStr is read directly inside the effect.

	// #endregion Hint Return Tracking



	// #region Year Arrow Focus Handoff

	const preButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Previous Button Reference. Why: "Next year" disables itself on the latest year, so focus needs this other arrow to move to. How: This is attached to the "Previous year" button below.
	const nexButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Next Button Reference. Why: "Previous year" disables itself on the earliest year, so focus needs this other arrow to move to. How: This is attached to the "Next year" button below.

	const reqFocFun = useFocHanFun(); // What: Request Focus Function. Why: The other arrow only becomes usable after the render the press causes. How: This focuses the requested arrow once it is ready.

	// #endregion Year Arrow Focus Handoff



	return (


		<CarSurCom data-element-name-hook='heaMapDiv'>{ /* What: Card Surface Component. Why: The heatmap shares the same card chrome as every other stat card. How: This wraps the heat header, the optional year pager, and either the grid+detail or an empty state. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<div className={ cssModObj.hetHeaDiv }>{ /* What: Heat Header Div Element. Why: The heatmap's own kicker and legend sit together in one row. How: This wraps the kicker div and the HeaLegCom legend. */ }


				<div className={ cssModObj.staKicDiv }>{ ranKicStr }{ isaRemBoo ? ' · reminders' : '' }</div>{ /* What: Stats Kicker Div Element. Why: The heatmap needs its own label naming the active range, plus a Reminders qualifier when that scope is active. How: This renders ranKicStr, appending " · reminders" only while isaRemBoo is true. */ }



				<HeaLegCom />{ /* What: Heat Legend Component. Why: The heatmap needs its own "less...more" scale legend beside its kicker. How: This renders the 5-swatch legend row. */ }


			</div>



			{ yeaPagBoo && ( () => { // What: Year Pager Visibility Check. Why: The year-pager arrows only belong on an "All time" view spanning more than one calendar year. How: This IIFE computes the active year's index in datYeaArr, then returns the pager row.


				const yeaIndNum = datYeaArr.indexOf( actYeaNum! ); // What: Year Index Number. Why: Both arrows need to know the active year's own position in datYeaArr to disable themselves at either end. How: This looks actYeaNum up in datYeaArr. // What: Non-Null Note. Why: The pager only renders while yeaPagBoo holds, and actYeaNum is a real year whenever it does. How: The ! tells TypeScript actYeaNum is set here.



				return (


					<div className={ cssModObj.yeaNavDiv }>{ /* What: Year Navigation Div Element. Why: The previous-arrow, active-year label, and next-arrow sit together in one row. How: This wraps those three elements. */ }


						<button
							ref={ preButRef }

							className={ cssModObj.yeaArrBut }

							disabled={ yeaIndNum <= 0 }
							type='button'

							aria-label='Previous year'

							onClick={ () => { // What: On Click. Why: The press that reaches the earliest year disables this arrow. How: This hands focus to "Next year" then, and pages back one year.


								if ( yeaIndNum - 1 <= 0 ) reqFocFun( nexButRef ); // What: First Year Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This asks for focus on the "Next year" arrow.



								onYeaJumFun( datYeaArr[ yeaIndNum - 1 ], 'prev' ); // What: Year Jump Call. Why: The parent owns the shown year. How: This reports the previous year and the slide direction.


							} }
						>‹</button>{ /* What: Year Arrow Button Element. Why: The user needs a way to page back one calendar year. How: This is disabled on the earliest year and otherwise pages to the previous entry in datYeaArr. */ }

						<span className={ cssModObj.hetYeaSpa }>{ actYeaNum }</span>{ /* What: Heat Year Span Element. Why: The pager needs its own visible label naming the active year. How: This renders actYeaNum. */ }

						<button
							ref={ nexButRef }

							className={ cssModObj.yeaArrBut }

							disabled={ yeaIndNum >= datYeaArr.length - 1 }
							type='button'

							aria-label='Next year'

							onClick={ () => { // What: On Click. Why: The press that reaches the latest year disables this arrow. How: This hands focus to "Previous year" then, and pages forward one year.


								if ( yeaIndNum + 1 >= datYeaArr.length - 1 ) reqFocFun( preButRef ); // What: Latest Year Focus Guard. Why: Focus on a button that disables itself falls to the page. How: This asks for focus on the "Previous year" arrow.



								onYeaJumFun( datYeaArr[ yeaIndNum + 1 ], 'next' ); // What: Year Jump Call. Why: The parent owns the shown year. How: This reports the next year and the slide direction.


							} }
						>›</button>{ /* What: Year Arrow Button Element. Why: The user needs a way to page forward one calendar year. How: This is disabled on the latest year and otherwise pages to the next entry in datYeaArr. */ }


					</div>


				);


			})()}



			{ actDayNum === 0 ? ( // What: Empty Heatmap Check. Why: A heatmap with zero active days needs its own explanatory message instead of an all-empty grid. How: This renders that message only while actDayNum is zero, otherwise the real grid and detail panel below.


				<div className={ cssModObj.staEmpDiv }>{ /* What: Stats Empty Div Element. Why: An empty heatmap needs to explain why there's no grid. How: This renders a scope-specific empty message. */ }
					{ isaRemBoo // What: Heatmap Empty Expression. Why: The message names what's missing for the active scope. How: This picks the reminders or picks wording by isaRemBoo.
						? `No reminders completed${ ranInsStr } yet.`                                            // What: Reminders Empty Branch. Why: The Reminders scope counts completions. How: This names reminders and the active range.
						: `No picks logged${ ranInsStr }${ scoValStr !== 'all' ? ' for this picker' : '' } yet.` // What: Picks Empty Branch. Why: A pick scope counts logged picks. How: This names picks and the range, noting a single picker when scoped.
					}
				</div>


			) : ( // What: Heatmap Grid Branch. Why: With at least one active day, the real grid and its tap-detail panel need to render instead of the empty message. How: This renders the else branch, taken while actDayNum is above zero.


				<React.Fragment>{ /* What: Heatmap Grid Fragment. Why: The grid itself and its own tap-detail panel need grouping without an extra DOM wrapper. How: This wraps those two sibling blocks. */ }


					<div
						key={ actYeaNum == null ? 'single' : actYeaNum } // What: Heat Grid Key. Why: The grid remounts, replaying its slide-in, when the shown year changes. How: This keys it 'single' when no year is paged, and by actYeaNum otherwise.

						className={` ${ cssModObj.hetGriDiv }   ${ heaDirStr === 'next' ? cssModObj.hetGriDivNext : '' }   ${ heaDirStr === 'prev' ? cssModObj.hetGriDivPrev : '' } `}
					>{ /* What: Heat Grid Div Element. Why: This is the actual grid of day cells, remounting (and replaying its own slide-in) whenever the active paged year changes. How: This maps heaDayArr to one cell button per day. */ }


						{ heaDayArr.map( ( dayCurObj ) => { // What: Heat Cell Render. Why: Every day in the window needs its own colored, tappable cell. How: This computes that day's own heat level and tooltip text, then returns the cell button.


							// #region Heat Level

							let levValNum; // What: Level Value Number. Why: The cell's own heat level is computed differently for a Reminders day (raw volume) than a pick day (a ratio). How: This is assigned in exactly one of the two branches below.


							if ( isaRemBoo ) levValNum = couLevFun( dayCurObj.donNum ); // What: Reminders Level Branch. Why: A reminder day has no "possible" denominator, so its level is a raw volume scale. How: This calls couLevFun on dayCurObj.donNum.

							else { // What: Pick Level Branch. Why: A pick day's own level is a ratio of done to total, not a raw count. How: This computes that ratio, then buckets it into one of 5 levels.


								const ratValNum = dayCurObj.donNum / Math.max( 1, dayCurObj.totNum ); // What: Ratio Value Number. Why: The bucketing below needs a plain 0-1 fraction to compare against thresholds. How: This divides dayCurObj.donNum by dayCurObj.totNum, floored at 1 to avoid a divide-by-zero.


								levValNum = dayCurObj.totNum === 0 ? 0 : ratValNum >= 1 ? 4 : ratValNum >= 0.66 ? 3 : ratValNum >= 0.33 ? 2 : ratValNum > 0 ? 1 : 0; // What: Ratio Bucket Assignment. Why: The 5 heat levels correspond to specific completion-ratio bands. How: This buckets ratValNum into one of those 5 levels, with a zero-total day always at level 0.


							}

							// #endregion Heat Level



							// #region Tooltip Text

							const heaTexStr = isaRemBoo // What: Heat Text String. Why: The tooltip's own first line differs in shape between a Reminders day and a pick day. How: This phrases either a "done" count or a "done/total" fraction.
								? `${ dayCurObj.datStr } · ${ dayCurObj.donNum } done`                   // What: Reminders Head Branch. Why: A reminder day has no separate total. How: This shows the done count.
								: `${ dayCurObj.datStr } · ${ dayCurObj.donNum }/${ dayCurObj.totNum }`; // What: Picks Head Branch. Why: A pick day has a real total. How: This shows done over total.


							const namTexArr = ( dayCurObj.iteArr || [] ).map( ( iteCurObj ) => ( // What: Name Text Array. Why: The tooltip's own body needs one bullet line per logged item that day. How: This maps each item to a bullet line of its name, appending a checkmark for a completed pick. // Native (desktop) tooltip lists what was picked/completed that day.


								isaRemBoo ? `• ${ iteCurObj.namStr }` : `• ${ iteCurObj.namStr }${ iteCurObj.donBoo ? ' ✓' : '' }` // What: Bullet Line Text. Why: Each logged item gets one tooltip line. How: This prefixes a bullet and, for a completed pick, appends a check.


							) );


							const titTexStr = namTexArr.length ? `${ heaTexStr }\n${ namTexArr.join( '\n' ) }` : heaTexStr;                                                                   // What: Title Text String. Why: The cell's own native tooltip needs the head line plus every bullet line joined together, or just the head line when nothing was logged. How: This joins heaTexStr and namTexArr with newlines, or falls back to heaTexStr alone.

							// #endregion Tooltip Text



							const selDayBoo = heaSelStr === dayCurObj.datStr; // What: Selected Day Boolean. Why: A tapped cell needs its own distinct styling. How: This compares heaSelStr against this cell's own date.



							// #region Accessible Label

							const ariHeaStr = isaRemBoo ? `${ dayCurObj.datStr }, ${ dayCurObj.donNum } done` : `${ dayCurObj.datStr }, ${ dayCurObj.donNum } of ${ dayCurObj.totNum } done`; // What: ARIA Head String. Why: A screen reader should hear the day and its count in words rather than the tooltip's dot and slash. How: This phrases a done count for a Reminders day and done of total for a pick day.
							const ariNamArr = ( dayCurObj.iteArr || [] ).map( ( iteCurObj ) => !isaRemBoo && iteCurObj.donBoo ? `${ iteCurObj.namStr }, done` : iteCurObj.namStr );           // What: ARIA Name Array. Why: Each logged item should be named, with a done item said as "done" rather than shown with a check mark. How: This maps each item to its name, adding "done" for a completed pick.
							const ariLabStr = ariNamArr.length ? `${ ariHeaStr }: ${ ariNamArr.join( '; ' ) }` : ariHeaStr;                                                                   // What: ARIA Label String. Why: The cell's screen-reader name carries the same facts as its tooltip, in words. How: This joins the head and the item names, or uses the head alone on an empty day.

							// #endregion Accessible Label



							return (


								<button
									key={ dayCurObj.datStr }

									className={` ${ cssModObj.hetCelBut }   ${ HEA_LEV_ARR[ levValNum ] } `}

									data-cell-select-active={ selDayBoo || undefined } // What: Cell Select Active Attribute. Why: The tapped day should stand out. How: This is present only on the selected day's cell.

									type='button'

									aria-label={ ariLabStr }
									title={ titTexStr }

									onClick={ () => onSelDayFun( selDayBoo ? null : dayCurObj.datStr ) } // What: On Click. Why: Tapping the selected cell again should clear the selection. How: This reports the cell's date through onSelDayFun, or null when that date is already selected.
								/> // What: Heat Cell Button Element. Why: Each day needs its own tappable, color-coded cell. How: This asks the parent, on click, to select this cell's own date (or clear the selection, if it is already selected).


							);


						})}


					</div>



					{ ( () => { // What: Heat Detail Render. Why: A tapped cell's own detail list is either shown or a plain hint is shown instead, depending on whether anything is currently selected. How: This looks up the selected day's own aggregate entry, then returns either the hint or the detail panel.


						const selDayObj = heaSelStr && heaDayArr.find( ( dayCurObj ) => dayCurObj.datStr === heaSelStr ); // What: Selected Day Object. Why: The detail panel below needs the actual aggregate entry for whichever day is selected, not just its date string. How: This finds the matching entry in heaDayArr, or stays falsy when nothing is selected.


						if ( !selDayObj ) return <p className={ cssModObj.tapHinPar } data-hint-return-active={ hasSelBoo || undefined }>Tap a day to see what was { isaRemBoo ? 'completed' : 'picked' }.</p>; // What: No Selection Guard. Why: With nothing tapped yet, a plain hint replaces the detail panel entirely. How: This returns the hint paragraph, which says "completed" or "picked" by scope, marked to arrive once a day has been shown before, and skips the rest of this IIFE.



						const selDatObj = isoMidFun( selDayObj.datStr );                                                                      // What: Selected Date Object. Why: The detail panel's own header needs a real Date to format a label from. How: This parses selDayObj.datStr at local midnight.
						const selLabStr = selDatObj.toLocaleDateString( undefined, { day : 'numeric', month : 'short', weekday : 'short' } ); // What: Selected Label String. Why: The detail panel's own header needs a short, readable date label. How: This formats selDatObj as a short weekday, month, and day in the visitor's locale.



						return (


							<div
								key={ selDayObj.datStr } // What: Detail Key. Why: Each day's detail should arrive on its own, replaying the fade in. How: A new date remounts the panel.

								className={ cssModObj.hetDetDiv }
							>{ /* What: Heat Detail Div Element. Why: The tapped day's own header and item list are grouped together. How: This wraps the detail header and either the item list or an empty message. */ }


								<div className={ cssModObj.detHeaDiv }>{ /* What: Detail Header Div Element. Why: The selected day's own label and done-count sit together in one row. How: This wraps the date span and the count span. */ }


									<span className={ cssModObj.detDatSpa }>{ selLabStr }</span>{ /* What: Detail Date Span Element. Why: The panel needs its own visible date label. How: This renders selLabStr. */ }

									<span className={ cssModObj.detCouSpa }>{ isaRemBoo ? `${ selDayObj.donNum } done` : `${ selDayObj.donNum }/${ selDayObj.totNum } done` }</span>{ /* What: Detail Count Span Element. Why: The panel needs its own visible completion count for the day. How: This phrases either a plain "done" count or a "done/total" fraction, depending on scope. */ }


								</div>


								{ ( selDayObj.iteArr || [] ).length ? ( // What: Item List Visibility Check. Why: A day with an aggregate entry but no logged items at all still needs an explanatory message instead of an empty list. How: This renders the real list only while selDayObj.iteArr has at least one entry.


									<ul className={ cssModObj.detLisUno }>{ /* What: Detail List Unordered Element. Why: This is the actual list of what was logged on the selected day. How: This maps selDayObj.iteArr to one list item per entry. */ }


										{ selDayObj.iteArr.map( ( iteCurObj, iteIndNum ) => ( // What: Heat Detail Item Render. Why: Every logged item on the selected day needs its own row. How: This maps each item to a list item, keyed by its own position since items have no stable ID here.


											<li
												key={ iteIndNum }

												className={ cssModObj.detIteIte }

												data-row-done-active={ iteCurObj.donBoo || undefined } // What: Row Done Active Attribute. Why: A done item and its check read darker. How: This is present only while iteCurObj.donBoo is true.
											>{ /* What: Detail Item Item Element. Why: Each item needs its own name and (for a pick day) a done/not-done mark. How: This renders the name span and, only outside the Reminders scope, the mark span. */ }


												<span className={ cssModObj.detNamSpa }>{ iteCurObj.namStr }</span>{ /* What: Detail Name Span Element. Why: The row needs its own visible item name. How: This renders iteCurObj.namStr. */ }

												{ !isaRemBoo && <span className={ cssModObj.detMarSpa }>{ iteCurObj.donBoo ? '✓' : '—' }</span> }{ /* What: Heat Detail Mark Check. Why: A Reminders day has no separate done/not-done state to mark, since every logged row there is already a completion. How: This renders a check or em-dash mark only outside the Reminders scope. */ }


											</li>


										))}


									</ul>


								) : ( // What: No Items Branch. Why: A day with an entry but no logged items still needs a message. How: This renders the else branch, taken while selDayObj.iteArr is empty.


									<p className={ cssModObj.detEmpPar }>Nothing { isaRemBoo ? 'completed' : 'picked' } this day.</p> // What: Detail Empty Paragraph Element. Why: This is the actual empty-day message. How: This says nothing was completed or picked, by scope.


								) }


							</div>


						);


					})()}


				</React.Fragment>


			) }


		</CarSurCom>


	);


}

// #endregion HeaMapCom

// #endregion Components



// #region Exports

export { HeaMapCom }; // What: Named Export. Why: The heatmap card is this file's one public binding. How: This exports HeaMapCom by name.

// #endregion Exports


