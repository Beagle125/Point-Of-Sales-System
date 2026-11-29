enum PaymentType {
    CASH = "Cash",
}

interface Payment {
    type: PaymentType,
    amount: number
}

export {
    PaymentType
}

export type { 
    Payment
}