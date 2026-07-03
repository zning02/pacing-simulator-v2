import type { Campaign, DailyBudget, ConsumptionPoint, SimulationPlan, ThresholdRule, ConversionCost, RiskAlert } from '../types'
import { seedData } from '../data/seed'

const STORAGE_KEYS = {
  campaigns: 'pacing_campaigns',
  dailyBudgets: 'pacing_daily_budgets',
  consumptionPoints: 'pacing_consumption_points',
  simulationPlans: 'pacing_simulation_plans',
  thresholdRules: 'pacing_threshold_rules',
  conversionCosts: 'pacing_conversion_costs',
  riskAlerts: 'pacing_risk_alerts'
}

function getStorageKey(key: string): string {
  return STORAGE_KEYS[key as keyof typeof STORAGE_KEYS] || key
}

export function loadFromStorage<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(getStorageKey(key))
    if (data) {
      return JSON.parse(data)
    }
  } catch (e) {
    console.error(`Error loading ${key} from storage:`, e)
  }
  return []
}

export function saveToStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(getStorageKey(key), JSON.stringify(data))
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e)
  }
}

export function initializeData(): void {
  saveToStorage('campaigns', seedData.campaigns)
  saveToStorage('dailyBudgets', seedData.dailyBudgets)
  saveToStorage('consumptionPoints', seedData.consumptionPoints)
  saveToStorage('simulationPlans', seedData.simulationPlans)
  saveToStorage('thresholdRules', seedData.thresholdRules)
  saveToStorage('conversionCosts', seedData.conversionCosts)
  saveToStorage('riskAlerts', seedData.riskAlerts)
}

export function resetSeedData(): void {
  initializeData()
  window.location.reload()
}

export function isDataInitialized(): boolean {
  return localStorage.getItem(getStorageKey('campaigns')) !== null
}

export const campaignService = {
  getAll: (): Campaign[] => loadFromStorage<Campaign>('campaigns'),
  
  getById: (id: string): Campaign | undefined => {
    const campaigns = loadFromStorage<Campaign>('campaigns')
    return campaigns.find(c => c.id === id)
  },
  
  save: (campaign: Campaign): void => {
    const campaigns = loadFromStorage<Campaign>('campaigns')
    const index = campaigns.findIndex(c => c.id === campaign.id)
    if (index >= 0) {
      campaigns[index] = campaign
    } else {
      campaigns.push(campaign)
    }
    saveToStorage('campaigns', campaigns)
  },
  
  delete: (id: string): void => {
    const campaigns = loadFromStorage<Campaign>('campaigns')
    const filtered = campaigns.filter(c => c.id !== id)
    saveToStorage('campaigns', filtered)
  }
}

export const dailyBudgetService = {
  getAll: (): DailyBudget[] => loadFromStorage<DailyBudget>('dailyBudgets'),
  
  getByCampaignId: (campaignId: string): DailyBudget[] => {
    const budgets = loadFromStorage<DailyBudget>('dailyBudgets')
    return budgets.filter(b => b.campaignId === campaignId)
  },
  
  getByDate: (date: string): DailyBudget[] => {
    const budgets = loadFromStorage<DailyBudget>('dailyBudgets')
    return budgets.filter(b => b.date === date)
  },
  
  save: (budget: DailyBudget): void => {
    const budgets = loadFromStorage<DailyBudget>('dailyBudgets')
    const index = budgets.findIndex(b => b.id === budget.id)
    if (index >= 0) {
      budgets[index] = budget
    } else {
      budgets.push(budget)
    }
    saveToStorage('dailyBudgets', budgets)
  },
  
  delete: (id: string): void => {
    const budgets = loadFromStorage<DailyBudget>('dailyBudgets')
    const filtered = budgets.filter(b => b.id !== id)
    saveToStorage('dailyBudgets', filtered)
  }
}

export const consumptionPointService = {
  getAll: (): ConsumptionPoint[] => loadFromStorage<ConsumptionPoint>('consumptionPoints'),
  
  getByCampaignId: (campaignId: string): ConsumptionPoint[] => {
    const points = loadFromStorage<ConsumptionPoint>('consumptionPoints')
    return points.filter(p => p.campaignId === campaignId)
  },
  
  save: (point: ConsumptionPoint): void => {
    const points = loadFromStorage<ConsumptionPoint>('consumptionPoints')
    const index = points.findIndex(p => p.id === point.id)
    if (index >= 0) {
      points[index] = point
    } else {
      points.push(point)
    }
    saveToStorage('consumptionPoints', points)
  },
  
  delete: (id: string): void => {
    const points = loadFromStorage<ConsumptionPoint>('consumptionPoints')
    const filtered = points.filter(p => p.id !== id)
    saveToStorage('consumptionPoints', filtered)
  }
}

