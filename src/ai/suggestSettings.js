// Task 08 · which local engine the project assistant uses.
// 'lexicon'  = src/ai/projectSuggest.js (kamin-project-suggest-lexicon-v1), the current default
// 'improved' = src/ai/projectSuggestImproved.js (kamin-project-suggest-improved-v1)
// The default stays 'lexicon' until the supervisor has reviewed
// eval/project-suggest/results/<date>-comparison.md. Both engines are local; neither downloads a model.
import { suggestCapabilities as lexiconSuggest } from './projectSuggest.js'

export const PROJECT_SUGGEST_METHOD = 'lexicon'

export function suggestForProject(description, method = PROJECT_SUGGEST_METHOD) {
  if (method === 'improved') return import('./projectSuggestImproved.js').then(m => m.suggestCapabilities(description))
  return Promise.resolve(lexiconSuggest(description))
}
