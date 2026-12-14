


/**
 * toggle-switch.tsx = Toggle Switch
 *
 * @summary
 * The sliding on and off switch the item editor's Active row and the
 * conditional controls' Active row share. The caller hands in its own
 * module's classes, since the two editors style the same markup differently,
 * along with how the switch announces its state: the item editor's is a
 * pressed button, while the conditional controls' is a switch role with a
 * checked state. It holds no state.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type TicProTyp = { ariActBoo? : boolean, ariCheBoo? : boolean, ariLabStr : string, butIdeStr? : string, butTypStr? : 'button', claModObj : Record< string, string >, onTogSwiFun : () => void, swiRolStr? : 'switch' }; // What: Toggle-Switch-Component Props Type. Why: Each switch names its own state announcement, label, and handler. How: This types TogSwiCom's props, with the ID, checked state, pressed state, role, and type optional.

// #region TogSwiCom

/**
 * TogSwiCom = Toggle Switch Component
 *
 * @summary
 * Renders an on and off switch button whose knob slides across its track
 * according to its pressed or checked state. The caller names which of the
 * two states, and which role and button type, its switch carries. The button
 * carries a hook that help mode and the test suites read.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.ariActBoo   - ARIA Active Boolean: The switch's pressed state,
 *                            for a pressed button; omitted for a switch role.
 * @param props.ariCheBoo   - ARIA Checked Boolean: The switch's checked state,
 *                            for a switch role; omitted for a pressed button.
 * @param props.ariLabStr   - ARIA Label String: The switch's accessible name.
 * @param props.butIdeStr   - Button Identifier String: The button's ID,
 *                            omitted when nothing refers to it.
 * @param props.butTypStr   - Button Type String: The button's type, omitted
 *                            when the switch sits outside a form.
 * @param props.claModObj   - Class Module Object: The caller's own module
 *                            classes, which style the switch.
 * @param props.onTogSwiFun - On Toggle Switch Function: Called when the switch
 *                            is pressed.
 * @param props.swiRolStr   - Switch Role String: The switch's role, omitted
 *                            for a plain button.
 *
 * @returns The toggle switch.
 *
 * @example
 * ```tsx
 * TogSwiCom({ ariCheBoo, ariLabStr, claModObj, ... }) // => <TogSwiCom />
 * ```
 *
*/

function TogSwiCom ( { ariActBoo, ariCheBoo, ariLabStr, butIdeStr, butTypStr, claModObj, onTogSwiFun, swiRolStr } : TicProTyp ) : React.JSX.Element {


	return (


		<button
			id={ butIdeStr }

			className={ claModObj.togSwiBut }

			data-element-name-hook='togSwiBut'

			type={ butTypStr }

			aria-checked={ ariCheBoo }
			aria-label={ ariLabStr }
			aria-pressed={ ariActBoo }
			role={ swiRolStr }

			onClick={ onTogSwiFun }
		>{ /* What: Toggle Switch Button Element. Why: This is the actual on and off control. How: This calls onTogSwiFun and announces its state through whichever of aria-checked and aria-pressed the caller passed, which its own styling also keys off. Its data-element-name-hook is read by help mode and the test suites. */ }


			<i className={ claModObj.swiKnoIta } />{ /* What: Switch Knob Italic Element. Why: This is the switch's own purely decorative sliding knob. How: This renders empty, its slide across the track keying off its parent button's own aria-checked or aria-pressed. */ }


		</button>


	);


}

// #endregion TogSwiCom

// #endregion Components



// #region Exports

export { TogSwiCom }; // What: Named Export. Why: The toggle switch is one shared component. How: This exports TogSwiCom by name.

// #endregion Exports


