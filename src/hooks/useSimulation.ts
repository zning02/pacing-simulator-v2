import { ref, computed } from 'vue'
import type { SimulationPlan, BudgetChange, DailyProjection } from '../types'
import { simulateFutureSpending } from '../utils/calculations'
import { generateId } from '../utils/format'

export function useSimulation(campaignId: () => string | null, dailyBudgets: () => any[], dailyBudget: () => number) {
  const planName = ref('')
  const planDescription = ref('')
  const budgetChanges = ref<BudgetChange[]>([])
  const simulationDays = ref(7)
  
  const projectedData = computed((): DailyProjection[] => {
    const campaignIdValue = campaignId()
    if (!campaignIdValue) return []
    
    return simulateFutureSpending(
      { id: campaignIdValue, dailyBudget: dailyBudget(), totalBudget: dailyBudget() * 30, startDate: '', endDate: '', name: '', objective: '', status: '', createdAt: '', updatedAt: '' } as any,
      dailyBudgets(),
      budgetChanges.value,
      simulationDays.value
    ).map(p => ({
      date: p.date,
      projectedSpend: p.projectedSpend,
      projectedConversions: p.projectedConversions,
      projectedCpa: p.projectedConversions > 0 ? p.projectedSpend / p.projectedConversions : 0,
      pacing: p.projectedSpend / dailyBudget()
    }))
  })
  
  const totalProjectedSpend = computed(() => {
    return projectedData.value.reduce((sum, p) => sum + p.projectedSpend, 0)
  })
  
  const totalProjectedConversions = computed(() => {
    return projectedData.value.reduce((sum, p) => sum + p.projectedConversions, 0)
  })
  
  const averageProjectedCpa = computed(() => {
    if (totalProjectedConversions.value === 0) return 0
    return totalProjectedSpend.value / totalProjectedConversions.value
  })
  
  const totalBudgetChange = computed(() => {
    return budgetChanges.value.reduce((sum, b) => sum + b.changeAmount, 0)
  })
  
  function addDate(date: string) {
    const existing = budgetChanges.value.find(b => b.date === date)
    if (existing) return
    
    budgetChanges.value.push({
      date,
      originalBudget: dailyBudget(),
      newBudget: dailyBudget(),
      changeAmount: 0,
      changeType: '保持'
    })
  }
  
  function removeDate(date: string) {
    budgetChanges.value = budgetChanges.value.filter(b => b.date !== date)
  }
  
  function updateBudget(date: string, newBudget: number) {
    const change = budgetChanges.value.find(b => b.date === date)
    if (change) {
      change.newBudget = newBudget
      change.changeAmount = newBudget - change.originalBudget
      change.changeType = change.changeAmount > 0 ? '增加' : change.changeAmount < 0 ? '减少' : '保持'
    }
  }
  
  function reset() {
    planName.value = ''
    planDescription.value = ''
    budgetChanges.value = []
    simulationDays.value = 7
  }
  
  function createPlan(): SimulationPlan {
    return {
      id: generateId('plan'),
      name: planName.value,
      description: planDescription.value,
      budgetChanges: [...budgetChanges.value],
      createdAt: new Date().toISOString(),
      status: '草稿',
      totalBudgetChange: totalBudgetChange.value,
      expectedCpaChange: 0
    }
  }
  
  return {
    planName,
    planDescription,
    budgetChanges,
    simulationDays,
    projectedData,
    totalProjectedSpend,
    totalProjectedConversions,
    averageProjectedCpa,
    totalBudgetChange,
    addDate,
    removeDate,
    updateBudget,
    reset,
    createPlan
  }
}
