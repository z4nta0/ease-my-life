


// #region Imports

import cssModObj from './theme-picker.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in theme-picker.module.css to its hashed module class.
import React     from 'react';                     // What: React. Why: The components in this file use React's Fragment and its element type. How: This is used directly (React.Fragment, for one) instead of importing individual named bindings.


import { APP_NAM_OBJ } from '../../platform/appearance.ts'; // What: Appearance Namespace Object. Why: The Theme section needs to look up each built-in theme's own preview colors. How: This is read as APP_NAM_OBJ.PAL_SET_OBJ[key] when rendering each preset theme row.
import { CarSurCom   } from '../../ui/card-surface.tsx';    // What: Card Surface Component. Why: Each theme card's rows sit inside the shared bordered container. How: This wraps each card's rows in TheCarCom.


import type { ActStoTyp } from '../../state/store.ts';         // What: Action Store Type. Why: The component changes state through the store's actions. How: This types its actStoObj.
import type { AppSetTyp } from '../../core/data-model.ts';     // What: Appearance Settings Type. Why: A theme card reads the persisted appearance. How: This types TmcProTyp's appCurObj.
import type { CusPalTyp } from '../../core/data-model.ts';     // What: Custom Palette Type. Why: A custom theme row edits one saved palette. How: This types TccProTyp's colors.
import type { PalTokTyp } from '../../platform/appearance.ts'; // What: Palette Tokens Type. Why: A theme row previews a resolved palette. How: This types TrcProTyp's palette.
import type { StaAppTyp } from '../../core/data-model.ts';     // What: State App Type. Why: The component reads the current app state. How: This types its staAppObj.

// #endregion Imports



/**
 * theme-picker.tsx = Theme Picker
 *
 * @summary
 * The Appearance section's own Light and Dark theme cards: each card lists
 * its built-in themes as full-width preset rows and ends with an editable
 * custom row. Only one theme is ever active; clicking a row in either card
 * makes it the live theme immediately, since there is no separate "current
 * mode" to track.
 *
 * Sections:
 *  - Constants
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const ACC_FLE_STR = '0 0 34%'; // What: Accent Flex String. Why: The accent color takes a 34% segment in both the custom row's inputs and the theme rows' swatches. How: This is the flex value read for that segment.



const DAR_THE_ARR = [ 'night', 'moss', 'ember' ]; // What: Dark Theme Array. Why: This is the fixed set of built-in dark-based theme keys the Dark card renders one row per. How: This is passed to TheCarCom as theKeyArr for the Dark card, which maps it to one row per key.
const LIG_THE_ARR = [ 'ink', 'sage', 'sand' ];    // What: Light Theme Array. Why: This is the fixed set of built-in light-based theme keys the Light card renders one row per. How: This is passed to TheCarCom as theKeyArr for the Light card, which maps it to one row per key.



const NAR_FLE_STR = '0 0 12%'; // What: Narrow Flex String. Why: The third color takes a 12% segment in both the custom row's inputs and the theme rows' swatches. How: This is the flex value read for that segment.



type SwaRowTyp = { ariStr : string, fleStr : string, keyStr : 'accent' | 'bg' | 'text', titStr : string }; // What: Swatch Row Type. Why: Each live swatch of the custom row needs its color key, its flex share, and its two labels. How: This types SWA_ROW_ARR's rows.

const SWA_ROW_ARR : SwaRowTyp[] = [ // What: Swatch Row Array. Why: The custom row draws its 3 live color inputs from one list, background first as the flexible segment, then a 34% accent segment and a 12% text segment. How: This is mapped in TheCusCom into one color input per row.


	{ ariStr : 'Custom background color', fleStr : '1',       keyStr : 'bg',     titStr : 'Background' }, // What: Background Swatch Row. Why: This is the custom theme's own background color, the flexible first segment. How: This gives the input a flex of 1.
	{ ariStr : 'Custom accent color',     fleStr : ACC_FLE_STR, keyStr : 'accent', titStr : 'Accent'     }, // What: Accent Swatch Row. Why: This is the custom theme's own accent color, the 34% segment. How: This gives the input a fixed 34% share.
	{ ariStr : 'Custom text color',       fleStr : NAR_FLE_STR, keyStr : 'text',   titStr : 'Text'       }  // What: Text Swatch Row. Why: This is the custom theme's own text color, the 12% segment. How: This gives the input a fixed 12% share.


];

// #endregion Constants



// #region Components

type TccProTyp = { actStoObj : ActStoTyp, actTheBoo : boolean, cusColObj : CusPalTyp | null, cusKeyStr : string, darModBoo? : boolean, theModStr : string }; // What: Theme-Custom-Component Props Type. Why: A custom theme row edits one mode's saved colors and name. How: This types TheCusCom's props.

// #region TheCusCom

/**
 * TheCusCom = Theme Custom Component
 *
 * @summary
 * The "Custom" row, styled like the preset rows (the same height,
 * border-radius, and bottom-left name label) except its 3 segments are live
 * `<input type="color">` swatches (a flexible background segment, a 34%
 * accent segment, and a 12% text segment) rather than a static preview.
 * Changing a swatch saves it; clicking a swatch or focusing the name field
 * activates this theme without a separate step.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj - Action Store Object: {@link useAppStaFun}
 * @param props.actTheBoo - Active Theme Boolean: Whether this specific custom
 *                          theme is the currently active one.
 * @param props.cusColObj - Custom Color Object: The user's own saved custom
 *                          colors for this mode, or null before any have been
 *                          set.
 * @param props.cusKeyStr - Custom Key String: The appearance key of this
 *                          mode's custom theme, which a swatch or the name
 *                          field activates.
 * @param props.darModBoo - Dark Mode Boolean: Whether this row belongs to the
 *                          Dark card, for its own styling hook; false on the
 *                          Light card.
 * @param props.theModStr - Theme Mode String: Either 'light' or 'dark',
 *                          selecting which of the 2 custom themes this row
 *                          edits.
 *
 * @returns One theRowDiv div holding 3 live color inputs, a name input, and
 *          (while active) a checkmark.
 *
 * @example
 * ```tsx
 * TheCusCom({ actStoObj, actTheBoo, ... }) // => <TheCusCom />
 * ```
 *
*/

