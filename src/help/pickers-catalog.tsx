


// #region Imports

import cssModObj from './pickers-catalog.module.css'; // What: CSS Module Object. Why: The item pool tip drops small inline icons into its prose. How: This maps each class name in pickers-catalog.module.css to its hashed module class.


import { EDI_HEL_OBJ } from './editor-items.tsx'; // What: Editor Help Object. Why: The item editor's tips share their identifiers, titles, and bodies with every other catalog that shows the editor. How: Each editor item below spreads its entry from this object.
import { IcoSvgCom   } from '../ui/icon.tsx';     // What: Icon SVG Component. Why: The item pool tip's body names each row button beside a small inline icon, so a reader can match the tip back to the real control. How: This is rendered inside that tip's body JSX, wrapped in an inline icon span.
import { SHA_HEL_OBJ } from './shared-items.tsx'; // What: Shared Help Object. Why: The title and body of an item that other catalogs explain the same way live in one place. How: Each shared item below spreads its entry from this object.


import type { HelIteTyp } from './catalog-item.ts'; // What: Help Item Type. Why: Every item in this catalog shares the one shape help mode reads. How: This types PIC_HEL_ARR.

// #endregion Imports



/**
 * pickers-catalog.tsx = Pickers Catalog
 *
 * @summary
 * The on-demand help catalog for the Pickers tab, which help mode (see
 * help/mode.tsx) highlights and explains one item at a time.
 *
 * Copy is largely forked from onboarding/page-steps.tsx's own PIC_TAR_OBJ
 * catalog, same targets, same underlying explanation, with directive tour
 * language ("click Next", "click Done when ready", "these buttons are disabled
 * for this tutorial") stripped out, since a help-mode tip has no steps to
 * advance through and no tutorial disables anything it points at.
 *
 * One item per distinct piece of functionality, not one per DOM element, so
 * a row of related controls gets one tip explaining what the whole row does
 * rather than one per control. Every item is a HelIteTyp, whose fields are
 * documented once on the type in catalog-item.ts, so no item repeats their
 * comments; each item's opening line carries its identity comment instead.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const PIC_HEL_ARR : HelIteTyp[] = [ // What: Picker Help Array. Why: This is the on-demand help catalog for the Pickers tab, one entry per distinct piece of functionality on that page rather than one per DOM element. How: This is the item list help mode reads for the Pickers tab.


	// #region Pickers Header

	{ // What: Home Link Help Item. Why: This is the on-demand help tip for the Home Link element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.brandMark, // What: Home Link Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'brandMark',
		selStr : '[data-element-name-hook~="heaLeaDiv"] [data-element-name-hook~="braMarBut"]'


	},

	{ // What: Group Filter Help Item. Why: This is the on-demand help tip for the Group Filter element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.groupFilter, // What: Group Filter Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'groupFilter',
		selStr : '[data-element-name-hook~="groFilDiv"] [data-element-name-hook~="filPilBut"]'


	},

	{ // What: Type Filter Help Item. Why: This is the on-demand help tip for the Type Filter element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'typeFilter',
		selStr : '[data-element-name-hook~="typFilDiv"] [data-element-name-hook~="filPilBut"]',
		titStr : 'Type Filter',

		bodEle : <>This filters the pickers row below by picker type (Truly Random, Weighted, Dynamic Weighted, Ease Up, Ease Down), independent of the Group filter above, with both narrowing the row together.</>


	},

	// #endregion Pickers Header



	// #region Picker Details

	{ // What: Picker Selection Help Item. Why: This is the on-demand help tip for the Picker Selection element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'pickerSelection',
		padXcoNum : 3, // padXcoNum: 3, the add button sits right before the first tab in the same 8px-gap scrollable row; the default 8px pad on each side would overlap by 8px otherwise (same bleed as Today's "Edit Mode"/"Regenerate").
		selStr    : '[data-element-name-hook~="picTabDiv"] [data-element-name-hook~="picTabBut"]',
		titStr    : 'Picker Selection',

		bodEle : <>This selects a specific picker, in order to initiate a manual picker generation down below as well as edit or delete its items.</>


	},

	{ // What: Create New Pickers Help Item. Why: This is the on-demand help tip for the Create New Pickers element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'createNewPickers',
		padXcoNum : 3, // padXcoNum: 3, see pickerSelection's own comment, same gap, same fix.
		selStr    : ':is([data-element-name-hook~="picAddBut"], [data-element-name-hook~="picAddSpa"])',
		titStr    : 'Create New Pickers',

		bodEle : <>This is where you can create new pickers. This button will open up a full page form with 2 parts, picker settings and picker items.</>


	},

	{ // What: Picker Name Help Item. Why: This is the on-demand help tip for the Picker Name element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // Scoping the picTitHea hook under picVieDiv keeps this to the picker view's own title, never the Edit/Create-picker form's heading, only ever one or the other on screen at once, but the selector still needs to be unambiguous for whichever is actually showing.


		...SHA_HEL_OBJ.pickerName, // What: Picker Name Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'pickerName',
		padYcoNum : 2, // padYcoNum: 2, the mode pill sits directly below with only a 6px margin-top (see picker-view.module.css's .heaTitDiv rule, which sets the pill's --pil-top-mar); the default 8px pad on each side would overlap by 10px otherwise, bleeding into the pill's own highlight.
		selStr    : '[data-element-name-hook~="picVieDiv"] [data-element-name-hook~="picTitHea"]'


	},

	{ // What: Picker Type Help Item. Why: This is the on-demand help tip for the Picker Type element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.pickerTypePill, // What: Picker Type Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'pickerTypePill',
		padYcoNum : 2, // padYcoNum: 2, see pickerName's own comment, same 6px gap, same fix.
		selStr    : '[data-element-name-hook~="picVieDiv"] [data-element-name-hook~="modPilSpa"]'


	},

	{ // What: Edit Picker Help Item. Why: This is the on-demand help tip for the Edit Picker element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'editPicker',
		selStr : '[data-element-name-hook~="picEdiBut"]',
		titStr : 'Edit Picker',

		bodEle : <>This opens the same form used to create a picker, pre-filled with this picker’s current settings. You can adjust its name, group, type, Daily Generator schedule, or conditional attachment. Its items aren’t edited here, but you can use this picker’s own item list below or the Data tab for that.</>


	},

	{ // What: Picker Explanation Help Item. Why: This is the on-demand help tip for the Picker Explanation element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.pickerExplanation, // What: Picker Explanation Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'pickerExplanation',
		selStr : '[data-element-name-hook~="picVieDiv"] [data-element-name-hook~="picHinPar"]'


	},

	{ // What: Manual Generation Help Item. Why: This is the on-demand help tip for the Manual Generation element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'manualGeneration',
		selStr : '[data-element-name-hook~="picRunDiv"]',
		titStr : 'Manual Generation',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p>The “Pick One” button runs a manual pick generation for the selected picker, so that you don’t have to completely rely on your todo list’s auto-generation.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p>Once it resolves and generates a pick, it is replaced by the “Send to Today” button, which will add the selected pick to your todo list. The “Re-Roll” button will run the process again, and the “Done” button will end the process without doing anything.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	// #endregion Picker Details



	// #region Picker Item Pool

	{ // What: Picker Items Help Item. Why: This is the on-demand help tip for the Picker Items element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'pickerItems',
		padYcoNum : 4, // padYcoNum: 4, picPooDiv (the shared flex-column parent) only has an 11px gap to the Add Picker Item button below; the default 8px pad on each side would overlap by 5px otherwise.
		selStr    : '[data-element-name-hook~="pooIteDiv"]',
		titStr    : 'Picker Items',

		bodEle : (


			<>This lists all of the items that are in this picker’s pool, including their values (if applicable). The <span className={ cssModObj.inlIcoSpa }><IcoSvgCom className={ cssModObj.inlIcoSvg } icoNamStr='calEle' sizSteStr='bas' /></span> “Send to Today” button will send the item to your todo list on the Today page, the <span className={ cssModObj.inlIcoSpa }><IcoSvgCom className={ cssModObj.inlIcoSvg } icoNamStr='ediEle' sizSteStr='bas' /></span> “Edit” button will allow you to edit the item’s properties, and the <span className={ cssModObj.inlIcoSpa }><IcoSvgCom className={ cssModObj.inlIcoSvg } icoNamStr='traEle' sizSteStr='bas' /></span> “Delete” button will delete the item after asking for confirmation.</> // What: Body Fragment. Why: This tip's own body mixes text with inline icons. How: This wraps the whole run as one element. // Vertical Rhythm Base ~= 14.572px


		)


	},

	{ // What: Add Picker Item Help Item. Why: This is the on-demand help tip for the Add Picker Item element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'addPickerItem',
		padYcoNum : 4, // padYcoNum: 4, see pickerItems' own comment, same gap, same fix.
		selStr    : '[data-element-name-hook~="iteAddBut"]',
		titStr    : 'Add Picker Item',

		bodEle : <>This button will open a form that allows you to add a new item to the selected picker’s pool.</>


	},

	// Clicking "Edit" on a pool item opens the shared EntEdiCom (same component/markup as Today's and Data's item-editor coverage, see those catalogs' own comments), but it renders inside iteAddDiv, below the pool list, not inline where the item's own row is. No scroll-into-view step exists in help mode (unlike the guided tour), so these badges simply appear wherever that section currently sits once an edit is open; the user scrolls to find them like anything else below the fold. This same markup/selector set is also what Step 2 of the Create a Picker form uses for each new item's editor (identical lisIteDiv/entEdiDiv structure), one shared set of entries covers editing an existing pool item, adding one from an existing picker's own pool, and building a brand new picker's pool. The rowNamInp hook is also used by the Conditionals section elsewhere in the app (same lisIteDiv wrapper shape), so :has() on the entEdiDiv hook picks out only a lisIteDiv that's actually an item editor.
	{ // What: Item Name Help Item. Why: This is the on-demand help tip for the Item Name element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'itemName',
		selStr : '[data-element-name-hook~="lisIteDiv"]:has([data-element-name-hook~="entEdiDiv"]) [data-element-name-hook~="rowNamInp"]',
		titStr : 'Item Name',

		bodEle : <>This is the name field for your new item. Give it a short, descriptive name. This is what will show up on your todo list.</>


	},

	{ // What: Item Charge Controls Help Item. Why: This is the on-demand help tip for the Item Charge Controls element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...EDI_HEL_OBJ.itemChargeRangeUp, // What: Item Charge Up Spread. Why: This item's identifier, title, padding, and body are the same in every catalog that explains the item editor. How: This spreads in the shared item, and the selector below is this catalog's own.

		selStr : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-up-active]'


	},

	{ // What: Item Charge Controls Help Item. Why: This is the on-demand help tip for the Item Charge Controls element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...EDI_HEL_OBJ.itemChargeRangeDown, // What: Item Charge Down Spread. Why: This item's identifier, title, padding, and body are the same in every catalog that explains the item editor. How: This spreads in the shared item, and the selector below is this catalog's own.

		selStr : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-down-active]'


	},

	{ // What: Item Weight Help Item. Why: This is the on-demand help tip for the Item Weight element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'itemWeight',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="weiSteDiv"])',
		titStr    : 'Item Weight',

		bodEle : <>This adjusts the item’s pick chance relative to the picker’s other items. For example, an item with a weight of w2 is twice as likely to be picked as an item with a weight of w1.</>


	},

	{ // What: Item Boost Help Item. Why: This is the on-demand help tip for the Item Boost element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...EDI_HEL_OBJ.itemBoost, // What: Item Boost Spread. Why: This item's identifier, title, padding, and body are the same in every catalog that explains the item editor. How: This spreads in the shared item, and the selector below is this catalog's own.

		selStr : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="booValSpa"])'


	},

	{ // What: Item Active Toggle Help Item. Why: This is the on-demand help tip for the Item Active Toggle element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...EDI_HEL_OBJ.itemActive, // What: Item Active Spread. Why: This item's identifier, title, padding, and body are the same in every catalog that explains the item editor. How: This spreads in the shared item, and the selector below is this catalog's own.

		selStr : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="togSwiBut"])'


	},

	{ // What: Cancel / Save Help Item. Why: This is the on-demand help tip for the Cancel / Save element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // Unlike Today/Data, the "Delete" button is CSS-hidden here (the lisIteDiv wrapper sets --ent-del-dis : none), deleting an existing item stays solely the pool row's own trash icon + confirm flow on this tab, so the copy only covers "Cancel" and "Save".


		ideStr : 'itemFoot',
		selStr : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediFooDiv"] button',
		titStr : 'Cancel / Save',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Cancel:</b> This button discards the form and closes the editor without saving the new item.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Save:</b> This button saves the new item to the picker’s pool.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	// #endregion Picker Item Pool



	// #region Create A Picker Form Step 1

	{ // What: Picker Name Help Item. Why: This is the on-demand help tip for the Picker Name element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // :has(#picNamInp) scopes to just this field, since every field in the form shares the same forFieDiv/forFieFie hooks.


		ideStr : 'newPickerName',
		selStr : ':is([data-element-name-hook~="forFieDiv"], [data-element-name-hook~="forFieFie"]):has(#picNamInp)',
		titStr : 'Picker Name',

		bodEle : <>This is the name field for your new picker, and it should have a short, descriptive name.</>


	},

	{ // What: Picker Group Help Item. Why: This is the on-demand help tip for the Picker Group element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // :has() on the forGroDiv hook scopes to just this field, same reasoning as newPickerName's own comment.


		ideStr : 'newPickerGroup',
		selStr : ':is([data-element-name-hook~="forFieDiv"], [data-element-name-hook~="forFieFie"]):has([data-element-name-hook~="forGroDiv"])',
		titStr : 'Picker Group',

		bodEle : <>This will let you choose which group this new picker belongs to. Groups cluster related pickers together on your todo list, like “Food” or “Chores”. You can select an existing group or create a new one.</>


	},

	{ // What: Picker Type Help Item. Why: This is the on-demand help tip for the Picker Type element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // Deliberately doesn't re-explain each mode, every option already has its own ruleset/explanation copy right there on the page, and there isn't room for that much text in a tooltip anyway.


		...SHA_HEL_OBJ.pickerTypeRule, // What: Picker Type Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'newPickerMode',
		selStr : ':is([data-element-name-hook~="forFieDiv"], [data-element-name-hook~="forFieFie"]):has([data-element-name-hook~="modRadDiv"])'


	},

	{ // What: Picker Conditional Help Item. Why: This is the on-demand help tip for the Picker Conditional element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // Scoped to just the toggle row, not the collapsed attach-flow below it (the conditional pill rail + inline "create new conditional" form), that's its own whole nested interface, left for a future pass rather than reaching into collapsed content on this first one.


		ideStr : 'newPickerConditional',
		selStr : '[data-element-name-hook~="conTogDiv"]',
		titStr : 'Picker Conditional',

		bodEle : <>This lets you optionally gate this picker behind a conditional. When you attach a conditional, the picker will only run on days determined by that conditional’s own rules. For example, it can give you an occasional day off from chores. You can attach an existing conditional or create a new one.</>


	},

	{ // What: Select a Conditional Help Item. Why: This is the on-demand help tip for the Select a Conditional element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // Only present once the toggle above is on (the whole conAttDiv block is a ColDisCom), finTarFun naturally won't match anything while it's closed, no visibility check needed here.


		ideStr : 'newPickerConditionalRail',
		selStr : '[data-element-name-hook~="conRaiDiv"]',
		titStr : 'Select a Conditional',

		bodEle : <>This lets you select an existing conditional to attach to this picker. If you don’t have one yet, or want to create another, use the “Add New Conditional” button to build one inline.</>


	},

	{ // What: Conditional Name Help Item. Why: This is the on-demand help tip for the Conditional Name element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'newCondName',
		selStr : '[data-element-name-hook~="conConDiv"] :is([data-element-name-hook~="forFieDiv"], [data-element-name-hook~="forFieFie"]):has(input[placeholder="Skip on rainy days"])',
		titStr : 'Conditional Name',

		bodEle : <>This is the name field for your new conditional, and it should have a short, descriptive name.</>


	},

	{ // What: Conditional Card Text Help Item. Why: This is the on-demand help tip for the Conditional Card Text element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condCardText, // What: Conditional Card Text Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'newCondCardText',
		selStr : '[data-element-name-hook~="forFieDiv"]:has(> [data-element-name-hook~="carTexDiv"])'


	},

	// Deliberately doesn't re-explain each type, every option already has its own ruleset/explanation copy right there on the page, same as newPickerMode's own comment. // padYcoNum: 0, this whole cluster (Type/Weight/Odds/Boost/Charge Controls/Active) sits close enough together, .typGroDiv's own gap to a sibling block is only 6px, and Odds-to-Boost specifically share the same block with next to no gap at all, that the default 8px pad would overlap somewhere no matter which type is selected. Zero pad on all of them but Active relies on newCondActive's own padYcoNum to open a gap instead (see its comment), same "let one side of the boundary do the work" approach as EntEdiCom's itemWeight/itemBoost.
	{ // What: Conditional Type Help Item. Why: This is the on-demand help tip for the Conditional Type element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condType, // What: Conditional Type Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondType',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conConDiv"] :is([data-element-name-hook~="forFieDiv"], [data-element-name-hook~="forFieFie"]):has([data-element-name-hook~="conModDiv"])'


	},

	{ // What: Conditional Weight Help Item. Why: This is the on-demand help tip for the Conditional Weight element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condRandom, // What: Conditional Weight Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondRandom',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"]:has([data-element-name-hook~="weiNonSpa"])'


	},

	{ // What: Conditional Trigger Odds Help Item. Why: This is the on-demand help tip for the Conditional Trigger Odds element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condOdds, // What: Conditional Trigger Odds Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondOdds',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="weiSteDiv"])'


	},

	{ // What: Conditional Boost Help Item. Why: This is the on-demand help tip for the Conditional Boost element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condBoost, // What: Conditional Boost Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondBoost',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="booValSpa"])'


	},

	// The ease rows are told apart by their own data-ease-up-active/data-ease-down-active state (see ui/conditional-controls.tsx), the same split-by-direction pattern as EntEdiCom's itemChargeRangeUp/Down.
	{ // What: Conditional Charge Controls Help Item. Why: This is the on-demand help tip for the Conditional Charge Controls element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condEaseUp, // What: Conditional Charge Controls, Ease Up Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondEaseUp',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-up-active]'


	},

	{ // What: Conditional Charge Controls Help Item. Why: This is the on-demand help tip for the Conditional Charge Controls element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condEaseDown, // What: Conditional Charge Controls, Ease Down Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondEaseDown',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-down-active]'


	},

	{ // What: Conditional Active Toggle Help Item. Why: This is the on-demand help tip for the Conditional Active Toggle element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.condActive, // What: Conditional Active Toggle Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'newCondActive',
		padYcoNum : 3, // padYcoNum: 3, opens a gap against whichever zero-pad block sits above it (Type/Weight/Odds/Boost/Charge Controls all padYcoNum: 0, see their own comment), while staying comfortably under the real 6px gap so it can't reach up into that block's own content.
		selStr    : '[data-element-name-hook~="conConDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="togSwiBut"])'


	},

	{ // What: Daily Generator Toggle Help Item. Why: This is the on-demand help tip for the Daily Generator Toggle element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'newPickerDaily',
		selStr : '[data-element-name-hook~="daiTogDiv"]',
		titStr : 'Daily Generator Toggle',

		bodEle : <>This determines whether the picker will be included in the app’s daily auto-generator. When on, this picker’s items will be automatically added to your todo list. When off, the picker won’t run automatically, but you can still generate a pick manually from this tab.</>


	},

	{ // What: Picker Cadence Help Item. Why: This is the on-demand help tip for the Picker Cadence element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // .cadConDiv wraps both the pill row and whichever extra "which day/date" field is currently showing below it, same "one editor, styled together" shape as Today's own addReminderRepeat/.schEdiDiv, so one highlight over the whole thing, growing/shrinking with the selection, instead of a per-option split.


		...SHA_HEL_OBJ.pickerCadence, // What: Picker Cadence Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'newPickerCadence',
		selStr : '[data-element-name-hook~="cadConDiv"]'


	},

	{ // What: Picker Day Selection Help Item. Why: This is the on-demand help tip for the Picker Day Selection element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // :has() on the schRowDiv hook distinguishes this from the other schBloDiv (CadConCom's own wrapper), which shares the same hook.


		ideStr : 'newPickerWhichDays',
		selStr : '[data-element-name-hook~="schBloDiv"]:has([data-element-name-hook~="schRowDiv"])',
		titStr : 'Picker Day Selection',

		bodEle : <>This lets you choose which days of the week this picker is allowed to run on. Tap a day to toggle it on or off, or use the “Every day”, “Weekdays”, and “Weekends” presets to quickly set a common pattern.</>


	},

	{ // What: Picker Holidays Toggle Help Item. Why: This is the on-demand help tip for the Picker Holidays Toggle element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // :has(#skiHolBut) distinguishes this from the other schTogDiv just below it (Picker Duplicate Items Toggle), both share the same hook.


		...SHA_HEL_OBJ.pickerSkipHolidays, // What: Picker Holidays Toggle Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'newPickerSkipHolidays',
		selStr : '[data-element-name-hook~="schTogDiv"]:has(#skiHolBut)'


	},

	{ // What: Picker Duplicate Items Toggle Help Item. Why: This is the on-demand help tip for the Picker Duplicate Items Toggle element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.pickerAvoidDuplicates, // What: Picker Duplicate Items Toggle Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'newPickerAvoidDuplicates',
		selStr : '[data-element-name-hook~="schTogDiv"]:has(#avoDupBut)'


	},

	{ // What: Picker Form Status Help Item. Why: This is the on-demand help tip for the Picker Form Status element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // The detFooDiv hook scopes this to Step 1 specifically, Step 2's own footer (see newPickerItemsFooterNote below) is iteFooDiv, so without it both steps' fooNotDiv would match the same selector and only one entry could ever win.


		ideStr : 'newPickerFooterNote',
		selStr : '[data-element-name-hook~="detFooDiv"] [data-element-name-hook~="fooNotDiv"]',
		titStr : 'Picker Form Status',

		bodEle : <>This area lets you know if anything still needs to be filled out before you can advance to the next step, or confirms that you’re ready to move on.</>


	},

	{ // What: Cancel / Add Items Help Item. Why: This is the on-demand help tip for the Cancel / Add Items element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'newPickerFooterActions',
		selStr : '[data-element-name-hook~="detFooDiv"] [data-element-name-hook~="forActDiv"] button',
		titStr : 'Cancel / Add Items',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Cancel:</b> This button discards the picker form without saving anything.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Add Items:</b> This button advances to the next step, where you’ll build this picker’s item pool. It stays disabled until at least a name and group are set.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	// #endregion Create A Picker Form Step 1



	// #region Create A Picker Form Step 2

	{ // What: Add Items Form Status Help Item. Why: This is the on-demand help tip for the Add Items Form Status element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // The iteFooDiv hook, see newPickerFooterNote's own comment.


		ideStr : 'newPickerItemsFooterNote',
		selStr : '[data-element-name-hook~="iteFooDiv"] [data-element-name-hook~="fooNotDiv"]',
		titStr : 'Add Items Form Status',

		bodEle : <>This area lets you know if anything still needs to be filled out before you can submit the form, or confirms that the picker is ready to be created.</>


	},

	{ // What: Back / Create Picker Help Item. Why: This is the on-demand help tip for the Back / Create Picker element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'newPickerItemsFooterActions',
		selStr : '[data-element-name-hook~="iteFooDiv"] [data-element-name-hook~="forActDiv"] button',
		titStr : 'Back / Create Picker',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Back:</b> This button will take you back to the first part of the form, allowing you to adjust the picker’s settings.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Create Picker:</b> This button will create the new picker. It stays disabled until at least 2 items are created.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	}

	// #endregion Create A Picker Form Step 2


];

// #endregion Constants



// #region Exports

export { PIC_HEL_ARR }; // What: Named Export. Why: This catalog is the file's one public binding. How: This exports the catalog by name.

// #endregion Exports


