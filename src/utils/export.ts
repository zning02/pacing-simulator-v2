import type { Campaign, DailyBudget, SimulationPlan, RiskAlert, PacingData } from '../types'
import { formatCurrency, formatDate } from './format'

export function exportToJson(data: unknown, filename: string): void {
  const jsonStr = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonStr], { type: 'application/json' })
  downloadBlob(blob, `${filename}.json`)
}

export function exportToCsv(data: Record<string, unknown>[], filename: string): void {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header]
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`
        }
        return String(value)
      }).join(',')
    )
  ]

  const csvStr = csvRows.join('\n')
  const blob = new Blob([csvStr], { type: 'text/csv' })
  downloadBlob(blob, `${filename}.csv`)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportCampaignReport(
  campaign: Campaign,
  pacingData: PacingData,
  _dailyBudgets: DailyBudget[],
  riskAlerts: RiskAlert[]
): void {
  const report = {
    活动名称: campaign.name,
    活动目标: campaign.objective,
    投放周期: `${campaign.startDate} 至 ${campaign.endDate}`,
    总预算: formatCurrency(campaign.totalBudget),
    日预算: formatCurrency(campaign.dailyBudget),
    当前状态: campaign.status,
    节奏偏差: `${(pacingData.deviation * 100).toFixed(1)}%`,
    剩余天数: pacingData.remainingDays,
    剩余预算: formatCurrency(pacingData.remainingBudget),
    预计超耗: formatCurrency(pacingData.projectedOverspend),
    预计省耗: formatCurrency(pacingData.projectedUnderSpend),
    风险提示: riskAlerts.map(a => `${a.type}: ${a.message}`).join('; ')
  }

  exportToJson(report, `活动报告_${campaign.name}_${formatDate(new Date().toISOString())}`)
}

export function exportSimulationPlan(plan: SimulationPlan): void {
  const exportData = {
    方案名称: plan.name,
    方案描述: plan.description,
    状态: plan.status,
    创建时间: plan.createdAt,
    总预算变更: formatCurrency(plan.totalBudgetChange),
    预计CPA变化: `${plan.expectedCpaChange.toFixed(1)}%`,
    预算变更明细: plan.budgetChanges.map(bc => ({
      日期: bc.date,
      原预算: formatCurrency(bc.originalBudget),
      新预算: formatCurrency(bc.newBudget),
      变更金额: formatCurrency(bc.changeAmount),
      变更类型: bc.changeType
    }))
  }

  exportToJson(exportData, `模拟方案_${plan.name}_${formatDate(new Date().toISOString())}`)
}

export function exportDailyBudgetReport(
  campaign: Campaign,
  dailyBudgets: DailyBudget[]
): void {
  const data = dailyBudgets.map(b => ({
    日期: b.date,
    预算: b.budget,
    已消耗: b.spent,
    消耗率: `${((b.spent / b.budget) * 100).toFixed(1)}%`,
    曝光: b.impressions,
    点击: b.clicks,
    转化: b.conversions,
    CPA: b.conversions > 0 ? (b.spent / b.conversions).toFixed(2) : '0'
  }))

  exportToCsv(data, `日报表_${campaign.name}_${formatDate(new Date().toISOString())}`)
}
