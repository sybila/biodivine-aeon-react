import type { OverlayWindowState } from '../../../../stores/ContentOverlayWindow/OverlayWindowState';
import type { HelpHoverState } from '../../../../stores/HelpHover/HelpHoverState';
import type { RegulationsStatus } from '../../../../stores/LiveModel/RegulationsStore/RegulationsStatus';
import type { UpdateFunctionsState } from '../../../../stores/LiveModel/UpdateFunctionsStore/UpdateFunctionsState';
import type { VariablesStatus } from '../../../../stores/LiveModel/VariablesStore/VariablesStatus';
import type { ModelEditorStatus } from '../../../../stores/ModelEditor/ModelEditorStatus';
import type { ZustandStore } from '../../../../stores/ZustandStoreType';
import type { Result } from '../../../../types/result';
import type {
  MenuTabTypeMENotNull,
  ModelStats,
  RegulationVariables,
} from '../../../../types/types';
import type { LiveModelInt } from '../../../global/LiveModel/LiveModelInt';
import type { MessageInt } from '../../../global/Message/MessageInt';
import type { StringProviderInt } from '../../../global/StringProvider/StringProviderInt';
import type { ModelVisualizationInt } from '../../ModelVisualization/ModelVisualizationInt';

/**
 * Interface for base functionality and dependencies ModelEditor service.
 * Used as base for ModelEditor Mixin.
 **/
export interface ModelEditorBaseInt {
  /* #region --- Properties + Constructor --- */

  modelVisualizationServ: ModelVisualizationInt;
  liveModelServ: LiveModelInt;
  stringProviderServ: StringProviderInt;
  messageServ: MessageInt;

  overlayWindowStore: ZustandStore<OverlayWindowState>;
  regulationStore: ZustandStore<RegulationsStatus>;
  variablesStore: ZustandStore<VariablesStatus>;
  updateFunctionsStore: ZustandStore<UpdateFunctionsState>;
  modelEditorStatusStore: ZustandStore<ModelEditorStatus>;
  helpHoverStore: ZustandStore<HelpHoverState>;

  /* #endregion*/

  // #region --- Variable Search ---

  /** Returns currently searched variable name in the ModelEditorTabContent.tsx component */
  getVariableSearch(): string;

  /** Sets currently searched variable name in the ModelEditorTabContent.tsx component */
  setVariableSearch(name: string): void;

  // #endregion

  // #region --- Regulation Actions ---

  toggleRegulationMonocity(regulatorId: number, targetId: number): void;

  toggleRegulationObservability(regulatorId: number, targetId: number): void;

  // #endregion

  // #region --- Update Functions ---

  /**
   * Sets an update function for a variable.
   * @param id - The ID of the variable.
   * @param updateFunction - The string representation of the update function.
   * @returns A `Result<boolean>` object. If successful, the boolean value is `true`. If an error occurs, it contains an error message.
   */
  setUpdateFunction(id: number, updateFunction: string): Result<boolean>;

  // #endregion

  // #region --- Model Info ---

  getModelStats(): ModelStats;

  /** Sets the model name in the LiveModel */
  setModelDescription(description: string): void;

  /** Sets the model name in the LiveModel */
  setModelName(name: string): void;

  // #endregion

  // #region --- Cytoscape Actions ---

  /** Toggles hover state on a edge node in the CytoscapeMe canvas.
   * If `turnOnHover` is true, it starts the hover effect; if false, it ends it.
   */
  hoverRegulationCytoscape(
    regulation: RegulationVariables,
    turnOnHover: boolean
  ): void;

  // #endregion

  // #region --- Menu Tab Actions ---

  /** Opens a menu tab by its type.
   *  @param tabType - The type of the menu tab to open.
   *  @returns True if the tab was opened successfully, false otherwise.
   */
  openMenuTab(tabType: MenuTabTypeMENotNull): boolean;

  /** Scrolls a variable into view in the variable table of the Model Editor menu tab.
   *  Opens the Model Editor menu tab if it is not already open.
   *  @param variableId - The id of the variable to scroll into view. */
  scrollVariableIntoView(variableId: number): void;

  // #endregion

  // #region --- Utilities Menu Actions ----

  /** Opens utilities menu of the Model Editor page. */
  openUtilitiesMenu(): void;

  /** Opens utilities menu and put focus on the global search text input. */
  focusOnGlobalSearch(): void;

  // #endregion
}
