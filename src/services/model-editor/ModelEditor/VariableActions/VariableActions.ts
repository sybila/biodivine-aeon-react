import type { Constructor } from '../../../../types/mixins';
import { isErr, ok } from '../../../../types/result';
import type { ModelEditorBaseInt } from '../ModelEditorBase/ModelEditorBaseInt';
import type { VariableActionsInt } from './VariableActionsInt';

function VariableActions<TBase extends Constructor<ModelEditorBaseInt>>(
  Base: TBase
) {
  return class extends Base implements VariableActionsInt {
    /* #region --- Modify Variable --- */

    public addVariable() {
      const newVariableId = this.liveModelServ.Variables.addVariable({
        force: true,
        addIntoUndoRedo: true,
      });

      if (!isErr(newVariableId) && newVariableId.value !== undefined) {
        this.zoomOnVariable(newVariableId.value);
      }
    }

    public changeVariableName(
      id: number,
      newName: string,
      force: boolean = false
    ) {
      if (force || newName != '') {
        const error = this.liveModelServ.Variables.renameVariable(
          id,
          newName,
          true,
          force
        );

        if (!force && isErr(error)) {
          return error;
        }

        return ok(true);
      }
      return ok(false);
    }

    public async removeVariable(id: number) {
      await this.liveModelServ.Variables.removeVariableWithWarnings(id, true);
    }

    /* #endregion */

    /* #region --- Visualization Actions --- */

    public hoverVariableCytoscape(id: number, turnOnHover: boolean) {
      this.modelVisualizationServ.hoverNode(id, turnOnHover);
    }

    public zoomOnVariable(id: number) {
      const variable = this.variablesStore.getState().variableFromId(id);

      if (!variable) {
        return;
      }

      this.modelVisualizationServ.fit([variable]);
    }

    /* #endregion */
  };
}

export default VariableActions;
