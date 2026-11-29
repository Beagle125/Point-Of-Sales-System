enum PaymentType {
    CASH = "Cash",
}

interface Payment {
    id: string,
    type: PaymentType,
    amount: number
}

export {
    PaymentType
}

export type { 
    Payment
}