const test = require('node:test')
const assert = require('node:assert/strict')
const { calculateSalary } = require('../lib/calculator')

test('100000 KZT gives the expected deductions and net salary', () => {
    const result = calculateSalary({ grossSalary: 100000 })

    assert.equal(result.pension, 10000)
    assert.equal(result.medical, 2000)
    assert.equal(result.taxBase, 78000)
    assert.equal(result.incomeTax, 7800)
    assert.equal(result.netSalary, 80200)
})

test('low salary has zero taxable income', () => {
    const result = calculateSalary({ grossSalary: 10000 })

    assert.equal(result.taxBase, 0)
    assert.equal(result.incomeTax, 0)
    assert.equal(result.netSalary, 8800)
})

test('zero salary produces zero deductions and net salary', () => {
    const result = calculateSalary({ grossSalary: 0 })

    assert.equal(result.pension, 0)
    assert.equal(result.medical, 0)
    assert.equal(result.taxBase, 0)
    assert.equal(result.incomeTax, 0)
    assert.equal(result.netSalary, 0)
})

test('salary exactly covering contributions and deduction has zero taxable income', () => {
    const grossSalary = 10000 / (1 - 0.10 - 0.02)
    const result = calculateSalary({ grossSalary })

    assert.equal(result.taxBase, 0)
    assert.equal(result.incomeTax, 0)
})

test('salary just above the taxable threshold produces positive taxable income', () => {
    const grossSalary = 12000
    const result = calculateSalary({ grossSalary })

    assert.equal(result.pension, 1200)
    assert.equal(result.medical, 240)
    assert.equal(result.taxBase, 560)
    assert.equal(result.incomeTax, 56)
    assert.equal(result.netSalary, 10504)
})

test('another typical salary gives expected net amount', () => {
    const result = calculateSalary({ grossSalary: 50000 })

    assert.equal(result.pension, 5000)
    assert.equal(result.medical, 1000)
    assert.equal(result.taxBase, 34000)
    assert.equal(result.incomeTax, 3400)
    assert.equal(result.netSalary, 40600)
})
