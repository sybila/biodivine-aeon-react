import type { OverlayWindowState } from '../../../../stores/ContentOverlayWindow/OverlayWindowState';
import type { HelpHoverState } from '../../../../stores/HelpHover/HelpHoverState';
import type { RegulationsStatus } from '../../../../stores/LiveModel/RegulationsStore/RegulationsStatus';
import type { UpdateFunctionsState } from '../../../../stores/LiveModel/UpdateFunctionsStore/UpdateFunctionsState';
import type { VariablesStatus } from '../../../../stores/LiveModel/VariablesStore/VariablesStatus';
import type { ModelEditorStatus } from '../../../../stores/ModelEditor/ModelEditorStatus';
import type { ZustandStore } from '../../../../stores/ZustandStoreType';
import type {
  ContentVisibleComponent,
  MenuTabButton,
  MenuTabTypeMENotNull,
  RegulationVariables,
} from '../../../../types/types';
import type { LiveModelInt } from '../../../global/LiveModel/LiveModelInt';
import type { MessageInt } from '../../../global/Message/MessageInt';
import type { StringProviderInt } from '../../../global/StringProvider/StringProviderInt';
import type { ModelVisualizationInt } from '../../ModelVisualization/ModelVisualizationInt';
import type { ModelEditorBaseInt } from './ModelEditorBaseInt';

class ModelEditorBase implements ModelEditorBaseInt {
  // #region --- Properties + Constructor ---

  /** Currently searched variable name in the ModelEditorTabContent.tsx component */
  private variableSearch: string = '';

  public modelVisualizationServ: ModelVisualizationInt;
  public liveModelServ: LiveModelInt;
  public stringProviderServ: StringProviderInt;
  public messageServ: MessageInt;

  public overlayWindowStore: ZustandStore<OverlayWindowState>;
  public regulationStore: ZustandStore<RegulationsStatus>;
  public variablesStore: ZustandStore<VariablesStatus>;
  public updateFunctionsStore: ZustandStore<UpdateFunctionsState>;
  public modelEditorStatusStore: ZustandStore<ModelEditorStatus>;
  public helpHoverStore: ZustandStore<HelpHoverState>;

  constructor(
    modelVisualizationServ: ModelVisualizationInt,
    liveModelServ: LiveModelInt,
    stringProviderServ: StringProviderInt,
    messageServ: MessageInt,

    overlayWindowStore: ZustandStore<OverlayWindowState>,
    regulationStore: ZustandStore<RegulationsStatus>,
    variablesStore: ZustandStore<VariablesStatus>,
    updateFunctionsStore: ZustandStore<UpdateFunctionsState>,
    modelEditorStatusStore: ZustandStore<ModelEditorStatus>,
    helpHoverStore: ZustandStore<HelpHoverState>
  ) {
    this.modelVisualizationServ = modelVisualizationServ;
    this.liveModelServ = liveModelServ;
    this.stringProviderServ = stringProviderServ;
    this.messageServ = messageServ;

    this.overlayWindowStore = overlayWindowStore;
    this.regulationStore = regulationStore;
    this.variablesStore = variablesStore;
    this.updateFunctionsStore = updateFunctionsStore;
    this.modelEditorStatusStore = modelEditorStatusStore;
    this.helpHoverStore = helpHoverStore;
  }

  // #endregion

  // #region --- Variable Search ---

  public getVariableSearch() {
    return this.variableSearch;
  }

  public setVariableSearch(name: string) {
    this.variableSearch = name;
  }

  // #endregion

  // #region --- Regulation Actions ---

  public toggleRegulationMonocity(regulatorId: number, targetId: number) {
    this.liveModelServ.Regulations.toggleMonotonicity(
      regulatorId,
      targetId,
      true,
      false
    );
  }

  public toggleRegulationObservability(regulatorId: number, targetId: number) {
    this.liveModelServ.Regulations.toggleObservability(
      regulatorId,
      targetId,
      true,
      false
    );
  }

  // #endregion

  // #region --- Update Functions ---

  public setUpdateFunction(id: number, updateFunction: string) {
    const result = this.liveModelServ.UpdateFunctions.setUpdateFunction(
      id,
      updateFunction,
      true,
      false
    );

    return result;
  }

  // #endregion

  // #region --- Model Info ---

  public getModelStats() {
    return this.liveModelServ.Export.stats();
  }

  public setModelDescription(description: string) {
    this.liveModelServ.Info.setModelDescription(description, true, false);
  }

  public setModelName(name: string) {
    this.liveModelServ.Info.setModelName(name, true, false);
  }

  // #endregion

  // #region --- Cytoscape Actions ---

  public hoverRegulationCytoscape(
    regulation: RegulationVariables,
    turnOnHover: boolean
  ) {
    this.modelVisualizationServ.hoverEdge(
      regulation.regulator,
      regulation.target,
      turnOnHover
    );
  }

  // #endregion

  // #region --- Menu Tab Actions ---

  public openMenuTab(tabType: MenuTabTypeMENotNull) {
    const button: MenuTabButton | undefined =
      this.modelEditorStatusStore.getState().menuTabButtonsRef[tabType];

    if (button) {
      if (!button.isActive) {
        button.click();
      }
      return true;
    }

    return false;
  }

  public async scrollVariableIntoView(variableId: number) {
    if (!this.openMenuTab('Model Editor')) {
      console.warn(
        'Error: Could not open Model Editor menu tab to scroll variable into view. Missing menu tab button reference'
      );
    } else {
      await new Promise((resolve) => setTimeout(resolve, 15));
      this.modelEditorStatusStore.getState().setScrollToVariable(variableId);
    }
  }

  // #endregion

  // #region --- Utilities Menu Actions ----

  public openUtilitiesMenu() {
    const reference: ContentVisibleComponent | null =
      this.modelEditorStatusStore.getState().utilitiesMenuRef;

    if (reference === null) {
      console.warn(
        'Error: Could not open the Model Editor Utilities Menu. Missing reference.'
      );

      return;
    }

    reference.contentVisible = true;
  }

  public focusOnGlobalSearch() {
    const searchReference =
      this.modelEditorStatusStore.getState().globalSearchRef;

    if (!searchReference) {
      console.warn(
        'Error: Could not focus on the global search text input. Missing reference.'
      );

      return;
    }

    this.openUtilitiesMenu();

    searchReference.focus();
  }

  // #endregion
}

export default ModelEditorBase;