function TheCusCom ( { actStoObj, actTheBoo, cusColObj, cusKeyStr, darModBoo, theModStr } : TccProTyp ) : React.JSX.Element {


	const draColObj = cusColObj || ( darModBoo // What: Draft Color Object. Why: A row with no saved custom colors yet still needs sane starting values for its own 3 live swatches. How: This falls back to a fixed dark or light starting palette when cusColObj is null.
		? APP_NAM_OBJ.DAR_COL_OBJ    // What: Dark Starting Palette. Why: The Dark card's own custom row needs dark starting colors. How: This supplies a dark background with light text.
		: APP_NAM_OBJ.LIG_COL_OBJ ); // What: Light Starting Palette. Why: The Light card's own custom row needs light starting colors. How: This supplies a light background with dark text.


	const setColFun = ( colKeyStr : string, colValStr : string ) => actStoObj.setCusFun( theModStr, { ...draColObj, [ colKeyStr ] : colValStr } ); // What: Set Color Function. Why: Changing any one swatch must save the full custom color set back to the store, not just the one changed key. How: This spreads draColObj and overwrites just the one changed key before saving.



	return (


		<div
			className={` ${ cssModObj.theRowDiv }   ${ cssModObj.theRowDivCustom } `}

			data-option-select-active={ actTheBoo || undefined } // What: Option Select Active Attribute. Why: The selected custom row gets a solid frame from its module, and this row has no ARIA state of its own to key that off. How: This sets the presence-only attribute while actTheBoo is true and removes it otherwise.
			data-theme-dark-active={ darModBoo || undefined } // What: Theme Dark Active Attribute. Why: A dark theme's custom row switches its name field to light-on-dark colors from its module. How: This sets the presence-only attribute while darModBoo is true and removes it otherwise.
		>{ /* What: Theme Row Div Element. Why: This is the whole custom-theme row, styled to match the preset rows above it and carrying the theRowDivCustom variant. How: This renders 3 live color inputs, a name input, and (while active) a checkmark. */ }


			{ SWA_ROW_ARR.map( ( swaRowObj ) => ( // What: Swatch Row Map. Why: The custom row needs one live color input per swatch row in SWA_ROW_ARR. How: This maps SWA_ROW_ARR into one color input per row, each saving its own color key and activating this custom theme on click.


				<input
					key={ swaRowObj.keyStr }

					className={ cssModObj.cusSwaInp }

					style={{ flex : swaRowObj.fleStr }}

					type='color'
					value={ draColObj[ swaRowObj.keyStr ] }

					aria-label={ swaRowObj.ariStr }
					title={ swaRowObj.titStr }

					onChange={ ( chaEveObj ) => setColFun( swaRowObj.keyStr, chaEveObj.target.value ) }
					onClick={ () => actStoObj.setTheFun( cusKeyStr ) } // What: On Click. Why: Clicking a swatch should make this custom theme the live one. How: This activates the custom theme named by cusKeyStr.
				/> // What: Custom Swatch Input Element. Why: This is the live control for one of the custom theme's own colors, its width set by its row. How: This activates this custom theme on click and saves a new color via setColFun on change.


			))}

			<input
				className={ cssModObj.cusNamInp }

				maxLength={ 18 }
				placeholder='Custom'
				type='text'
				value={ draColObj.name || '' } // What: Name Value Fallback. Why: A controlled input needs a string before the theme is named. How: This shows draColObj.name, or an empty string when it's missing.

				aria-label={ `Name for your custom ${ theModStr === 'dark' ? 'dark' : 'light' } theme` } // What: Name Label Text. Why: The input's accessible name should say which custom theme it names. How: This reads "dark" on the Dark card and "light" otherwise.

				onChange={ ( chaEveObj ) => actStoObj.renCusFun( theModStr, chaEveObj.target.value ) }
				onClick={ ( cliEveObj ) => cliEveObj.stopPropagation() } // What: On Click. Why: A click in the name field should stay inside the field. How: This stops the click from reaching the row.
				onFocus={ () => actStoObj.setTheFun( cusKeyStr ) } // What: On Focus. Why: Focusing the name field should make this custom theme the live one. How: This activates the custom theme named by cusKeyStr.
			/>{ /* What: Custom Name Input Element. Why: A custom theme can carry its own user-chosen display name instead of a fixed preset name. How: This activates this custom theme on focus, saves the typed name via actStoObj.renCusFun on change, and stops click propagation. */ }

			{ actTheBoo && ( // What: Active Checkmark Check. Why: A checkmark should only exist while this specific custom theme is the active one. How: This renders the checkmark span only while actTheBoo is true.


				<span
					className={ cssModObj.theCheSpa }

					aria-hidden='true'
				>✓</span> // What: Theme Check Span Element. Why: This is the checkmark glyph confirming the active custom theme. How: This renders a fixed checkmark character, hidden from screen readers as a decorative glyph.


			) }


		</div>


	);


}

