


// #region Imports

import cssModObj from './regeneration-loader.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in regeneration-loader.module.css to its hashed module class.
import React     from 'react';                            // What: React. Why: LoaReeCom keeps its current index in React state and advances it from an effect. How: This is used directly (React.useState and React.useEffect) instead of importing individual named hooks.


import { durMilFun   } from '../../utils/rhythm.ts'; // What: Duration Millisecond Function. Why: The reel's interval must pace the tick fade it drives. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { NON_ELI_STR } from './entry-card.tsx';      // What: None Eligible String. Why: A settled charging slot shows the same words as a real charging card. How: This is read as finNamStr for a charging slot.


import type { PicRcdTyp } from '../../core/data-model.ts'; // What: Picker Record Type. Why: A loader card belongs to one picker, or a day-off stand-in for one. How: This types LacProTyp's picRcdObj.

// #endregion Imports



/**
 * regeneration-loader.tsx = Regeneration Loader
 *
 * @summary
 * The placeholder that stands in for a picker's daily slot while a new list is
 * generated. LoaReeCom rapidly cycles item names in place; LoaCarCom wraps it
 * in a card whose look follows its slot's status (pending, active, or
 * settled) and renders the reel only while it's active, so the reel itself
 * just keeps cycling until it unmounts.
 *
 * Sections:
 *  - Types
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type GenSloTyp = { canArr? : { id : string, name : string }[], conStr? : string, ideStr? : string | null, kinStr? : 'charging' | 'dayoff' | 'pick', staStr? : 'active' | 'pending' | 'settled', texStr? : string }; // What: Generate Slot Type. Why: Each picker slot in a regeneration shows its candidates cycling, then the item it settled on. How: This types one slot's candidates, day-off conditional ID, chosen item ID, kind, phase, and day-off text.

// #endregion Types



// #region Components

type LrcProTyp = { canIteArr : NonNullable< GenSloTyp[ 'canArr' ] > }; // What: Loader-Reel-Component Props Type. Why: The reel cycles through a slot's candidate names. How: This types LoaReeCom's props.

// #region LoaReeCom

/**
 * LoaReeCom = Loader Reel Component
 *
 * @summary
 * Cycles through canIteArr's own names at a fixed interval, advancing by
 * 1 or 2 each tick so the cycling reads as a genuine shuffle rather than
 * a plain round-robin.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.canIteArr - Candidate Item Array: {@link canIteArr}
 *
 * @returns The currently-shown candidate's own name, in a span keyed by its
 *          own index so each tick replays a fade.
 *
 * @example
 * ```tsx
 * LoaReeCom({ canIteArr }) // => <LoaReeCom />
 * ```
 *
*/

function LoaReeCom ( { canIteArr } : LrcProTyp ) : React.JSX.Element {


	const [ curIndNum, setCurIndNum ] = React.useState( 0 ); // What: Current Index Number And Setter. Why: This tracks which candidate is currently shown. How: This starts at 0 and is advanced by the cycling effect below.


	React.useEffect( () => { // What: Cycle Effect. Why: The reel needs to keep advancing on its own for as long as it is mounted. How: This starts an interval advancing curIndNum by 1 or 2 (wrapping) at the tick fade's own duration step, and clears it on unmount.


		if ( !canIteArr || canIteArr.length < 2 ) return; // What: Too Few Candidates Guard. Why: Cycling makes no sense with fewer than 2 candidates to alternate between. How: This skips starting the interval at all when canIteArr is missing or too short.



		const cycTimNum = setInterval( () => { // What: Cycle Timer Number. Why: This is the actual recurring advance. How: This holds the interval ID so the cleanup below can clear it.


			setCurIndNum( ( preIndNum ) => ( preIndNum + 1 + Math.floor( Math.random() * 2 ) ) % canIteArr.length ); // What: Current Index Advance. Why: Advancing by a random 1 or 2 (rather than a flat 1) reads as a shuffle instead of a mechanical round-robin. How: This computes the next index modulo canIteArr's own length.


		}, durMilFun( 'm02' ) ); // What: Cycle Interval. Why: The loader reel advances at a steady quick pace. How: This ticks at the tick fade's own m02 step so each name's fade ends as the next one arrives. // Duration Base Minus 2 ~= 89.9ms



		return () => clearInterval( cycTimNum ); // What: Effect Cleanup Return. Why: The interval must not keep firing after this reel unmounts. How: This clears cycTimNum.


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: Restarting the interval on a new array reference would visibly stutter the cycle. How: This keeps the dependency array empty so the interval starts once, on mount.
	}, [] ); // What: Effect Dependency Array. Why: This effect only needs to start once, on mount, and keeps the candidate list it started with. How: An empty array means this runs once, on mount, and never again.



	return (


		<span
			key={ curIndNum }

			className={ cssModObj.reeNamSpa }
		>{ /* What: Reel Name Span Element. Why: The key on curIndNum forces a fresh mount whenever the index changes, replaying the fade-in. How: This renders the current candidate's own name, or a non-breaking space while none exists yet. */ }
			{ canIteArr[ curIndNum ]?.name || '\u00A0' }{ /* What: Candidate Name Expression. Why: The reel shows whichever candidate the current index points at. How: This renders that candidate's own name, or a non-breaking space while none exists yet. */ }
		</span>


	);


}

