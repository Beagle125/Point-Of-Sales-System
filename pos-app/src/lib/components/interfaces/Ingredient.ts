enum IngredientStatus {
    Valid = "valid",
    Void = "void",
}

interface Ingredient {
    dbId: number,
    id: string,
    name: string,
    validity: IngredientStatus,
}

export { IngredientStatus }
export type { Ingredient }