// #endregion TheCusCom



type TrcProTyp = { actTheBoo : boolean, darModBoo? : boolean, onActTheFun : () => void, thePalObj : PalTokTyp }; // What: Theme-Row-Component Props Type. Why: A theme row previews one palette and activates it when chosen. How: This types TheRowCom's props.

// #region TheRowCom

/**
 * TheRowCom = Theme Row Component
 *
 * @summary
 * Renders one preset theme's own preview strip: a background swatch, an
 * accent swatch, a warn-color sliver, and the theme's own name, plus a
 * checkmark while it is the active theme.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actTheBoo   - Active Theme Boolean: Whether this specific
 *                            theme is the currently active one.
 * @param props.darModBoo   - Dark Mode Boolean: Whether this row belongs to
 *                            the Dark card, for its own styling hook.
 * @param props.onActTheFun - On Activate Theme Function: Activates this theme
 *                            when the row itself is clicked or activated via
 *                            keyboard.
 * @param props.thePalObj   - Theme Palette Object: The resolved palette to
 *                            preview, read from
 *                            APP_NAM_OBJ.PAL_SET_OBJ[theKeyStr].
 *
 * @returns One theRowDiv div, acting as a radio option.
 *
 * @example
 * ```tsx
 * TheRowCom({ actTheBoo, darModBoo, ... }) // => <TheRowCom />
 * ```
 *
*/

