interface PageInfo {
    pageNumber: number,
    pageSize: number
}

interface PageData<T> {
    size: number;
    current: number;
    total: number;
    pages: number;
    records: T[];
}