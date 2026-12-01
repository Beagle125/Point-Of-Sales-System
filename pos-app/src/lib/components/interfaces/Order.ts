enum OrderStatus {
	Valid = 'valid',
	Void = 'void'
}

interface Order {
	dbId: number;
	id: string;
	label: string;
	orderValidity: OrderStatus;
}

export type { Order };
