import ChangeUpFunOverlayContent from '../../../components/react-components/model-editor/ChangeUpFunOverlayContent/ChangeUpFunOverlayContent';
import ChangeVarNameOverlayContent from '../../../components/react-components/model-editor/ChangeVarNameOverlayContent/ChangeVarNameOverlayContent';
import type { OverlayWindowState } from '../../../stores/ContentOverlayWindow/OverlayWindowState';
import type { HelpHoverState } from '../../../stores/HelpHover/HelpHoverState';
import type { RegulationsStatus } from '../../../stores/LiveModel/RegulationsStore/RegulationsStatus';
import type { UpdateFunctionsState } from '../../../stores/LiveModel/UpdateFunctionsStore/UpdateFunctionsState';
import type { VariablesStatus } from '../../../stores/LiveModel/VariablesStore/VariablesStatus';
import type { ModelEditorStatus } from '../../../stores/ModelEditor/ModelEditorStatus';
import type { ZustandStore } from '../../../stores/ZustandStoreType';
import type { UpdateFunctionStatus } from '../../../types/types';
import type { LiveModelInt } from '../../global/LiveModel/LiveModelInt';
import type { MessageInt } from '../../global/Message/MessageInt';
import type { StringProviderInt } from '../../global/StringProvider/StringProviderInt';
import type { ModelVisualizationInt } from '../ModelVisualization/ModelVisualizationInt';
import ModelEditorBase from './ModelEditorBase/ModelEditorBase';
import type { ModelEditorInt } from './ModelEditorInt';
import RegulationActions from './RegulationActions/RegulationActions';
import VariableActions from './VariableActions/VariableActions';

const Mixin = RegulationActions(VariableActions(ModelEditorBase));

class ModelEditor extends Mixin implements ModelEditorInt {
  /* #region --- Constructor --- */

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
    super(
      modelVisualizationServ,
      liveModelServ,
      stringProviderServ,
      messageServ,
      overlayWindowStore,
      regulationStore,
      variablesStore,
      updateFunctionsStore,
      modelEditorStatusStore,
      helpHoverStore
    );
  }

  /* #endregion */

  /* #region --- Open Content Overlay Windows --- */

  public openChangeVarNameWindow(varId: number) {
    if (varId === undefined) return;

    const originalName: string =
      this.variablesStore.getState().variables[varId]?.name ?? '';

    this.overlayWindowStore.getState().setCurrentContent({
      header: 'Edit Variable Name',
      content: (
        <ChangeVarNameOverlayContent
          varId={varId}
          originalName={originalName}
          closeFunction={() =>
            this.overlayWindowStore.getState().setCurrentContent(null)
          }
          modelEditorServ={this}
          pageStringProviderServ={this.stringProviderServ.ModelEditorPage}
          messageServ={this.messageServ}
          helpHoverStore={this.helpHoverStore}
        />
      ),
      showCloseButton: false,
      closeOnBgClick: false,
    });
  }

  public openChangeUpdateFunctionWindow(varId: number) {
    if (varId === undefined) return;

    const varName =
      this.variablesStore.getState().getVariableName(varId) ?? 'Unknown';

    const originalUpdateFunction =
      this.updateFunctionsStore.getState().getUpdateFunctionId(varId)
        ?.functionString ?? '';

    const originalUpdateFunctionStatus = this.updateFunctionsStore.getState()
      .updateFunctionStatus[varId] ?? {
      status: 'Missing Update Function Status: Validate the update function.',
      isError: true,
    };

    this.overlayWindowStore.getState().setCurrentContent({
      header: 'Edit Update Function',
      content: (
        <ChangeUpFunOverlayContent
          varId={varId}
          varName={varName}
          originalUpdateFunction={originalUpdateFunction}
          originalUpdateFunctionStatus={originalUpdateFunctionStatus}
          validateUpdateFunctionFun={(
            setStatus: (status: UpdateFunctionStatus) => void,
            updateFunction: string
          ) =>
            this.liveModelServ.UpdateFunctions.validateUpdateFunction(
              varId,
              (status: UpdateFunctionStatus) => setStatus(status),
              updateFunction
            )
          }
          closeFunction={() =>
            this.overlayWindowStore.getState().setCurrentContent(null)
          }
          modelEditorServ={this}
          pageStringProviderServ={this.stringProviderServ.ModelEditorPage}
          messageServ={this.messageServ}
          regulationsStore={this.regulationStore}
          variablesStore={this.variablesStore}
          updateFunctionsStore={this.updateFunctionsStore}
          helpHoverStore={this.helpHoverStore}
        />
      ),
      showCloseButton: false,
      closeOnBgClick: false,
    });
  }

  /* #endregion */
}

export default ModelEditor;
