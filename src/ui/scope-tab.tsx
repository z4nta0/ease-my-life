


// #region Imports

import cssModObj from './scope-tab.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in scope-tab.module.css to its hashed module class.

// #endregion Imports



/**
 * scope-tab.tsx = Scope Tab
 *
 * @summary
 * The box in a tab's Show row that narrows the page to one scope, shared by
 * the Data and Stats tabs.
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

const SCO_LAB_OBJ : Record< string, string > = { // What: Scope Label Object. Why: The Show row's "Conditionals" and "Reminders" boxes carry fixed second lines, unlike a picker box, which names its mode. How: This maps each of the two scope strings to its label, and a scope other than "All" missing here is a picker.


	conditionals : 'Gates', // What: Conditionals Label. Why: The "Conditionals" box's second line names its kind. How: This is the literal "Gates".
	reminders    : 'Tasks'  // What: Reminders Label. Why: The "Reminders" box's second line names its kind. How: This is the literal "Tasks".


};

// #endregion Constants



// #region Components

type StcProTyp = { delMilNum : number, isaDisBoo : boolean, isaSelBoo : boolean, onSelScoFun : () => void, rowIdeStr? : string, scoKinStr : string, scoNamStr : string }; // What: Scope-Tab-Component Props Type. Why: A Show box names its entrance delay, whether it is disabled and selected, what it does on click, its optional picker ID, and its two lines of text. How: This types ScoTabCom's props.

// #region ScoTabCom

/**
 * ScoTabCom = Scope Tab Component
 *
 * @summary
 * One box in a tab's Show row: its name and kind on two lines, marked
 * selected while its scope is showing, entering after its own delay. The "All"
 * box and every "Conditionals", "Reminders", and picker box are drawn by it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.delMilNum   - Delay Millisecond Number: The box's entrance
 *                            animation delay in milliseconds.
 * @param props.isaDisBoo   - Is-A Disabled Boolean: Whether the box is
 *                            disabled.
 * @param props.isaSelBoo   - Is-A Selected Boolean: Whether the box's scope is
 *                            the one showing.
 * @param props.onSelScoFun - On Select Scope Function: Called when the box is
 *                            clicked.
 * @param props.rowIdeStr   - Row Identifier String: The ID of the picker the
 *                            box stands for, defaulting to none.
 * @param props.scoKinStr   - Scope Kind String: The box's second line, naming
 *                            its kind.
 * @param props.scoNamStr   - Scope Name String: The box's first line, naming
 *                            its scope.
 *
 * @returns One Show box button.
 *
 * @example
 * ```tsx
 * ScoTabCom({ delMilNum, isaDisBoo, isaSelBoo, ... }) // => <ScoTabCom />
 * ```
 *
*/

function ScoTabCom ( { delMilNum, isaDisBoo, isaSelBoo, onSelScoFun, rowIdeStr, scoKinStr, scoNamStr } : StcProTyp ) : React.JSX.Element {


	return (


		<button
			className={ cssModObj.scoTabBut }

			style={{ animationDelay : delMilNum + 'ms' }}

			data-element-name-hook='scoTabBut'
			data-picker-row-identifier={ rowIdeStr }
			data-tab-select-active={ isaSelBoo || undefined } // What: Tab Select Active Attribute. Why: The showing scope's tab should stand out in the strip. How: This sets the presence-only attribute while isaSelBoo is true.

			disabled={ isaDisBoo }
			type='button'

			onClick={ onSelScoFun }
		>{ /* What: Scope Tab Button Element. Why: Each box narrows the list to one scope: "All", "Conditionals", "Reminders", or one picker. How: This marks itself selected when isaSelBoo and runs onSelScoFun. Its data-element-name-hook is how other code finds it, such as a tour step. */ }


			<span className={ cssModObj.scoNamSpa }>{ scoNamStr }</span>{ /* What: Scope Name Span Element. Why: Every box needs its own visible name. How: This renders scoNamStr. */ }

			<span className={ cssModObj.scoKinSpa }>{ scoKinStr }</span>{ /* What: Scope Kind Span Element. Why: Every box also names its own kind: "Everything", a picker's mode, "Gates", or "Tasks". How: This renders scoKinStr. */ }


		</button>


	);


}

// #endregion ScoTabCom

// #endregion Components



// #region Exports

export { SCO_LAB_OBJ, ScoTabCom }; // What: Named Exports. Why: The Data and Stats tabs share their Show boxes' fixed second lines and component. How: This exports both by name.

// #endregion Exports


