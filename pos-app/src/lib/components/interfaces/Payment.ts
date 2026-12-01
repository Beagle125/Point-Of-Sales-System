enum PaymentType {
	EWALLET = 'e-wallet',
	CASH = 'cash',
	CARD = 'card'
}

enum PaymentValidity {
	Valid = 'valid',
	Void = 'void'
}

interface Payment {
	dbId: number;
	id: string;
	order_id: number;
	type: PaymentType;
	amount: number;
	validity: PaymentValidity;
}

export { PaymentType, PaymentValidity };

export type { Payment };
