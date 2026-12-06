import type { Result } from '../../../../types/result';

/**
 * Interface for actions performed on Variables on the Model Editor page.
 * Is part of the ModelEditor service.
 **/
export interface VariableActionsInt {
  /* #region --- Modify Variable --- */

  /** Adds a new variable and zooms on it */
  addVariable(): void;

  /**
   * Changes the name of a variable.
   *
   * @param id - The ID of the variable to rename.
   * @param newName - The new name for the variable.
   * @param force - Optional flag to force the rename operation even if the new name is empty. Defaults to `false`.
   * @returns A `Result<boolean>` indicating the success or failure of the operation.
   *
   */
  changeVariableName(
    id: number,
    newName: string,
    force?: boolean
  ): Result<boolean>;

  /** Removes a variable */
  removeVariable(id: number): Promise<void>;

  /* #endregion */

  /* #region --- Visualization Actions --- */

  /** Toggles hover state on a variable node in the CytoscapeMe canvas.
   * If `turnOnHover` is true, it starts the hover effect; if false, it ends it.
   */
  hoverVariableCytoscape(id: number, turnOnHover: boolean): void;

  /** Finds variable in the CytoscapeMe canvas nad zooms on it */
  zoomOnVariable(id: number): void;

  /* #endregion */
}
