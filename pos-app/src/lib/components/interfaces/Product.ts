enum ProductStatus {
	Valid = "valid",
	Void = "void",
}

interface Product {
	dbId: number,
	id: string,
	name: string,
	unitPrice: string,
	productValidity: ProductStatus,
	ingredients?: number[],
}

export { ProductStatus };
export type { Product };