function TheRowCom ( { actTheBoo, darModBoo, onActTheFun, thePalObj } : TrcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ cssModObj.theRowDiv }

			data-theme-dark-active={ darModBoo || undefined } // What: Theme Dark Active Attribute. Why: A dark theme's row switches its label to a light-on-dark color from its module. How: This sets the presence-only attribute while darModBoo is true and removes it otherwise.

			aria-checked={ actTheBoo }
			role='radio'
			tabIndex={ 0 }

			onClick={ onActTheFun }
			onKeyDown={ ( keyEveObj ) => { // What: On Key Down. Why: A div acting as a radio option must also activate from the keyboard, the way a native radio would. How: This activates the theme on Enter or Space, preventing Space's own default page scroll.


				if ( keyEveObj.key === 'Enter' || keyEveObj.key === ' ' ) { // What: Activation Key Check. Why: Only Enter and Space should activate the row. How: This runs the activation only for those 2 keys.


					keyEveObj.preventDefault(); // What: Default Prevention Call. Why: Space would otherwise also scroll the page. How: This cancels the key's own default action.

					onActTheFun(); // What: Theme Activation Call. Why: This is the actual keyboard activation. How: This calls onActTheFun, exactly as a click would.


				}


			} }
		>{ /* What: Theme Row Div Element. Why: This is the whole clickable/keyboard-activatable preview strip for one theme. How: This renders 3 color swatches side by side, the theme's own name, and (while active) a checkmark. */ }


			<i
				className={ cssModObj.theSwaIta }

				style={{ background : thePalObj.surStr }}
			/>{ /* What: Theme Swatch Italic Element. Why: This previews the theme's own background color across the bulk of the row. How: This is a bare, flex-grown <i> colored via thePalObj's own surStr. */ }

			<i
				className={ cssModObj.theSwaIta }

				style={{
					background : thePalObj.accStr,
					flex       : ACC_FLE_STR
				}}
			/>{ /* What: Theme Swatch Italic Element. Why: This previews the theme's own accent color as a fixed-width sliver. How: This is a bare <i> colored via thePalObj's own accStr, at a fixed 34% width. */ }

			<i
				className={ cssModObj.theSwaIta }

				style={{
					background : thePalObj.warStr,
					flex       : NAR_FLE_STR
				}}
			/>{ /* What: Theme Swatch Italic Element. Why: This previews the theme's own warn color as a fixed-width sliver. How: This is a bare <i> colored via thePalObj's own warStr, at a fixed 12% width. */ }

			<span className={ cssModObj.theLabSpa }>{ thePalObj.namStr }</span>{ /* What: Theme Label Span Element. Why: The row needs a visible theme name. How: This renders thePalObj's own namStr. */ }

			{ actTheBoo && ( // What: Active Checkmark Check. Why: A checkmark should only exist on whichever single row is currently active. How: This renders the checkmark span only while actTheBoo is true.


				<span
					className={ cssModObj.theCheSpa }

					aria-hidden='true'
				>✓</span> // What: Theme Check Span Element. Why: This is the checkmark glyph confirming the active theme. How: This renders a fixed checkmark character, hidden from screen readers since aria-checked already conveys this.


			) }


		</div>


	);


}

// #endregion TheRowCom



type TmcProTyp = { actStoObj : ActStoTyp, appCurObj : AppSetTyp, carClaStr : string, carHeaStr : string, cusIntStr : string, firIntStr : string, hooNamStr : string, theKeyArr : string[], theModStr : 'dark' | 'light' }; // What: Theme-Card-Component Props Type. Why: The Light and Dark cards differ only in their class, hook, wording, theme keys, and mode. How: This types TheCarCom's props.

