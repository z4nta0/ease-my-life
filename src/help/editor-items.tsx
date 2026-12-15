


// #region Imports

import type { HelIteTyp } from './catalog-item.ts'; // What: Help Item Type. Why: Every shared item is a catalog item whose selector is optional. How: This types EDI_HEL_OBJ's entries.

// #endregion Imports



/**
 * editor-items.tsx = Editor Items
 *
 * @summary
 * The help items that explain the shared item editor (EntEdiCom in
 * ui/entry-editor.tsx), which each page that shows the editor explains in
 * its own catalog. Each entry holds what those catalogs agree on (identifier,
 * title, body, and the selector most tabs share, plus a padding where the
 * target needs one). A catalog spreads an entry into its own item, giving its
 * own selector only where its tab differs (Today's name field and Data's
 * footer).
 *
 * Sections:
 *  - Helpers
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region uniLabFun

/**
 * uniLabFun = Unit Label Function
 *
 * @summary
 * Reads the cadence unit word (days, weeks, months, or years) a charge range
 * row shows beside its numbers, straight off the rendered unit label, so a
 * help tip names the unit the picker really uses. It looks in the item editor
 * for the row marked by the given state attribute, and gives "days" when no
 * such row is on screen.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param attNamStr - Attribute Name String: The presence-only state attribute
 *                    that marks the ease row whose unit to read.
 *
 * @returns The row's unit label text, or "days" when none is found.
 *
 * @example
 * ```ts
 * uniLabFun('data-ease-down-active') // => 'weeks'
 * ```
 *
*/

const uniLabFun = ( attNamStr : string ) : string => document.querySelector( `[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"][${ attNamStr }] [data-element-name-hook~="easUniSpa"]` )?.textContent || 'days'; // What: Unit Label Function. Why: Both charge range tips need the real, currently-displayed unit label, not a hardcoded guess. How: This reads the matched row's unit control text, falling back to "days".

// #endregion uniLabFun

// #endregion Helpers



// #region Constants

