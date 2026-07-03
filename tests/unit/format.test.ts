import { describe, it, expect } from 'vitest'
import { formatCurrency, formatNumber, formatPercent, formatDate, generateId } from '../../src/utils/format'

describe('Format Utilities', () => {
  describe('formatCurrency', () => {
    it('should format number as CNY currency', () => {
      const result = formatCurrency(1234.56)
      expect(result).toContain('1,234.56')
    })
  })

  describe('formatNumber', () => {
    it('should format number with thousand separator', () => {
      const result = formatNumber(1234567)
      expect(result).toBe('1,234,567')
    })
  })

  describe('formatPercent', () => {
    it('should format decimal as percentage', () => {
      const result = formatPercent(0.5)
      expect(result).toBe('50.0%')
    })

    it('should handle custom decimal places', () => {
      const result = formatPercent(0.3333, 2)
      expect(result).toBe('33.33%')
    })
  })

  describe('formatDate', () => {
    it('should format date string', () => {
      const result = formatDate('2026-05-20')
      expect(result).toContain('2026')
    })
  })

  describe('generateId', () => {
    it('should generate unique IDs with prefix', () => {
      const id1 = generateId('test')
      const id2 = generateId('test')
      expect(id1).toMatch(/^test_/)
      expect(id1).not.toBe(id2)
    })
  })
})
