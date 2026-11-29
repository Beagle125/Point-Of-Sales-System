interface Item {
    id: string; // Added an id for reliable keying/deletion
    name: string;
    price: number;
    count: number;
}

export type { 
    Item 
}