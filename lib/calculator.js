const config = require('../config.js')

// калькулятор зарплаты
function calculateSalary(input) {
    const grossSalary = input.grossSalary
    const pension = grossSalary * config.pensionRate;
    const medical = grossSalary * config.medicalRate;
    const taxBase = Math.max(0, grossSalary - pension - medical - config.standardDeduction)
    const incomeTax = taxBase * config.incomeTaxRate
    const netSalary = grossSalary - pension - medical - incomeTax

    return {
        pension,
        medical,
        taxBase,
        incomeTax,
        netSalary
    }
}

module.exports = { calculateSalary };
