import { describe, it, expect, beforeEach } from 'vitest'
import { validateDailyBudget, checkOverSpendRisk, calculateCpaDeviation } from '../../src/utils/calculations'
import type { DailyBudget, PacingData } from '../../src/types'

describe('Domain Calculations', () => {
  describe('validateDailyBudget', () => {
    it('should validate budget when spent is less than budget', () => {
      const budget: DailyBudget = {
        id: 'test',
        campaignId: 'camp_001',
        date: '2026-05-20',
        budget: 1000,
        spent: 500,
        impressions: 1000,
        clicks: 100,
        conversions: 10
      }
      
      const result = validateDailyBudget(budget)
      expect(result.valid).toBe(true)
    })

    it('should reject budget when spent exceeds budget', () => {
      const budget: DailyBudget = {
        id: 'test',
        campaignId: 'camp_001',
        date: '2026-05-20',
        budget: 1000,
        spent: 1200,
        impressions: 1000,
        clicks: 100,
        conversions: 10
      }
      
      const result = validateDailyBudget(budget)
      expect(result.valid).toBe(false)
      expect(result.error).toContain('不能小于')
    })
  })

  describe('checkOverSpendRisk', () => {
    it('should return true when remaining budget is negative', () => {
      const pacingData: PacingData = {
        idealPacing: 0.5,
        actualPacing: 0.6,
        deviation: 0.1,
        remainingDays: 10,
        remainingBudget: -500,
        projectedOverspend: 100,
        projectedUnderSpend: 0
      }
      
      expect(checkOverSpendRisk(pacingData)).toBe(true)
    })

    it('should return false when remaining budget is positive', () => {
      const pacingData: PacingData = {
        idealPacing: 0.5,
        actualPacing: 0.45,
        deviation: -0.05,
        remainingDays: 10,
        remainingBudget: 5000,
        projectedOverspend: 0,
        projectedUnderSpend: 100
      }
      
      expect(checkOverSpendRisk(pacingData)).toBe(false)
    })
  })

  describe('calculateCpaDeviation', () => {
    it('should calculate positive deviation correctly', () => {
      const deviation = calculateCpaDeviation(60, 50)
      expect(deviation).toBe(20)
    })

    it('should calculate negative deviation correctly', () => {
      const deviation = calculateCpaDeviation(40, 50)
      expect(deviation).toBe(-20)
    })

    it('should return 0 when CPA equals target', () => {
      const deviation = calculateCpaDeviation(50, 50)
      expect(deviation).toBe(0)
    })
  })
})
