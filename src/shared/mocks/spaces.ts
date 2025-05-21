export interface Space {
    id: string;
    name: string;
    photoUrl: string;
    ozonToken: string;
    wbToken: string;
}

const STORAGE_KEY = 'spaces_data';

export const getSpaces = (): Space[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveSpace = (space: Space): void => {
    if (typeof window === 'undefined') return;
    const spaces = getSpaces();
    spaces.push(space);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(spaces));
};

export const deleteSpace = (id: string): void => {
    if (typeof window === 'undefined') return;
    const spaces = getSpaces();
    const updatedSpaces = spaces.filter(space => space.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSpaces));
};

export const updateSpace = (updatedSpace: Space): void => {
    if (typeof window === 'undefined') return;
    const spaces = getSpaces();
    const updatedSpaces = spaces.map(space => 
        space.id === updatedSpace.id ? updatedSpace : space
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSpaces));
}; 