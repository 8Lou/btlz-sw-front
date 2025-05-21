import { useState } from 'react';

export const useFileToBase64 = () => {
    const [isConverting, setIsConverting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const convertToBase64 = async (file: File): Promise<string> => {
        setIsConverting(true);
        setError(null);
        
        try {
            return await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        } catch (err) {
            setError('Ошибка при конвертации файла');
            throw err;
        } finally {
            setIsConverting(false);
        }
    };

    return {
        convertToBase64,
        isConverting,
        error
    };
}; 