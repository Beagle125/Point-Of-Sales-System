enum LocationStatus {
    Active = "valid",
    Inactive = "void",
}

interface Location {
    dbId: number,
    id: string,
    name: string,
    city: string,
    street: string,
    location_status: LocationStatus,
}

export { LocationStatus }
export type { Location }