/** File not in use - structure evolved to become Journal/Display */
/** Updated file names from 'Display<comp>' to '<comp>Shape' */
import DisplayEntry from './DisplayEntry'
import DisplayMissing from './DisplayMissing'
import DisplayListOption from './DisplayListOption'
import { WizardStateEnum } from '../../types/enums'

const RenderWizard = () =>
  /**
   * loading
   * wizard
   * entryDate
   * entry
   * setEntry
   * handleMissingEntry
   * adjacentLists
   * setWizard
   * handleCreateEntry
   */
  {
    if (loading) {
      return <div className='loading'>Loading...</div>
    }

    switch (wizard) {
      case WizardStateEnum.SHOW_ENTRY:
        return (
          <DisplayEntry
            inputDate={entryDate}
            entry={entry}
            wizard={wizard}
            setEntry={setEntry}
          />
        )

      case WizardStateEnum.MISSING_ENTRY:
        return (
          <DisplayMissing
            inputDate={entryDate}
            handler={handleMissingEntry}
            wizard={wizard}
          />
        )

      case WizardStateEnum.LIST_OPTIONS:
        return adjacentLists ? (
          <DisplayListOption
            inputDate={entryDate}
            candidates={adjacentLists}
            wizard={wizard}
            setWizard={setWizard}
            onCreateEntry={handleCreateEntry}
          />
        ) : null

      default:
        return null
    }
  }

export default RenderWizard
