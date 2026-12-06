import type { Result } from '../../../../types/result';
import type { RegulationVariables } from '../../../../types/types';

/**
 * Interface for actions performed on Regulations on the Model Editor page.
 * Is part of the ModelEditor service.
 **/
export interface RegulationActionsInt {
  /* #region --- Modify Regulation --- */

  toggleRegulationMonocity(regulatorId: number, targetId: number): void;

  toggleRegulationObservability(regulatorId: number, targetId: number): void;

  /** Removes regulation and displays warnings if necessary
   * @param regulatorId - The unique identifier for the source variable in the model.
   * @param targetId - The unique identifier for the regulated variable in the model.
   * @returns A Promise containing `Result` object detailing the outcome of the operation.
   * - If the operation is successful, returns a `Success` object with `true`.
   * - If the operation is blocked, returns a `Success` object with `false`.
   * - If an error occurs, returns an `Err` object containing an error message.
   */
  removeRegulation(
    regulatorId: number,
    targetId: number
  ): Promise<Result<Boolean>>;

  /* #endregion */

  /* #region --- Visualization Actions --- */

  /** Toggles hover state on a edge node in the CytoscapeMe canvas.
   * If `turnOnHover` is true, it starts the hover effect; if false, it ends it.
   */
  hoverRegulationCytoscape(
    regulation: RegulationVariables,
    turnOnHover: boolean
  ): void;

  /* #endregion */
}
