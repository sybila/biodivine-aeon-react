import type { ModelEditorBaseInt } from './ModelEditorBase/ModelEditorBaseInt';
import type { RegulationActionsInt } from './RegulationActions/RegulationActionsInt';
import type { VariableActionsInt } from './VariableActions/VariableActionsInt';

/**
 * Interface for ModelEditor service that is used to manage the state of the ModelEditor page.
 **/
export interface ModelEditorInt extends ModelEditorBaseInt, VariableActionsInt, RegulationActionsInt {
  /* #region --- Open Content Overlay Windows --- */

  /** Opens the "Change Variable Name" overlay window.
   *  @param varId - The id of the variable to change the name of.
   */
  openChangeVarNameWindow(varId: number): void;

  /** Opens the "Change Update Function" overlay window.
   *  @param varId - The id of the variable to change the update function of.
   */
  openChangeUpdateFunctionWindow(varId: number): void;

  /* #endregion */
}
