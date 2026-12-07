import type { ControlStatus } from '../../../../stores/LiveModel/ControlStore/ControlStatus';
import type { VariablesStatus } from '../../../../stores/LiveModel/VariablesStore/VariablesStatus';
import type { UndoRedoState } from '../../../../stores/UndoRedo/UndoRedoState';
import type { ZustandStore } from '../../../../stores/ZustandStoreType';
import { err, isErr, ok, type Result } from '../../../../types/result';
import {
  PHENOTYPE_STATUS,
  type ControlEnabledVars,
  type Oscillation,
  type PhenotypeStatus,
  type PhenotypeVars,
} from '../../../../types/types';
import type { ComputationManagerInt } from '../../ComputationManager/ComputationManagerInt';
import type { MessageInt } from '../../Message/MessageInt';
import type { LiveModelInt } from '../LiveModelInt';
import type { ControlLMInt } from './ControlLMInt';

/** Class to manage control information for live model variables */
class ControlLM implements ControlLMInt {
  // #region --- Properties + Constructor ---

  /** Reference to the live model instance */
  private liveModel: LiveModelInt;

  private computationManager: ComputationManagerInt;
  private messageServ: MessageInt;

  private controlStore: ZustandStore<ControlStatus>;
  private variablesStore: ZustandStore<VariablesStatus>;
  private modelUndoRedoStore: ZustandStore<UndoRedoState>;

  private oscillation: Oscillation = 'allowed';

  private onPhenotypeChange: Array<
    (inputNodes?: [number, PhenotypeStatus][] | null) => void
  >;

  private onControlChange: Array<
    (inputNodes?: [number, boolean][] | null) => void
  >;

  constructor(
    liveModel: LiveModelInt,
    computationManager: ComputationManagerInt,
    messageServ: MessageInt,
    controlStore: ZustandStore<ControlStatus>,
    variablesStore: ZustandStore<VariablesStatus>,
    modelUndoRedoStore: ZustandStore<UndoRedoState>
  ) {
    this.liveModel = liveModel;
    this.computationManager = computationManager;
    this.messageServ = messageServ;

    this.controlStore = controlStore;
    this.variablesStore = variablesStore;
    this.modelUndoRedoStore = modelUndoRedoStore;

    this.onControlChange = [];
    this.onPhenotypeChange = [];
  }

  // #endregion

  // #region --- Phenotype and Control-Enabled callbacks ---

  public addOnPhenotypeChangeCallback(
    callback: (inputNodes?: [number, PhenotypeStatus][] | null) => void
  ): void {
    this.onPhenotypeChange.push(callback);
  }

  public addOnControlChangeCallback(
    callback: (inputNodes?: [number, boolean][] | null) => void
  ): void {
    this.onControlChange.push(callback);
  }

  // #endregion

  // #region --- Oscillation ---

  public setOscillation(oscillation: Oscillation) {
    this.oscillation = oscillation;
  }

  public getOscillation() {
    return this.oscillation;
  }

  // #endregion

  // #region --- Change Control Info ---

  /** Runs callbacks for selected operation (change phenotype/control-enabled) and inputNodes */
  private runCallbacks<E>(
    callbacks: Array<(inputNodes?: [number, E][] | null) => void>,
    inputNodes?: [number, E][] | null
  ): void {
    try {
      callbacks.forEach((callback) => callback(inputNodes));
    } catch (error) {
      console.error(
        'Error running phenotype/control-enabled change callbacks: ' + error
      );
    }
  }

  private changePhenotypeByIdBulkDifferentPhenotypes(
    variables: Array<{
      varId: number;
      phenotypeValue: PhenotypeStatus;
    }>,
    force: boolean = false,
    phenotypeId?: number
  ): Result<boolean> {
    let wasSuccesful = true;

    variables.forEach((variable) => {
      const result = this.changePhenotypeById(
        variable.varId,
        variable.phenotypeValue,
        false,
        force,
        phenotypeId
      );

      if (isErr(result) || !result.value) {
        wasSuccesful = false;
      }
    });

    return wasSuccesful
      ? ok(true)
      : err('Failed to change phenotype for some of the variables.');
  }