const EDI_HEL_OBJ = { // What: Editor Help Object. Why: The item editor's help items are the same on every tab that shows it apart from the footer's selector and Today's name field. How: Each key is an item's identifier, holding the item for a catalog to spread, with the selector most tabs share.


	itemActive : { // What: Item Active Toggle Help Item. Why: This is the on-demand help tip for the Item Active Toggle element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'itemActive',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="togSwiBut"])',
		titStr    : 'Item Active Toggle',

		bodEle : <>This toggles whether this item is eligible to be picked. Turning it off marks the item inactive, removing it from the picker’s pool until it’s turned back on.</>


	},

	itemBoost : { // What: Item Boost Help Item. Why: This is the on-demand help tip for the Item Boost element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'itemBoost',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="booValSpa"])',
		titStr    : 'Item Boost',

		bodEle : <>This is the item’s current boost, which climbs by 1 each time it isn’t picked and resets to 0 the next time it is. A higher boost makes it more likely to be picked.</>


	},

	itemChargeRangeDown : { // What: Item Charge Controls Help Item. Why: This is the on-demand help tip for the Item Charge Controls element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'itemChargeRangeDown',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-down-active]',
		titStr    : 'Item Charge Controls',

		bodEle : () => { // What: Body Element Function. Why: The unit word follows the picker's cadence (days, weeks, months, or years), which a fixed "days" would get wrong for a non-daily picker. How: This reads the unit word off the rendered unit label (its easUniSpa hook), and HelTipCom calls it when it renders the body.


			const uniWorStr = uniLabFun( 'data-ease-down-active' ); // What: Unit Word String. Why: This item's own copy needs the real, currently-displayed unit label (e.g. "days"), not a hardcoded guess. How: This reads the matched row's own unit control text through uniLabFun, falling back to 'days' if not found.



			return (


				<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


					<p><b>Shortest:</b> This controls the minimum number of { uniWorStr } that the item must stay as the active pick, after which a new item will be picked.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

					<p><b>Longest:</b> This controls the maximum number of { uniWorStr } that the item must stay as the active pick, after which a new item will be picked.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

					<p><b>Refill:</b> This will refill the item’s charge back to 100, effectively resetting its active pick cadence.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


				</>


			);


		}


	},

	itemChargeRangeUp : { // What: Item Charge Controls Help Item. Why: This is the on-demand help tip for the Item Charge Controls element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'itemChargeRangeUp',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"][data-ease-up-active]',
		titStr    : 'Item Charge Controls',

		bodEle : () => { // What: Body Element Function. Why: The unit word follows the picker's cadence (days, weeks, months, or years), which a fixed "days" would get wrong for a non-daily picker. How: This reads the unit word off the rendered unit label (its easUniSpa hook), and HelTipCom calls it when it renders the body.


			const uniWorStr = uniLabFun( 'data-ease-up-active' ); // What: Unit Word String. Why: This item's own copy needs the real, currently-displayed unit label (e.g. "days"), not a hardcoded guess. How: This reads the matched row's own unit control text through uniLabFun, falling back to 'days' if not found.



			return (


				<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


					<p><b>Soonest:</b> This controls the minimum number of { uniWorStr } that the item must wait before becoming eligible to be picked again.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

					<p><b>Latest:</b> This controls the maximum number of { uniWorStr } that the item must wait before becoming eligible to be picked again.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

					<p><b>Fill:</b> This will fill the item’s charge to 100, making it eligible to be picked again.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


				</>


			);


		}


	},

	itemFoot : { // What: Delete / Cancel / Save Help Item. Why: This is the on-demand help tip for the Delete / Cancel / Save element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'itemFoot',
		selStr : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediFooDiv"] button',
		titStr : 'Delete / Cancel / Save',

		bodEle : (


			<>{ /* What: Body Fragment. Why: This tip's own body groups several lines as one element. How: This wraps them without adding a wrapper element to the tip. */ }


				<p><b>Delete:</b> This button permanently deletes this item, after asking you to confirm.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Cancel:</b> This button discards any changes and closes this editor without saving.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }

				<p><b>Save:</b> This button saves your changes to this item.</p>{ /* What: Body Paragraph Element. Why: This is one line of this help item's own explanatory copy. How: This is rendered as-is inside the tip. */ }


			</>


		)


	},

	itemName : { // What: Item Name Help Item. Why: This is the on-demand help tip for the Item Name element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge. // .rowNamInp is also used by the Conditionals section's own name field (same .lisIteDiv wrapper shape), :has(.entEdiDiv) picks out only a .lisIteDiv that's actually an item editor, since .entEdiDiv is unique to EntEdiCom and never rendered for a conditional.


		ideStr : 'itemName',
		selStr : '[data-element-name-hook~="lisIteDiv"]:has([data-element-name-hook~="entEdiDiv"]) [data-element-name-hook~="rowNamInp"]',
		titStr : 'Item Name',

		bodEle : <>This is the name field for this item. You can rename it here.</>


	},

	itemWeight : { // What: Item Weight Help Item. Why: This is the on-demand help tip for the Item Weight element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'itemWeight',
		padYcoNum : 0,
		selStr    : '[data-element-name-hook~="entEdiDiv"] [data-element-name-hook~="ediRowDiv"]:has([data-element-name-hook~="weiSteDiv"])',
		titStr    : 'Item Weight',

		bodEle : <>This adjusts this item’s pick chance relative to the picker’s other items. A higher weight makes it more likely to be picked, and a lower weight makes it less likely.</>


	}


} satisfies Record< string, Omit< HelIteTyp, 'selStr' > & { selStr? : string } >; // What: Editor Help Object Type Check. Why: Each entry must be a catalog item whose selector is optional, yet a catalog spreading an entry that carries one must see it as a string. How: This checks the shape without widening the entries' own inferred types.

// #endregion Constants



// #region Exports

export { EDI_HEL_OBJ }; // What: Named Export. Why: This object is the file's one public binding. How: This exports the shared items by name.

// #endregion Exports


