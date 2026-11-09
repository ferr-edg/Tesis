import { useAnalysis } from '../context/AnalysisContext.jsx'

export function useTransactions() {
  const { rows, summary, source } = useAnalysis()
  return { rows, summary, source }
}