export const simulationPlanService = {
  getAll: (): SimulationPlan[] => loadFromStorage<SimulationPlan>('simulationPlans'),
  
  getById: (id: string): SimulationPlan | undefined => {
    const plans = loadFromStorage<SimulationPlan>('simulationPlans')
    return plans.find(p => p.id === id)
  },
  
  getByCampaignId: (_campaignId: string): SimulationPlan[] => {
    const plans = loadFromStorage<SimulationPlan>('simulationPlans')
    return plans.filter(p => p.budgetChanges.some(_bc => true))
  },
  
  save: (plan: SimulationPlan): void => {
    const plans = loadFromStorage<SimulationPlan>('simulationPlans')
    const index = plans.findIndex(p => p.id === plan.id)
    if (index >= 0) {
      plans[index] = plan
    } else {
      plans.push(plan)
    }
    saveToStorage('simulationPlans', plans)
  },
  
  delete: (id: string): void => {
    const plans = loadFromStorage<SimulationPlan>('simulationPlans')
    const filtered = plans.filter(p => p.id !== id)
    saveToStorage('simulationPlans', filtered)
  },
  
  updateStatus: (id: string, status: SimulationPlan['status']): void => {
    const plans = loadFromStorage<SimulationPlan>('simulationPlans')
    const index = plans.findIndex(p => p.id === id)
    if (index >= 0) {
      plans[index].status = status
      saveToStorage('simulationPlans', plans)
    }
  }
}

export const thresholdRuleService = {
  getAll: (): ThresholdRule[] => loadFromStorage<ThresholdRule>('thresholdRules'),
  
  getById: (id: string): ThresholdRule | undefined => {
    const rules = loadFromStorage<ThresholdRule>('thresholdRules')
    return rules.find(r => r.id === id)
  },
  
  getByCampaignId: (campaignId: string): ThresholdRule | undefined => {
    const rules = loadFromStorage<ThresholdRule>('thresholdRules')
    return rules.find(r => r.campaignId === campaignId) || rules.find(r => !r.campaignId)
  },
  
  save: (rule: ThresholdRule): void => {
    const rules = loadFromStorage<ThresholdRule>('thresholdRules')
    const index = rules.findIndex(r => r.id === rule.id)
    if (index >= 0) {
      rules[index] = rule
    } else {
      rules.push(rule)
    }
    saveToStorage('thresholdRules', rules)
  },
  
  delete: (id: string): void => {
    const rules = loadFromStorage<ThresholdRule>('thresholdRules')
    const filtered = rules.filter(r => r.id !== id)
    saveToStorage('thresholdRules', filtered)
  }
}

export const conversionCostService = {
  getAll: (): ConversionCost[] => loadFromStorage<ConversionCost>('conversionCosts'),
  
  getByCampaignId: (campaignId: string): ConversionCost[] => {
    const costs = loadFromStorage<ConversionCost>('conversionCosts')
    return costs.filter(c => c.campaignId === campaignId)
  },
  
  save: (cost: ConversionCost): void => {
    const costs = loadFromStorage<ConversionCost>('conversionCosts')
    const index = costs.findIndex(c => c.id === cost.id)
    if (index >= 0) {
      costs[index] = cost
    } else {
      costs.push(cost)
    }
    saveToStorage('conversionCosts', costs)
  },
  
  delete: (id: string): void => {
    const costs = loadFromStorage<ConversionCost>('conversionCosts')
    const filtered = costs.filter(c => c.id !== id)
    saveToStorage('conversionCosts', filtered)
  }
}

export const riskAlertService = {
  getAll: (): RiskAlert[] => loadFromStorage<RiskAlert>('riskAlerts'),
  
  getByCampaignId: (campaignId: string): RiskAlert[] => {
    const alerts = loadFromStorage<RiskAlert>('riskAlerts')
    return alerts.filter(a => a.campaignId === campaignId)
  },
  
  getUnacknowledged: (): RiskAlert[] => {
    const alerts = loadFromStorage<RiskAlert>('riskAlerts')
    return alerts.filter(a => !a.acknowledged)
  },
  
  save: (alert: RiskAlert): void => {
    const alerts = loadFromStorage<RiskAlert>('riskAlerts')
    const index = alerts.findIndex(a => a.id === alert.id)
    if (index >= 0) {
      alerts[index] = alert
    } else {
      alerts.push(alert)
    }
    saveToStorage('riskAlerts', alerts)
  },
  
  acknowledge: (id: string): void => {
    const alerts = loadFromStorage<RiskAlert>('riskAlerts')
    const index = alerts.findIndex(a => a.id === id)
    if (index >= 0) {
      alerts[index].acknowledged = true
      saveToStorage('riskAlerts', alerts)
    }
  },
  
  delete: (id: string): void => {
    const alerts = loadFromStorage<RiskAlert>('riskAlerts')
    const filtered = alerts.filter(a => a.id !== id)
    saveToStorage('riskAlerts', filtered)
  }
}