  public changePhenotypeByIdBulk(
    ids: Set<number>,
    phenotype: PhenotypeStatus,
    addIntoUndoRedo: boolean,
    force: boolean = false,
    phenotypeId?: number
  ) {
    if (!force && !this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    const successfulVars: Array<{
      varId: number;
      phenotypeValue: PhenotypeStatus;
    }> = new Array();

    const successfulVarIds: Set<number> = new Set();

    ids.forEach((variableId) => {
      const oldPhenotype = this.controlStore
        .getState()
        .getVariablePhenotype(variableId, phenotypeId);

      const result = this.changePhenotypeById(
        variableId,
        phenotype,
        false,
        force,
        phenotypeId
      );

      if (!isErr(result)) {
        successfulVars.push({
          varId: variableId,
          phenotypeValue: oldPhenotype ?? PHENOTYPE_STATUS.NotInPhenotype,
        });
        successfulVarIds.add(variableId);
      }
    });

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return this.changePhenotypeByIdBulkDifferentPhenotypes(
            successfulVars,
            true,
            phenotypeId
          );
        },
        redo: () => {
          return this.changePhenotypeByIdBulk(
            successfulVarIds,
            phenotype ?? PHENOTYPE_STATUS.NotInPhenotype,
            false,
            false
          );
        },
        onRedoSuccess:
          'Phenotype status successfully changed for multiple of variables.',
        onUndoSuccess:
          'Phenotype status successfully changed for multiple of variables.',
        onRedoFailErrorPrefix: 'Failed to reaply bulk phenotype status change.',
        onUndoFailErrorPrefix: 'Failed to undo bulk phenotype status change.',
      });
    }

    return ok(true);
  }

  public changePhenotypeById(
    id: number,
    phenotype: PhenotypeStatus,
    addIntoUndoRedo: boolean,
    force: boolean = false,
    phenotypeId?: number
  ) {
    if (!force && !this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    const oldPhenotype = this.controlStore
      .getState()
      .getVariablePhenotype(id, phenotypeId);

    this.controlStore.getState().setPhenotype(id, phenotype, phenotypeId);

    const newPhenotype = this.controlStore
      .getState()
      .getVariablePhenotype(id, phenotypeId);

    if (newPhenotype !== undefined) {
      this.runCallbacks(this.onPhenotypeChange, [[id, newPhenotype]]);
    }

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return this.changePhenotypeById(
            id,
            oldPhenotype ?? PHENOTYPE_STATUS.NotInPhenotype,
            false,
            false
          );
        },
        redo: () => {
          return this.changePhenotypeById(
            id,
            phenotype ?? PHENOTYPE_STATUS.NotInPhenotype,
            false,
            false
          );
        },
        onRedoSuccess:
          'Phenotype status successfully changed for the variable.',
        onUndoSuccess:
          'Phenotype status successfully changed for the variable.',
        onRedoFailErrorPrefix:
          'Failed to change phenotype status for the variable.',
        onUndoFailErrorPrefix:
          'Failed to change phenotype status for the variable.',
      });
    }

    return ok(true);
  }

  private changeControlEnabledByIdBulkDifferentControlEnabled(
    variables: Array<{
      varId: number;
      controlEnabledValue: boolean;
    }>,
    force: boolean = false
  ): Result<boolean> {
    let wasSuccesful = true;

    variables.forEach((variable) => {
      const result = this.changeControlEnabledById(
        variable.varId,
        variable.controlEnabledValue,
        false,
        force
      );

      if (isErr(result) || !result.value) {
        wasSuccesful = false;
      }
    });

    return wasSuccesful
      ? ok(true)
      : err(
          'Failed to change control enabled state for some of the variables.'
        );
  }

  public changeControlEnabledByIdBulk(
    ids: Set<number>,
    controlEnabled: boolean,
    addIntoUndoRedo: boolean,
    force: boolean = false
  ) {
    if (!force && !this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    const successfulVars: Array<{
      varId: number;
      controlEnabledValue: boolean;
    }> = new Array();

    const successfulVarIds: Set<number> = new Set();

    ids.forEach((variableId) => {
      const oldControlEnabled = this.controlStore
        .getState()
        .getVariableControlEnabled(variableId);

      const result = this.changeControlEnabledById(
        variableId,
        controlEnabled,
        false,
        force
      );

      if (!isErr(result)) {
        successfulVars.push({
          varId: variableId,
          controlEnabledValue: oldControlEnabled ?? true,
        });
        successfulVarIds.add(variableId);
      }
    });

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return this.changeControlEnabledByIdBulkDifferentControlEnabled(
            successfulVars,
            true
          );
        },
        redo: () => {
          return this.changeControlEnabledByIdBulk(
            successfulVarIds,
            controlEnabled ?? true,
            false,
            false
          );
        },
        onRedoSuccess:
          'Control-Enabled state successfully changed for multiple of variables.',
        onUndoSuccess:
          'Control-Enabled state successfully changed for multiple of variables.',
        onRedoFailErrorPrefix:
          'Failed to reaply bulk Control-Enabled status change.',
        onUndoFailErrorPrefix:
          'Failed to undo bulk Control-Enabled status change.',
      });
    }

    return ok(true);
  }

  public changeControlEnabledById(
    id: number,
    controlEnabled: boolean,
    addIntoUndoRedo: boolean,
    force: boolean = false
  ) {
    if (!force && !this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    this.controlStore.getState().setControlEnabled(id, controlEnabled);

    const newControlEnabled = this.controlStore
      .getState()
      .getVariableControlEnabled(id);

    if (newControlEnabled != undefined) {
      this.runCallbacks(this.onControlChange, [[id, newControlEnabled]]);
    }

    this.computationManager.Control.resetMaxSize();

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return this.changeControlEnabledById(
            id,
            !controlEnabled,
            false,
            false
          );
        },
        redo: () => {
          return this.changeControlEnabledById(
            id,
            controlEnabled,
            false,
            false
          );
        },
        onRedoSuccess:
          'Control-Enabled status successfully changed for the variable.',
        onUndoSuccess:
          'Control-Enabled status successfully changed for the variable.',
        onRedoFailErrorPrefix:
          'Control-Enabled to change phenotype status for the variable.',
        onUndoFailErrorPrefix:
          'Control-Enabled to change phenotype status for the variable.',
      });
    }

    return ok(true);
  }

  public removeControlInfo(id: number, force = false) {
    if (!force && !this.liveModel.modelCanBeModified('Control')) {
      return;
    }

    this.controlStore.getState().removeInfo(id);
  }

  // #endregion

  // #region --- Multiple Phenotypes Operations ---

  changeCurrentlyEditedPhenotype(id: number) {
    const result = this.controlStore.getState().switchPhenotype(id);

    if (result === undefined) {
      return err("Phenotype doesn't exist.");
    }

    this.runCallbacks(this.onPhenotypeChange);

    return ok(result);
  }

  createNewPhenotype(
    addIntoUndoRedo: boolean,
    phenotypeName?: string,
    phenotypeId?: number,
    force = false
  ) {
    if (!force && !this.liveModel.modelCanBeModified('Control')) {
      return ok(undefined);
    }

    const result = this.controlStore
      .getState()
      .createPhenotype(phenotypeName, phenotypeId);

    if (isErr(result)) {
      return result;
    }

    const phenName = this.controlStore.getState().phenotypes[result.value].name;

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return this.removePhenotype(result.value, false);
        },
        redo: () => {
          const createdPhen = this.createNewPhenotype(
            false,
            phenName,
            result.value,
            false
          );

          return isErr(createdPhen)
            ? createdPhen
            : ok(createdPhen.value != undefined);
        },
        onRedoSuccess: 'Phenotype successfully created.',
        onUndoSuccess: 'Phenotype successfully removed.',
        onRedoFailErrorPrefix: 'Failed to create phenotype.',
        onUndoFailErrorPrefix: 'Failed to remove phenotype.',
      });
    }

    this.runCallbacks(this.onPhenotypeChange);

    return ok(result.value);
  }

  renamePhenotype(id: number, newName: string, addIntoUndoRedo: boolean) {
    if (!this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    const oldName = this.controlStore.getState().phenotypes[id].name;

    if (oldName === undefined) {
      return err("Phenotype with this Id doesn't exist.");
    }

    let undoFunction = () => {
      const renRes = this.controlStore.getState().renamePhenotype(id, oldName);

      return isErr(renRes) ? renRes : ok(true);
    };
    let redoFunction = () => {
      const renRes = this.controlStore.getState().renamePhenotype(id, newName);

      return isErr(renRes) ? renRes : ok(true);
    };

    if (id === -1) {
      const createdPhenotype = this.controlStore
        .getState()
        .createPhenotype(newName);

      if (isErr(createdPhenotype)) {
        return err('Failed to create phenotype with new name. ');
      }

      const shiftResult = this.controlStore
        .getState()
        .shiftPhenotype(id, createdPhenotype.value);

      if (isErr(shiftResult)) {
        this.controlStore.getState().removePhenotype(createdPhenotype.value);
        return err(
          `Failed to shift default phenotype into newly created phenotype.`
        );
      }

      this.messageServ.showSuccess(
        'Cannot rename default phenotype => Created new phenotype containing variables of default phenotype.'
      );

      undoFunction = () => {
        const shiftRes = this.controlStore
          .getState()
          .shiftPhenotype(createdPhenotype.value, id);

        if (isErr(shiftRes)) {
          return shiftRes;
        }

        return this.removePhenotype(createdPhenotype.value, false);
      };
      redoFunction = () => {
        const createRes = this.controlStore
          .getState()
          .createPhenotype(newName, createdPhenotype.value);

        if (isErr(createRes)) {
          return createRes;
        }

        if (createRes.value === undefined) {
          return ok(false);
        }

        return this.controlStore
          .getState()
          .shiftPhenotype(id, createdPhenotype.value);
      };
    } else {
      const result = this.controlStore.getState().renamePhenotype(id, newName);

      if (isErr(result)) {
        return result;
      }
    }

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return undoFunction();
        },
        redo: () => {
          return redoFunction();
        },
        onRedoSuccess: 'Phenotype successfully renamed.',
        onUndoSuccess: 'Phenotype name successfully restored.',
        onRedoFailErrorPrefix: 'Failed to rename phenotype.',
        onUndoFailErrorPrefix: 'Failed to restore phenotype name.',
      });
    }

    return ok(true);
  }

  removePhenotype(id: number, addIntoUndoRedo: boolean) {
    if (!this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    const phenotypeSave = this.controlStore.getState().phenotypes[id];

    if (!phenotypeSave) {
      return err("Phenotype with this Id doesn't exist.");
    }

    const result = this.controlStore.getState().removePhenotype(id);

    if (isErr(result)) {
      return result;
    }

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          const createRes = this.controlStore
            .getState()
            .createPhenotype(phenotypeSave.name, id, phenotypeSave.variables);

          return isErr(createRes)
            ? createRes
            : ok(createRes.value != undefined);
        },
        redo: () => {
          return this.removePhenotype(id, false);
        },
        onRedoSuccess: 'Phenotype successfully removed.',
        onUndoSuccess: 'Phenotype successfully restored.',
        onRedoFailErrorPrefix:
          'An error occurred while removing the phenotype.',
        onUndoFailErrorPrefix:
          'An error occurred while restoring the phenotype.',
      });
    }

    return ok(true);
  }

  // TODO - rewrite this function when multiple phenotypes in computation are allowed
  includePhenotypeInComp(id: number, addIntoUndoRedo: boolean) {
    if (!this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    const result = this.controlStore.getState().includePhenotypeInComp(id);

    if (isErr(result)) {
      return result;
    }

    const oldPhenotypeIds: number[] = [];

    this.controlStore
      .getState()
      .phenotypesUsedInComputation.forEach((phenId) => {
        if (id != phenId) {
          oldPhenotypeIds.push(phenId);
          this.removePhenotypeFromComp(phenId, false);
        }
      });

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          oldPhenotypeIds.forEach((phenId) =>
            this.includePhenotypeInComp(phenId, false)
          );

          return this.removePhenotypeFromComp(id, false);
        },
        redo: () => {
          return this.includePhenotypeInComp(id, false);
        },
        onRedoSuccess: 'Phenotype successfully allowed for computations.',
        onUndoSuccess: 'Phenotype successfully forbidden in computations.',
        onRedoFailErrorPrefix: 'Failed to allow phenotype for computations',
        onUndoFailErrorPrefix: 'Failed to forbid phenotype for computations',
      });
    }

    return ok(true);
  }

  removePhenotypeFromComp(id: number, addIntoUndoRedo: boolean) {
    if (!this.liveModel.modelCanBeModified('Control')) {
      return ok(false);
    }

    if (this.controlStore.getState().phenotypesUsedInComputation.size < 2) {
      return err('At least one phenotype must be included for computations.');
    }

    const result = this.controlStore.getState().removePhenotypeFromComp(id);

    if (isErr(result)) {
      return result;
    }

    if (addIntoUndoRedo) {
      this.modelUndoRedoStore.getState().addOperation({
        undo: () => {
          return this.includePhenotypeInComp(id, false);
        },
        redo: () => {
          return this.removePhenotypeFromComp(id, false);
        },
        onRedoSuccess: 'Phenotype successfully forbidden in computations.',
        onUndoSuccess: 'Phenotype successfully allowed for computations.',
        onRedoFailErrorPrefix: 'Failed to forbid phenotype for computations',
        onUndoFailErrorPrefix: 'Failed to allow phenotype for computations',
      });
    }

    return ok(true);
  }

  // #endregion

  // #region --- Get Formated Control Info ---

  public getPhenotypeControlEnabledVars() {
    const variables = this.variablesStore.getState().getAllVariables();

    const phenotypeVarsObj: PhenotypeVars = {};
    const controlEnabledVarsList: ControlEnabledVars = [];

    variables.forEach((variable) => {
      const phenotype = this.controlStore
        .getState()
        .getVariablePhenotype(variable.id);
      const controlEnabled = this.controlStore
        .getState()
        .getVariableControlEnabled(variable.id);
      if (
        phenotype !== PHENOTYPE_STATUS.NotInPhenotype &&
        phenotype !== undefined
      )
        phenotypeVarsObj[variable.name ?? 'Unknown'] = phenotype;
      if (controlEnabled)
        controlEnabledVarsList.push(variable.name ?? 'Unknown');
    });

    return {
      phenotypeVars: phenotypeVarsObj,
      controlEnabledVars: controlEnabledVarsList.sort(),
    };
  }

  // #endregion
}

export default ControlLM;
