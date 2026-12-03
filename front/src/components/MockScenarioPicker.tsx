import {
  MOCK_SCENARIO_LABEL,
  setMockScenario,
  type MockScenario,
} from '../api/mockIdentifyBreed'

/** Só aparece com VITE_MOCK_PREDICT=true: escolhe o que a análise simulada vai responder. */
export function MockScenarioPicker() {
  return (
    <div className="mock-picker">
      <label htmlFor="mock-scenario">Reconhecimento simulado:</label>
      <select
        id="mock-scenario"
        defaultValue="dog"
        onChange={(event) => setMockScenario(event.target.value as MockScenario)}
      >
        {Object.entries(MOCK_SCENARIO_LABEL).map(([scenario, label]) => (
          <option key={scenario} value={scenario}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}
