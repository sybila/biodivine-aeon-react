import type { Constructor } from '../../../../types/mixins';
import type { RegulationVariables } from '../../../../types/types';
import type { ModelEditorBaseInt } from '../ModelEditorBase/ModelEditorBaseInt';
import type { RegulationActionsInt } from './RegulationActionsInt';

function RegulationActions<TBase extends Constructor<ModelEditorBaseInt>>(
  Base: TBase
) {
  return class extends Base implements RegulationActionsInt {
    /* #region --- Modify Regulation --- */

    public toggleRegulationMonocity(regulatorId: number, targetId: number) {
      this.liveModelServ.Regulations.toggleMonotonicity(
        regulatorId,
        targetId,
        true,
        false
      );
    }

    public toggleRegulationObservability(
      regulatorId: number,
      targetId: number
    ) {
      this.liveModelServ.Regulations.toggleObservability(
        regulatorId,
        targetId,
        true,
        false
      );
    }

    public async removeRegulation(regulatorId: number, targetId: number) {
      return await this.liveModelServ.Regulations.removeRegulationWithWarnings(
        regulatorId,
        targetId
      );
    }

    /* #endregion */

    /* #region --- Visualization Actions --- */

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

    /* #endregion */
  };
}

export default RegulationActions;
