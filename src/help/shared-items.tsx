


// #region Imports

import type { HelIteTyp } from './catalog-item.ts'; // What: Help Item Type. Why: Each shared entry holds some of a catalog item's own fields. How: This types SHA_HEL_OBJ's entries as picks of that item type.

// #endregion Imports



/**
 * shared-items.tsx = Shared Items
 *
 * @summary
 * The titles and bodies of help items that more than one catalog explains the
 * same way (the conditional editor's fields, say), shown on each catalog's own
 * page. Each entry holds what the catalogs agree on: its title and body, and,
 * where every catalog reaches the control the same way, its selector and
 * padding (a few entries hold only a body, such as the reminder create
 * entry's, or only a selector, such as the Type filter's). A catalog spreads
 * an entry into its own item and adds its identifier, plus a selector or
 * padding only where its tab differs.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const CAN_EDI_ELE = <p><b>Cancel:</b> This button discards any changes and closes this editor without saving.</p>;     // What: Cancel Editor Element. Why: Several editor footers' tips explain the "Cancel" button with the same words. How: The catalogs drop it into their own bodies.
const DEL_REM_ELE = <p><b>Delete:</b> This button permanently deletes this reminder, after asking you to confirm.</p>; // What: Delete Reminder Element. Why: Every reminder editor footer's tip explains the "Delete" button with the same words. How: The catalogs drop it into their own bodies.



const SHA_HEL_OBJ = { // What: Shared Help Object. Why: Several catalogs explain the same controls with the same words. How: Each key names a control and holds the parts of its item the catalogs agree on: a title and body, a body alone, or a selector alone, with a selector or padding where every catalog reaches the control the same way.


	brandMark : { // What: Home Link Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		selStr : '[data-element-name-hook~="heaLeaDiv"] [data-element-name-hook~="braMarBut"]',
		titStr : 'Home Link',

		bodEle : <>You can click this logo at any time to navigate back to the home page of the app, the Today page.</>


	},

	condActive : { // What: Conditional Active Toggle Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 3, // What: Padding Y-Coordinate Number. Why: This entry sits just below the zero-pad blocks of the Type, Weight, Odds, Boost, and Charge Controls entries, so it needs a small gap against them. How: This is 3, which opens a gap while staying clear of their content.
		selStr    : '[data-element-name-hook~="conConDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="togSwiBut"])',
		titStr    : 'Conditional Active Toggle',

		bodEle : <>This toggles whether this conditional is currently active. Turning it off effectively disables the conditional, so its attached picker will always run regardless of the conditional’s own trigger state.</>


	},

	condBoost : { // What: Conditional Boost Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="booValSpa"])',
		titStr    : 'Conditional Boost',

		bodEle : <>This is the conditional’s current boost, which climbs by a percentage each time it doesn’t trigger and resets to 0 the next time it does. A higher boost makes it more likely to trigger.</>


	},

	condCardText : { // What: Conditional Card Text Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		selStr : '[data-element-name-hook~="forFieDiv"]:has(> [data-element-name-hook~="carTexDiv"])',
		titStr : 'Conditional Card Text',

		bodEle : <>This is the text that will show on the card that appears in your todo list whenever this conditional suppresses any attached pickers.</>


	},

	condEaseDown : { // What: Conditional Charge Controls, Ease Down Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-down-active]',
		titStr    : 'Conditional Charge Controls',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Shortest:</b> This controls the minimum number of days that the conditional must stay triggered before it can stop.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Longest:</b> This controls the maximum number of days that the conditional can stay triggered before it must stop.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Refill:</b> This will refill the conditional’s charge back to 100, effectively resetting how long it stays triggered.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	condEaseUp : { // What: Conditional Charge Controls, Ease Up Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-up-active]',
		titStr    : 'Conditional Charge Controls',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Soonest:</b> This controls the minimum number of days that must pass before the conditional becomes eligible to trigger.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Latest:</b> This controls the maximum number of days that must pass before the conditional is guaranteed to trigger.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Fill:</b> This will fill the conditional’s charge to 100, making it eligible to trigger.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	condOdds : { // What: Conditional Trigger Odds Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="weiSteDiv"])',
		titStr    : 'Conditional Trigger Odds',

		bodEle : <>This adjusts the conditional’s chance to trigger each time it runs. A higher percentage makes it more likely to trigger, and a lower percentage makes it less likely.</>


	},

	condRandom : { // What: Conditional Weight Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conTypDiv"]:has([data-element-name-hook~="weiNonSpa"])',
		titStr    : 'Conditional Weight',

		bodEle : <>Truly Random conditionals have no adjustable settings. Every time this conditional runs, it has an equal 50/50 chance to trigger.</>


	},

	condType : { // What: Conditional Type Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="conConDiv"] :is([data-element-name-hook~="forFieDiv"], [data-element-name-hook~="forFieFie"]):has([data-element-name-hook~="conModDiv"])',
		titStr    : 'Conditional Type',

		bodEle : <>This is where you choose the rule this conditional follows each time it runs. Each option below explains its own ruleset, so have a read through them to see which one fits best.</>


	},

	groupFilter : { // What: Group Filter Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		selStr : '[data-element-name-hook~="groFilDiv"] [data-element-name-hook~="filPilBut"]',
		titStr : 'Group Filter',

		bodEle : <>This filters the pickers row below by group, which is extremely useful if you have created a lot of pickers.</>


	},

	pickerAvoidDuplicates : { // What: Picker Duplicate Items Toggle Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Duplicate Items Toggle',

		bodEle : <>This determines whether the picker is allowed to choose an item when another item with the same name already exists elsewhere in the generated daily todo list. If all items are ineligible due to duplication, then this setting is ignored, and an item is chosen normally.</>


	},

	pickerCadence : { // What: Picker Cadence Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Cadence',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Daily:</b> This is the picker’s default cadence. It surfaces every day that it’s scheduled to run, exactly like an ordinary picker.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Weekly:</b> This surfaces the picker once a week, on whichever weekday you choose below. Once picked, that item stays on your todo list until you mark it as completed, even if that takes more than one day.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Monthly:</b> This surfaces the picker once a month, on whichever day you choose below. Once picked, that item stays on your todo list until you mark it as completed, even if that takes more than one day.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Yearly:</b> This surfaces the picker once a year, on whichever date you choose below. Once picked, that item stays on your todo list until you mark it as completed, even if that takes more than one day.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	pickerExplanation : { // What: Picker Explanation Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Explanation',

		bodEle : <>This explains the currently selected picker’s ruleset, including how it chooses an item and why you might pick this type over another.</>


	},

	pickerName : { // What: Picker Name Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Name',

		bodEle : <>This is the name of the currently selected picker.</>


	},

	pickerSkipHolidays : { // What: Picker Holidays Toggle Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Holidays Toggle',

		bodEle : <>This determines whether this picker skips major U.S. holidays. When on, this picker won’t run on those days. You can edit which days count as holidays, or add your own, in Settings.</>


	},

	pickerTypePill : { // What: Picker Type Pill Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Type',

		bodEle : <>This shows the currently selected picker’s type (Truly Random, Weighted, Dynamic Weighted, Ease Up, or Ease Down).</>


	},

	pickerTypeRule : { // What: Picker Type Rule Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Picker Type',

		bodEle : <>This is where you choose the rule this picker follows each time it runs. Each option below explains its own ruleset, so have a read through them to see which one fits best.</>


	},

	reminderCreate : { // What: Reminder Create Body Help Entry. Why: This tip's body is the same in every catalog that explains it. How: A catalog reads this entry's body into its own item and adds its own identifier, title, selector, and padding.


		bodEle : <>This creates a new one-time or recurring reminder. Reminders are separate from pickers since some tasks cannot be randomly chosen and must be done on a schedule (recurring reminder) or are a one-time thing (one-time reminder).</>


	},

	reminderName : { // What: Reminder Name Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, selector, and padding.


		titStr : 'Reminder Name',

		bodEle : <>This is the name field for your reminder. Give it a short, descriptive name. This is what will show up on your todo list.</>


	},

	reminderSchedule : { // What: Reminder Schedule Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		selStr : '[data-element-name-hook~="inlEdiDiv"]:not([data-element-name-hook~="remAddDiv"] *) [data-element-name-hook~="schEdiDiv"]',
		titStr : 'Reminder Schedule',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Once:</b> This reminder stays on your todo list every day until you complete it, and then it’s gone for good.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>N Days:</b> This reminder will show up on your todo list every N days, counted from the start date that you select below.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Weekly:</b> This reminder will show up on your todo list every N week(s) on the days that you select below.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Monthly:</b> This reminder will show up on your todo list every N month(s) on the day or weekday that you select below.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Yearly:</b> This reminder will show up on your todo list every N year(s) on the date or weekday that you select below.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	showSelector : { // What: Show Selector Help Entry. Why: This tip's title and body are the same in every catalog that explains it. How: A catalog spreads this entry into its own item and adds its own identifier, plus a selector or padding only where its tab differs.


		selStr : '[data-element-name-hook~="scoTabDiv"] [data-element-name-hook~="scoTabBut"]',
		titStr : 'Show Selector',

		bodEle : <>This selects what the rest of the page shows: conditionals, reminders, a specific picker, or everything all at once.</>


	},

	typeFilter : { // What: Type Filter Selector Help Entry. Why: This tip's selector is the same in every catalog that explains it, while each catalog words its own title and body. How: A catalog spreads this entry into its own item and adds its own identifier, title, and body.


		selStr : '[data-element-name-hook~="typFilDiv"] [data-element-name-hook~="filPilBut"]'


	}


} satisfies Record< string, Partial< Pick< HelIteTyp, 'bodEle' | 'padYcoNum' | 'selStr' | 'titStr' > > >; // What: Shared Help Object Type Check. Why: Each entry must hold only some of a catalog item's own fields, so a catalog can spread it into its own item. How: This checks the entries' shape without widening their inferred types.

// #endregion Constants



// #region Exports

export { CAN_EDI_ELE, DEL_REM_ELE, SHA_HEL_OBJ }; // What: Named Exports. Why: These are the file's public bindings. How: This exports the shared entries by name.

// #endregion Exports


