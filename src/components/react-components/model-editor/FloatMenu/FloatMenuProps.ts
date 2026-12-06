import type { EditorFloatMenuInt } from '../../../../services/global/StringProvider/ModelEditorPageStrings/OtherStrings/EditorFloatMenu/EditorFloatMenuInt';
import type { ModelEditorInt } from '../../../../services/model-editor/ModelEditor/ModelEditorInt';
import type { RegulationsStatus } from '../../../../stores/LiveModel/RegulationsStore/RegulationsStatus';
import type { ModelEditorStatus } from '../../../../stores/ModelEditor/ModelEditorStatus';
import type { ZustandStore } from '../../../../stores/ZustandStoreType';

export type FloatMenuProps = {
  modelEditorServ: ModelEditorInt;
  floatMenuStringsServ: EditorFloatMenuInt;

  modelEditorStatusStore: ZustandStore<ModelEditorStatus>;
  regulationsStore: ZustandStore<RegulationsStatus>;
};
