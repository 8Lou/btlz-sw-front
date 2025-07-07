export const getSelectOptions = (column: string): string[] => {
    switch (column) {
        case 'taxType':
            return ['УСН', 'ОСН', 'Доход-расход'];
        default:
            return [];
    }
};