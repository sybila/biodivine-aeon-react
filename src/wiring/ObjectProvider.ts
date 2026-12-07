import { Loading } from '../components/lit-components/loading-wrapper';
import { Message } from '../components/lit-components/message-wrapper';
import AttractorBifurcationExplorerServicesProvider from './AttractorBifurcationExplorerServicesProvider/AttractorBifurcationExplorerServicesProvider';
import type { AttractorBifurcationExplorerServicesProviderInt } from './AttractorBifurcationExplorerServicesProvider/AttractorBifurcationExplorerServicesProviderInt';
import AttractorVisualizerServicesProvider from './AttractorVisualizerServicesProvider/AttractorVisualizerServicesProvider';
import type { AttractorVisualizerServicesProviderInt } from './AttractorVisualizerServicesProvider/AttractorVisualizerServicesProviderInt';
import ControlPerturbationsTableServicesProvider from './ControlPerturbationsTableServicesProvider/ControlPerturbationsTableServicesProvider';
import type { ControlPerturbationsTableServicesProviderInt } from './ControlPerturbationsTableServicesProvider/ControlPerturbationsTableServicesProviderInt';
import GlobalServicesProvider from './GlobalServicesProvider/GlobalServicesProvider';
import type { GlobalServicesProviderInt } from './GlobalServicesProvider/GlobalServicesProviderInt';
import ModelEditorServicesProvider from './ModelEditorServicesProvider/ModelEditorServicesProvider';
import type { ModelEditorServicesProviderInt } from './ModelEditorServicesProvider/ModelEditorServicesProviderInt';
import type { ObjectProviderInt } from './ObjectProviderInt';
import StoresProvider from './StoresProvider/StoresProvider';
import type { StoresProviderInt } from './StoresProvider/StoresProviderInt';
import TrapSpaceSuccessionDiagramServicesProvider from './TrapSpaceSuccessionDiagramServicesProvider/TrapSpaceSuccessionDiagramServicesProvider';
import type { TrapSpaceSuccessionDiagramServicesProviderInt } from './TrapSpaceSuccessionDiagramServicesProvider/TrapSpaceSuccessionDiagramServicesProviderInt';
import UtilitiesServiceProvider from './UtilitiesServiceProvider/UtilitiesServiceProvider';
import type { UtilitiesServiceProviderInt } from './UtilitiesServiceProvider/UtilitiesServiceProviderInt';

class ObjectProviderClass implements ObjectProviderInt {
  public ModelEditorServicesProvider: ModelEditorServicesProviderInt;
  public AttractorVisualizerServicesProvider: AttractorVisualizerServicesProviderInt;
  public AttractorBifurcationExplorerServicesProvider: AttractorBifurcationExplorerServicesProviderInt;
  public ControlPerturbationsTableServicesProvider: ControlPerturbationsTableServicesProviderInt;
  public TrapSpaceSuccessionDiagramnServicesProvider: TrapSpaceSuccessionDiagramServicesProviderInt;

  public GlobalServicesProvider: GlobalServicesProviderInt;
  public UtilitiesServiceProvider: UtilitiesServiceProviderInt;

  public StoresProvider: StoresProviderInt;

  constructor() {
    this.UtilitiesServiceProvider = new UtilitiesServiceProvider();
    this.StoresProvider = new StoresProvider();
    this.GlobalServicesProvider = new GlobalServicesProvider(
      this.UtilitiesServiceProvider,
      this.StoresProvider,
      (message: string, duration?: number, floodDuration?: number) =>
        Message.showSuccess(message, duration, floodDuration),
      (message: string, duration?: number, floodDuration?: number) =>
        Message.showInfo(message, duration, floodDuration),
      (message: string, duration?: number, floodDuration?: number) =>
        Message.showError(message, duration, floodDuration),
      () => Loading.startLoading(),
      () => Loading.endLoading()
    );

    this.ModelEditorServicesProvider = new ModelEditorServicesProvider(
      this.GlobalServicesProvider.liveModelServ,
      this.GlobalServicesProvider.stringProviderServ,
      this.GlobalServicesProvider.messageServ,
      this.UtilitiesServiceProvider.searchAndFilterHelpersServ,
      this.StoresProvider
    );
    this.AttractorVisualizerServicesProvider =
      new AttractorVisualizerServicesProvider(
        this.GlobalServicesProvider.computationManagerServ,
        this.GlobalServicesProvider.messageServ,
        this.StoresProvider
      );
    this.AttractorBifurcationExplorerServicesProvider =
      new AttractorBifurcationExplorerServicesProvider(
        this.GlobalServicesProvider.computationManagerServ,
        this.GlobalServicesProvider.messageServ,
        this.AttractorVisualizerServicesProvider.attractorVisualizerServ,
        this.UtilitiesServiceProvider.behaviorClassOperationsServ,
        this.StoresProvider
      );
    this.ControlPerturbationsTableServicesProvider =
      new ControlPerturbationsTableServicesProvider(
        this.StoresProvider.controlPerturbationTableStatusStore,
        this.StoresProvider.perturbationFiltersSortStore
      );
    this.TrapSpaceSuccessionDiagramnServicesProvider =
      new TrapSpaceSuccessionDiagramServicesProvider(
        this.StoresProvider,
        this.GlobalServicesProvider,
        this.UtilitiesServiceProvider.dataFormatersServ
      );

    this.GlobalServicesProvider.initializeShortcutManager(
      this.ModelEditorServicesProvider.modelEditorServ,
      this.AttractorBifurcationExplorerServicesProvider
        .attractorBifurcationExplorerServ,
      this.AttractorVisualizerServicesProvider.attractorVisualizerServ,
      this.ControlPerturbationsTableServicesProvider
        .controlPerturbationsTableServ,
      this.StoresProvider.modelEditorStatusStore,
      this.StoresProvider.modelUndoRedoStore
    );

    this.StoresProvider.initializeUndoRedoStore(
      this.GlobalServicesProvider.messageServ
    );

    this.runOnStartup();
    this.setupLiveModelCallbacks();
  }

  /** Runs functions which should run right after the startup of the application. */
  private runOnStartup() {
    /** Attempt to establish a connection to the compute engine on application startup. */
    this.GlobalServicesProvider.computationManagerServ.tryToConnect();
  }

  /** Adds callbacks for operations in the Live Model service */
  private setupLiveModelCallbacks() {
    /** Clear model editor undo/redo store on import. */
    this.GlobalServicesProvider.liveModelServ.Import.addOnImportCallback(() =>
      this.StoresProvider.modelUndoRedoStore.getState().clear()
    );
  }
}

const ObjectProvider = new ObjectProviderClass();

export default ObjectProvider;