// #endregion LoaReeCom



type LacProTyp = { infRcdObj : GenSloTyp | undefined, picRcdObj : Partial< PicRcdTyp > }; // What: Loader-Card-Component Props Type. Why: A loader card shows one picker's slot during a regeneration. How: This types LoaCarCom's props, named Lac since Lcc already belongs to LogChiCom.

// #region LoaCarCom

/**
 * LoaCarCom = Loader Card Component
 *
 * @summary
 * Renders one picker's own regeneration slot: a pending dots state, an
 * active cycling-reel (or dots, for a non-pick slot) state, and a
 * settled state showing the final picked/fixed name.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.infRcdObj - Info Record Object: The slot's own
 *                          generation-in-progress record, whose status
 *                          decides which card state shows.
 * @param props.picRcdObj - Picker Record Object: The picker this loader slot
 *                          belongs to.
 *
 * @returns This slot's own loader card, whose visible state follows
 *          infRcdObj.staStr.
 *
 * @example
 * ```tsx
 * LoaCarCom({ infRcdObj, picRcdObj }) // => <LoaCarCom />
 * ```
 *
*/

function LoaCarCom ( { infRcdObj, picRcdObj } : LacProTyp ) : React.JSX.Element {


	const sloStaStr = infRcdObj?.staStr || 'pending'; // What: Slot Status String. Why: The slot's card attribute and its pending, active, and settled branches below render by this slot's own current phase. How: This reads infRcdObj's own staStr, defaulting to 'pending' before the generator even sets one.
	const sloKinStr = infRcdObj?.kinStr || 'pick';    // What: Slot Kind String. Why: A non-pick slot (day-off/charging) has no candidate reel and a fixed settled name instead. How: This reads infRcdObj's own kinStr, defaulting to 'pick'.
	const canIteArr = infRcdObj?.canArr || [];        // What: Candidate Item Array. Why: Both the settled name lookup and the reel below read this slot's own candidate pool. How: This reads infRcdObj's own canArr, defaulting to an empty array.

	const finNamStr = sloKinStr === 'dayoff' // What: Final Name String. Why: The settled state needs one final display name, computed differently per kind. How: This resolves a day-off's own card text (or the picker's own name), a fixed charging message, or the actually-picked candidate's own name.
		? ( infRcdObj!.texStr || picRcdObj.name )                                            // What: Day-Off Name Branch. Why: A day-off slot settles on its own card text. How: This falls back to the picker's own name when the card has no text. // What: Non-Null Note. Why: sloKinStr is only 'dayoff' when infRcdObj gave it that kind. How: The ! tells TypeScript the slot is set here.
		: sloKinStr === 'charging'                                                           // What: Charging Check. Why: A charging slot has no candidate to settle on. How: This tests for the charging kind next.
		? NON_ELI_STR                                                                        // What: Charging Name Branch. Why: A charging slot settles on a fixed explanation instead of an item. How: This returns the same text a real charging card shows.
		: canIteArr.find( ( canCurObj ) => canCurObj.id === infRcdObj!.ideStr )?.name ?? ''; // What: Picked Name Branch. Why: A pick slot settles on whichever candidate the generator actually chose. How: This finds that candidate by infRcdObj's own ideStr, falling back to an empty string. // What: Non-Null Note. Why: The find callback only runs when canIteArr has candidates, which only a real slot supplies. How: The ! tells TypeScript the slot is set inside it.

	const hasReeBoo = sloKinStr === 'pick' && canIteArr.length > 0; // What: Has Reel Boolean. Why: Only an actual pick slot with real candidates gets the cycling reel; day-off/charging slots just show dots while active. How: This is true only when this is a pick slot with at least one candidate.
	const waiDotEle = <span className={ cssModObj.waiDotSpa }>·  ·  ·</span>;  // What: Waiting Dots Element. Why: A waiting slot and an active slot with no reel show the same dots. How: This is the faded dot run, rendered by each of those states below.



	return (


		<article
			className={ cssModObj.todCarArt }

			data-element-name-hook='todCarArt'
			data-slot-pending-active={ sloStaStr === 'pending' || undefined } // What: Slot Pending Active Attribute. Why: A slot still waiting its turn gets a lighter card and faded text from its module. How: This sets the presence-only attribute while sloStaStr is 'pending' and removes it otherwise.
		>{ /* What: Today Card Article Element. Why: This is one picker's own regeneration slot, styled per its own current status. How: This renders a disabled-looking check spot, the body below, and an empty actions strip for layout parity with a real EntCarCom. Its data-element-name-hook is read by help mode, the ripple and drag-to-reorder code, and the test suites. */ }


			<span
				className={ cssModObj.carCheSpa }

				data-element-name-hook='carCheSpa'

				aria-hidden='true'
			/>{ /* What: Card Check Span Element. Why: A loader card still needs the same layout slot a real card's check button occupies. How: This renders an inert, unclickable placeholder. Its data-element-name-hook is read by help mode. */ }



			<div className={ cssModObj.carBodDiv }>{ /* What: Card Body Div Element. Why: The meta row and name row read as one grouped block, matching a real card's own layout. How: This wraps the meta row and the name row below. */ }


				<div className={ cssModObj.carMetDiv }>{ /* What: Card Meta Div Element. Why: The picker's own name needs a consistent meta-row slot, matching a real card's own layout. How: This wraps the picker-name span below. */ }


					<span>{ picRcdObj.name }</span>{ /* What: Meta Picker Span Element. Why: The user needs to see which picker this slot belongs to while it is still generating. How: This renders picRcdObj's own name. */ }


				</div>



				<div className={ cssModObj.carNamDiv }>{ /* What: Card Name Div Element. Why: This is where the slot's own pending/active/settled visual actually renders. How: This renders the waiting dots, the reel, or the settled name below, depending on sloStaStr. */ }


					{ sloStaStr === 'pending' && waiDotEle }{ /* What: Waiting Dots Span Element. Why: A slot not yet reached by the cascade shows plain waiting dots. How: This renders only while sloStaStr is 'pending'. */ }



					{ sloStaStr === 'active' && hasReeBoo && <LoaReeCom canIteArr={ canIteArr } /> }{ /* What: Loader Reel Component. Why: An active pick slot with real candidates cycles through them. How: This renders only while sloStaStr is 'active' and hasReeBoo is true. */ }



					{ sloStaStr === 'active' && !hasReeBoo && waiDotEle }{ /* What: Waiting Dots Span Element. Why: Any other active slot (day-off/charging, or a pick with no candidates) just shows the same waiting dots. How: This renders only while sloStaStr is 'active' and hasReeBoo is false. */ }

					{ sloStaStr === 'settled' && ( // What: Settled State Check. Why: Once this slot's own cascade step finishes, it shows the final resolved name instead of any dots/reel. How: This renders finNamStr only while sloStaStr is 'settled'.


						<span className={ cssModObj.setNamSpa }>{ finNamStr }</span> // What: Settled Name Span Element. Why: This is the slot's own final, settled display name. How: This renders finNamStr directly.


					) }


				</div>


			</div>



			<div
				className={ cssModObj.carActDiv }

				data-element-name-hook='carActDiv'
			/>{ /* What: Card Actions Div Element. Why: A loader card still needs the same layout slot a real card's actions strip occupies. How: This renders an empty placeholder, matching a real card's own layout. Its data-element-name-hook is read by help mode and the card click guard. */ }


		</article>


	);


}

// #endregion LoaCarCom

// #endregion Components



// #region Exports

export { type GenSloTyp, LoaCarCom }; // What: Named Exports. Why: The loader card and its slot type are this file's public surface. How: This exports LoaCarCom and the slot type by name; LoaReeCom stays private to this file.

// #endregion Exports


