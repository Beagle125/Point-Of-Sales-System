enum DiscountStatus {
	Valid = 'valid',
	Void = 'void'
}

interface Discount {
	dbId: number;
	id: string;
	name: string;
	rate: string;
	discountValidity: DiscountStatus;
}

export { DiscountStatus };
export type { Discount };
