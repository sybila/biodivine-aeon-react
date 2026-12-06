import type { RegulationVariables } from '../../../../types/types';

/**
 * Interface for actions performed on Regulations on the Model Editor page.
 * Is part of the ModelEditor service.
 **/
export interface RegulationActionsInt {
  /* #region --- Modify Regulation --- */

  toggleRegulationMonocity(regulatorId: number, targetId: number): void;

  toggleRegulationObservability(regulatorId: number, targetId: number): void;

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