// #region TheCarCom

/**
 * TheCarCom = Theme Card Component
 *
 * @summary
 * Renders one theme card, Light or Dark: its heading, its 2 explanatory
 * paragraphs, and a card surface holding the mode's preset rows (via
 * TheRowCom) plus the trailing custom row (via TheCusCom). The two cards
 * share this one markup and differ only in the props passed.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj - Action Store Object: {@link useAppStaFun}
 * @param props.appCurObj - Appearance Current Object: The persisted
 *                          appearance settings the rows read.
 * @param props.carClaStr - Card Class String: The module class of this card's
 *                          outer div, theLigDiv or theDarDiv.
 * @param props.carHeaStr - Card Heading String: The card's subsection heading.
 * @param props.cusIntStr - Custom Intro String: The second paragraph, about
 *                          the inverse theme a custom one creates.
 * @param props.firIntStr - First Intro String: The first paragraph, about
 *                          picking or creating a theme.
 * @param props.hooNamStr - Hook Name String: This card's
 *                          data-element-name-hook value.
 * @param props.theKeyArr - Theme Key Array: The built-in theme keys, one
 *                          preset row each.
 * @param props.theModStr - Theme Mode String: Either 'light' or 'dark',
 *                          selecting this card's mode.
 *
 * @returns One card div holding a heading, 2 paragraphs, and a card surface.
 *
 * @example
 * ```tsx
 * TheCarCom({ actStoObj, appCurObj, carClaStr, ... }) // => <TheCarCom />
 * ```
 *
*/

function TheCarCom ( { actStoObj, appCurObj, carClaStr, carHeaStr, cusIntStr, firIntStr, hooNamStr, theKeyArr, theModStr } : TmcProTyp ) : React.JSX.Element {


	const darModBoo = theModStr === 'dark';                     // What: Dark Mode Boolean. Why: The Dark card's rows carry a dark styling hook the Light card's don't. How: This is true on the Dark card and false on the Light card.
	const cusKeyStr = darModBoo ? 'customDark' : 'customLight'; // What: Custom Key String. Why: This card's custom row reads its saved colors and active state, and activates its theme, under one appearance key. How: This reads customDark on the Dark card and customLight otherwise.



	return (


		<div
			className={ carClaStr }

			data-element-name-hook={ hooNamStr }
		>{ /* What: Theme Card Div Element. Why: A card needs its own labeled subsection, matching the Appearance section's others. How: This wraps the subsection heading, its explanatory copy, and the mode's CarSurCom. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<div className={ cssModObj.subHeaDiv }>{ carHeaStr }</div>{ /* What: Subsection Header Div Element. Why: The subsection needs a heading naming it, in the same style as the Appearance section's other subsections. How: This renders carHeaStr. */ }

			<p className={ cssModObj.secSubPar }>{ firIntStr }</p>{ /* What: Section Sub Paragraph Element. Why: The theme picker needs explanatory copy above its own card, matching the other subsections. How: This renders firIntStr, the copy about picking or creating a theme. */ }

			<p className={ cssModObj.secSubPar }>{ cusIntStr }</p>{ /* What: Section Sub Paragraph Element. Why: The custom-theme behavior deserves its own explanatory paragraph, separate from the general picker copy above. How: This renders cusIntStr, the copy about the auto-generated inverse theme. */ }



			<CarSurCom>{ /* What: Card Surface Component. Why: The 3 preset rows and the custom row need a shared bordered container, matching the other pickers in this tab. How: This wraps theKeyArr's own mapped rows plus the trailing TheCusCom. */ }


				{ theKeyArr.map( ( theKeyStr ) => ( // What: Theme Map. Why: One preview row is needed per entry in theKeyArr. How: This maps theKeyArr into one TheRowCom per key, each looking up its own palette from APP_NAM_OBJ.PAL_SET_OBJ.


					<TheRowCom
						key={ theKeyStr }

						actTheBoo={ appCurObj.theme === theKeyStr }
						darModBoo={ darModBoo }
						thePalObj={ APP_NAM_OBJ.PAL_SET_OBJ[ theKeyStr ] }

						onActTheFun={ () => actStoObj.setTheFun( theKeyStr ) }
					/> // What: Theme Row Component. Why: This previews and activates one built-in theme. How: This is passed its own palette, whether it is the active theme, and the activation callback.


				))}



				<TheCusCom
					actStoObj={ actStoObj }
					actTheBoo={ appCurObj.theme === cusKeyStr }
					cusColObj={ appCurObj[ cusKeyStr ] }
					cusKeyStr={ cusKeyStr }
					darModBoo={ darModBoo }
					theModStr={ theModStr }
				/>{ /* What: Theme Custom Component. Why: The card's own custom-theme row sits after its 3 presets. How: This is passed the user's saved custom colors for this mode, if any, and whether that custom theme is currently active. */ }


			</CarSurCom>


		</div>


	);


}

