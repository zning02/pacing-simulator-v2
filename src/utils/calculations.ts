import type { Campaign, DailyBudget, ThresholdRule, PacingData, RiskAlert, BudgetChange } from '../types'

export function calculatePacing(
  campaign: Campaign,
  dailyBudgets: DailyBudget[],
  currentDate: string
): PacingData {
  const campaignDailyBudgets = dailyBudgets
    .filter(b => b.campaignId === campaign.id)
    .sort((a, b) => a.date.localeCompare(b.date))

  const startDate = new Date(campaign.startDate)
  const endDate = new Date(campaign.endDate)
  const today = new Date(currentDate)
  
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
  const daysPassed = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
  const remainingDays = Math.max(0, totalDays - daysPassed)

  const actualSpent = campaignDailyBudgets.reduce((sum, b) => sum + b.spent, 0)

  const remainingBudget = campaign.totalBudget - actualSpent
  const idealPacing = daysPassed / totalDays
  const actualPacing = actualSpent / campaign.totalBudget
  const deviation = actualPacing - idealPacing

  const projectedOverspend = deviation > 0 
    ? (deviation * campaign.totalBudget * (remainingDays / daysPassed))
    : 0
  const projectedUnderSpend = deviation < 0 
    ? (Math.abs(deviation) * campaign.totalBudget * (remainingDays / daysPassed))
    : 0

  return {
    idealPacing,
    actualPacing,
    deviation,
    remainingDays,
    remainingBudget,
    projectedOverspend: Math.max(0, projectedOverspend),
    projectedUnderSpend: Math.max(0, projectedUnderSpend)
  }
}

export function validateDailyBudget(budget: DailyBudget): { valid: boolean; error?: string } {
  if (budget.budget < budget.spent) {
    return {
      valid: false,
      error: `日预算 ${budget.budget} 不能小于当天已消耗金额 ${budget.spent}`
    }
  }
  return { valid: true }
}

export function checkOverSpendRisk(pacingData: PacingData): boolean {
  return pacingData.remainingBudget < 0
}

export function checkCpaThreshold(
  currentCpa: number,
  targetCpa: number,
  threshold: number = 1.2
): { exceeded: boolean; percentage: number } {
  const percentage = currentCpa / targetCpa
  return {
    exceeded: percentage > threshold,
    percentage
  }
}

export function calculateBudgetRecommendation(
  pacingData: PacingData,
  currentCpa: number,
  targetCpa: number,
  rule: ThresholdRule
): { recommended: number; reason: string } {
  const cpaCheck = checkCpaThreshold(currentCpa, targetCpa, 1.2)
  
  if (cpaCheck.exceeded) {
    return {
      recommended: -Math.abs(pacingData.remainingBudget * 0.1),
      reason: `CPA 超过目标值 ${((cpaCheck.percentage - 1) * 100).toFixed(0)}%，建议降低预算`
    }
  }

  if (pacingData.deviation > rule.fastThreshold - 1) {
    return {
      recommended: -Math.abs(pacingData.remainingBudget * 0.15),
      reason: '消耗过快，建议降低预算以控制节奏'
    }
  }

  if (pacingData.deviation < -(1 - rule.slowThreshold)) {
    return {
      recommended: Math.abs(pacingData.remainingBudget * 0.1),
      reason: '消耗过慢，可适当增加预算'
    }
  }

  return {
    recommended: 0,
    reason: '当前节奏良好，无需调整'
  }
}

export function validateBudgetRedistribution(
  originalBudget: number,
  changes: BudgetChange[]
): { valid: boolean; error: string | undefined; totalChange: number } {
  const totalChange = changes.reduce((sum, c) => sum + c.changeAmount, 0)
  
  if (totalChange < 0 && Math.abs(totalChange) > originalBudget * 0.5) {
    return {
      valid: false,
      totalChange,
      error: '预算减少超过原预算的50%，请说明原因'
    }
  }

  return {
    valid: true,
    totalChange,
    error: undefined
  }
}

export function simulateFutureSpending(
  campaign: Campaign,
  dailyBudgets: DailyBudget[],
  budgetChanges: BudgetChange[],
  days: number = 7
): { date: string; projectedSpend: number; projectedConversions: number }[] {
  const results: { date: string; projectedSpend: number; projectedConversions: number }[] = []
  const today = new Date()
  const historicalBudgets = dailyBudgets.filter(b => b.campaignId === campaign.id)
  
  const avgCpa = historicalBudgets.length > 0
    ? historicalBudgets.reduce((sum, b) => sum + (b.spent / Math.max(1, b.conversions)), 0) / historicalBudgets.length
    : campaign.totalBudget / 100

  for (let i = 1; i <= days; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() + i)
    const dateStr = date.toISOString().split('T')[0]
    
    const change = budgetChanges.find(c => c.date === dateStr)
    const dailyBudget = change ? change.newBudget : campaign.dailyBudget
    
    const spendingRate = 0.9 + Math.random() * 0.2
    const projectedSpend = Math.min(dailyBudget, dailyBudget * spendingRate)
    const projectedConversions = Math.floor(projectedSpend / avgCpa)

    results.push({
      date: dateStr,
      projectedSpend,
      projectedConversions
    })
  }

  return results
}

export function calculateCpaDeviation(currentCpa: number, targetCpa: number): number {
  return ((currentCpa - targetCpa) / targetCpa) * 100
}

export function generateRiskAlerts(
  campaign: Campaign,
  pacingData: PacingData,
  currentCpa: number,
  rule: ThresholdRule
): RiskAlert[] {
  const alerts: RiskAlert[] = []
  const today = new Date().toISOString().split('T')[0]

  if (pacingData.remainingBudget < 0) {
    alerts.push({
      id: `alert_${campaign.id}_overspend_${Date.now()}`,
      campaignId: campaign.id,
      type: '超耗',
      level: '高',
      message: `剩余预算为负数 ${pacingData.remainingBudget.toFixed(2)} 元，已超耗`,
      suggestion: '建议立即暂停活动或追加预算',
      createdAt: today,
      acknowledged: false
    })
  }

  if (pacingData.deviation > rule.fastThreshold - 1) {
    alerts.push({
      id: `alert_${campaign.id}_fast_${Date.now()}`,
      campaignId: campaign.id,
      type: '过快',
      level: '中',
      message: `当前消耗速度为理想节奏的 ${((1 + pacingData.deviation) * 100).toFixed(0)}%`,
      suggestion: '建议降低日预算或等待自然消耗',
      createdAt: today,
      acknowledged: false
    })
  }

  if (pacingData.deviation < -(1 - rule.slowThreshold)) {
    alerts.push({
      id: `alert_${campaign.id}_slow_${Date.now()}`,
      campaignId: campaign.id,
      type: '过慢',
      level: '低',
      message: `当前消耗速度为理想节奏的 ${((1 + pacingData.deviation) * 100).toFixed(0)}%`,
      suggestion: '可适当提高出价或增加预算',
      createdAt: today,
      acknowledged: false
    })
  }

  const cpaDeviation = calculateCpaDeviation(currentCpa, rule.cpaTarget)
  if (cpaDeviation > 20) {
    alerts.push({
      id: `alert_${campaign.id}_cpa_${Date.now()}`,
      campaignId: campaign.id,
      type: 'CPA过高',
      level: cpaDeviation > 50 ? '高' : '中',
      message: `CPA 为 ${currentCpa.toFixed(2)} 元，超过目标值 ${cpaDeviation.toFixed(0)}%`,
      suggestion: '建议降低出价或优化投放策略',
      createdAt: today,
      acknowledged: false
    })
  }

  return alerts
}