// #endregion TheCarCom



type TscProTyp = { actStoObj : ActStoTyp, staAppObj : StaAppTyp }; // What: Theme-Section-Component Props Type. Why: The theme cards read the saved appearance and change it through the store. How: This types TheSecCom's props.

// #region TheSecCom

/**
 * TheSecCom = Theme Section Component
 *
 * @summary
 * Renders both theme cards, Light and Dark, each holding its own 3
 * preset rows (via TheRowCom) plus a trailing custom row (via
 * TheCusCom).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj - Action Store Object: {@link useAppStaFun}
 * @param props.staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns Both theme cards, Light then Dark, as a fragment.
 *
 * @example
 * ```tsx
 * TheSecCom({ actStoObj, staAppObj }) // => <TheSecCom />
 * ```
 *
*/

function TheSecCom ( { actStoObj, staAppObj } : TscProTyp ) : React.JSX.Element {


	const appCurObj = staAppObj.appearance; // What: Appearance Current Object. Why: The theme rows read the persisted appearance settings. How: This reads staAppObj.appearance.



	return (


		<React.Fragment>{ /* What: Theme Section Fragment. Why: The Light and Dark subsections are true siblings with no shared wrapper of their own. How: This groups both without adding an extra DOM node. */ }


			<TheCarCom
				actStoObj={ actStoObj }
				appCurObj={ appCurObj }
				carClaStr={ cssModObj.theLigDiv }
				carHeaStr='Theme · Light'
				cusIntStr='If you create a custom light theme, the app will automatically create an inverse dark theme from those colors, which you are then free to edit afterwards.'
				firIntStr='Pick a light-based theme below or create your own. If you enable the system preference option, the corresponding dark theme (e.g. Ink → Night) will be applied when applicable.'
				hooNamStr='theLigDiv'
				theKeyArr={ LIG_THE_ARR }
				theModStr='light'
			/>{ /* What: Theme Card Component. Why: The Light card is its own labeled subsection, listing the light themes and the custom-light row. How: This is passed the light class, hook, wording, and theme keys. */ }



			<TheCarCom
				actStoObj={ actStoObj }
				appCurObj={ appCurObj }
				carClaStr={ cssModObj.theDarDiv }
				carHeaStr='Theme · Dark'
				cusIntStr='If you create a custom dark theme, the app will automatically create an inverse light theme from those colors, which you are then free to edit afterwards.'
				firIntStr='Pick a dark-based theme below or create your own. If you enable the system preference option, the corresponding light theme (e.g. Night → Ink) will be applied when applicable.'
				hooNamStr='theDarDiv'
				theKeyArr={ DAR_THE_ARR }
				theModStr='dark'
			/>{ /* What: Theme Card Component. Why: The Dark card is its own labeled subsection, listing the dark themes and the custom-dark row. How: This is passed the dark class, hook, wording, and theme keys. */ }


		</React.Fragment>


	);


}

// #endregion TheSecCom

// #endregion Components



// #region Exports

export { TheSecCom }; // What: Named Export. Why: The theme section is this file's one public binding. How: This exports TheSecCom by name; every other binding in this file stays private to it.

// #endregion Exports


