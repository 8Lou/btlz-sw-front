import React, {useState} from "react";
import Modal from "@/shared/ui/modal/Modal";
import Input from "@/shared/ui/input/Input";
import {Select} from "@/shared/ui/select/Select";
import Button from "@/shared/ui/button/Button";
import {Plus, Trash2} from "lucide-react";
import Spinner from "@/shared/ui/spinner/Spinner";
import {AddPromotionsFormData} from "@/shared/types/types";
import {motion, AnimatePresence} from "framer-motion";
import {useToast} from "@/hooks/ToastContext";

interface AddPromotionsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (data: AddPromotionsFormData[]) => void;
}

export const AddPromotionsModal = ({
                                  isOpen,
                                  onClose,
                                  onAdd
                              }: AddPromotionsModalProps) => {
    const {showToast} = useToast();
    const [inputMode, setInputMode] = useState<'srid' | 'sku'>('srid');
    const [formData, setFormData] = useState<AddPromotionsFormData[]>([{}]);
    const [selectedRows, setSelectedRows] = useState<number[]>([]);
    const [isDeleteMode, setIsDeleteMode] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFormChange = (index: number, field: keyof AddPromotionsFormData, value: string | boolean) => {
        const newFormData = [...formData];
        newFormData[index] = { ...newFormData[index], [field]: value };
        setFormData(newFormData);
    };

    const handleSubmit = async () => {
        const validData = formData.filter(form => {
            if (inputMode === 'srid') {
                // Для режима SRID проверяем только обязательные поля
                return form.srid && form.srid.trim() !== '';
            } else {
                // Для режима SKU проверяем обязательные поля
                return form.sku && form.sku.trim() !== '' && form.date && form.date.trim() !== '';
            }
        });

        if (validData.length === 0) {
            showToast('Пожалуйста, заполните хотя бы одну запись, полностью', 'warning');
            return;
        }

        // Дополнительная валидация для режима SKU
        if (inputMode === 'sku') {
            const invalidData = validData.filter(form => {
                return !form.sku || !form.date || !form.count || !form.priceWithSpp || !form.promosCosts;
            });
            
            if (invalidData.length > 0) {
                showToast('Для режима SKU и даты необходимо заполнить все обязательные поля: SKU, дата, количество, цена с СПП, затраты', 'warning');
                return;
            }

            // Проверка корректности числовых значений
            const invalidNumbers = validData.filter(form => {
                const count = parseInt(form.count || '0');
                const priceWithSpp = parseFloat(form.priceWithSpp || '0');
                const promosCosts = parseFloat(form.promosCosts || '0');
                
                return isNaN(count) || count <= 0 || isNaN(priceWithSpp) || priceWithSpp < 0 || isNaN(promosCosts) || promosCosts < 0;
            });

            if (invalidNumbers.length > 0) {
                showToast('Пожалуйста, проверьте корректность числовых значений: количество должно быть больше 0, цена и затраты должны быть неотрицательными', 'warning');
                return;
            }
        }

        setIsSubmitting(true);
        try {
            // Добавляем информацию о режиме ввода к данным
            const dataWithMode = validData.map(item => ({
                ...item,
                _inputMode: inputMode
            }));

            await onAdd(dataWithMode);
            handleClose();
        } catch (error) {
            console.error('Error submitting data:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setFormData([{}]);
        setSelectedRows([]);
        setInputMode('srid');
        setIsDeleteMode(false);
        onClose();
    };

    const addNewRow = () => {
        setFormData([...formData, {}]);
    };

    const toggleDeleteMode = () => {
        if (isDeleteMode) {
            // Если уже в режиме удаления и есть выбранные записи - удаляем их
            if (selectedRows.length > 0) {
                removeSelectedRows();
            } else {
                showToast('Пожалуйста, выберите записи для удаления', 'warning');
            }
        } else {
            // Активируем режим удаления
            setIsDeleteMode(true);
            setSelectedRows([]);
        }
    };

    const removeSelectedRows = () => {
        const newFormData = formData.filter((_, index) => !selectedRows.includes(index));
        setFormData(newFormData.length > 0 ? newFormData : [{}]);
        setSelectedRows([]);
        setIsDeleteMode(false);
    };

    const handleRowSelection = (index: number) => {
        if (!isDeleteMode) return;

        setSelectedRows(prev =>
            prev.includes(index)
                ? prev.filter(i => i !== index)
                : [...prev, index]
        );
    };

    const handleSelectAll = () => {
        if (!isDeleteMode) return;

        if (selectedRows.length === formData.length) {
            setSelectedRows([]);
        } else {
            setSelectedRows(formData.map((_, index) => index));
        }
    };

    const cancelDeleteMode = () => {
        setIsDeleteMode(false);
        setSelectedRows([]);
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Добавить новые раздачи" size="full">
            <div className="flex flex-col gap-6 w-full">
                {/* Input Mode Selection */}
                <motion.div 
                    className="flex flex-col gap-4"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <div>
                        <label className="text-lg font-medium text-gray-800">У вас есть SRID?</label>
                        <p className="text-sm text-gray-500 mt-1">Выберите способ добавления данных в зависимости от того, какая информация у вас есть</p>
                    </div>
                    <div className="flex gap-4">
                        <motion.label 
                            className={`flex items-center gap-3 cursor-pointer p-4 border rounded-lg transition-colors ${
                                inputMode === 'srid' 
                                    ? 'border-blue-500 bg-blue-50' 
                                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                            }`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <input
                                type="radio"
                                name="inputMode"
                                value="srid"
                                checked={inputMode === 'srid'}
                                onChange={(e) => setInputMode(e.target.value as 'srid')}
                                className="w-5 h-5 text-blue-600"
                            />
                            <div className="flex flex-col">
                                <span className="font-medium text-gray-800">Да, у меня есть SRID</span>
                                <span className="text-sm text-gray-500">Введите SRID для быстрого добавления</span>
                            </div>
                        </motion.label>
                        <motion.label 
                            className={`flex items-center gap-3 cursor-pointer p-4 border rounded-lg transition-colors ${
                                inputMode === 'sku' 
                                    ? 'border-blue-500 bg-blue-50' 
                                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                            }`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <input
                                type="radio"
                                name="inputMode"
                                value="sku"
                                checked={inputMode === 'sku'}
                                onChange={(e) => setInputMode(e.target.value as 'sku')}
                                className="w-5 h-5 text-blue-600"
                            />
                            <div className="flex flex-col">
                                <span className="font-medium text-gray-800">Нет, у меня есть SKU и дата</span>
                                <span className="text-sm text-gray-500">Введите SKU и дату для добавления</span>
                            </div>
                        </motion.label>
                    </div>
                </motion.div>

                {/* Form Fields */}
                <motion.div 
                    className="space-y-4 max-h-[65vh] overflow-y-auto overflow-x-visible pb-22"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                >
                    {/* Select All and Delete Controls */}
                    <AnimatePresence>
                        {isDeleteMode && formData.length > 1 && (
                            <motion.div 
                                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.length === formData.length && formData.length > 0}
                                            onChange={handleSelectAll}
                                            className="w-4 h-4 text-blue-600 rounded"
                                        />
                                        <span className="text-sm font-medium text-gray-700">
                                            {selectedRows.length === formData.length ? 'Снять выделение' : 'Выбрать все'}
                                        </span>
                                    </label>
                                    {selectedRows.length > 0 && (
                                        <span className="text-sm text-gray-500">
                                            Выбрано: {selectedRows.length} из {formData.length}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={cancelDeleteMode}
                                    className="text-gray-500 hover:text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    Отмена
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence mode="wait">
                        {formData.map((form, index) => (
                            <motion.div 
                                key={index} 
                                className="p-4 relative"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <AnimatePresence>
                                            {isDeleteMode && (
                                                <motion.label 
                                                    className="flex items-center gap-2 cursor-pointer"
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.8 }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedRows.includes(index)}
                                                        onChange={() => handleRowSelection(index)}
                                                        className="w-4 h-4 text-blue-600 rounded"
                                                    />
                                                </motion.label>
                                            )}
                                        </AnimatePresence>
                                        <h4 className="font-medium text-gray-800">Запись {index + 1}</h4>
                                    </div>
                                </div>

                                {/* Single line inputs with animation */}
                                <motion.div 
                                    className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:gap-3 lg:items-end lg:overflow-visible lg:pb-2 lg:min-w-max w-full"
                                    key={inputMode} // Key для анимации при смене режима
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.4, ease: "easeInOut" }}
                                >
                                    {inputMode === 'srid' ? (
                                        // Режим SRID - только нужные поля
                                        <>
                                            <motion.div 
                                                className="ml-1 lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.1 }}
                                            >
                                                <Input
                                                    label="SRID"
                                                    value={form.srid || ''}
                                                    onChange={(e) => handleFormChange(index, 'srid', e.target.value)}
                                                    placeholder="Введите SRID"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.2 }}
                                            >
                                                <Input
                                                    label="Затраты за 1 шт"
                                                    type="number"
                                                    step="0.01"
                                                    value={form.promosCosts || ''}
                                                    onChange={(e) => handleFormChange(index, 'promosCosts', e.target.value)}
                                                    placeholder="0.00"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.3 }}
                                            >
                                                <Input
                                                    label="Комментарий"
                                                    value={form.comment || ''}
                                                    onChange={(e) => handleFormChange(index, 'comment', e.target.value)}
                                                    placeholder="Дополнительная информация"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.4 }}
                                            >
                                                <Input
                                                    label="Подрядчик"
                                                    value={form.contractor || ''}
                                                    onChange={(e) => handleFormChange(index, 'contractor', e.target.value)}
                                                    placeholder="Название подрядчика"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-32 lg:flex-shrink-0 w-full relative z-10"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.5 }}
                                            >
                                                <label className="text-sm text-gray-600 block mb-1">Есть отзыв?</label>
                                                <Select
                                                    className="min-w-32"
                                                    value={form.review ? 'true' : 'false'}
                                                    onChange={(value) => handleFormChange(index, 'review', value === 'true')}
                                                    options={['true', 'false']}
                                                    renderOption={(val) => val === 'true' ? 'Да' : 'Нет'}
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-32 lg:flex-shrink-0 w-full relative z-10"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.6 }}
                                            >
                                                <label className="text-sm text-gray-600 block mb-1">Выплачен кешбэк?</label>
                                                <Select
                                                    className="min-w-32"
                                                    value={form.cashback ? 'true' : 'false'}
                                                    onChange={(value) => handleFormChange(index, 'cashback', value === 'true')}
                                                    options={['true', 'false']}
                                                    renderOption={(val) => val === 'true' ? 'Да' : 'Нет'}
                                                />
                                            </motion.div>
                                        </>
                                    ) : (
                                        // Режим SKU и даты - другие поля
                                        <>
                                            <motion.div 
                                                className="ml-1 lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.1 }}
                                            >
                                                <Input
                                                    label="Дата раздачи"
                                                    type="date"
                                                    value={form.date || ''}
                                                    onChange={(e) => handleFormChange(index, 'date', e.target.value)}
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.2 }}
                                            >
                                                <Input
                                                    label="SKU (артикул)"
                                                    value={form.sku || ''}
                                                    onChange={(e) => handleFormChange(index, 'sku', e.target.value)}
                                                    placeholder="Введите SKU"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.3 }}
                                            >
                                                <Input
                                                    label="Количество"
                                                    type="number"
                                                    value={form.count || ''}
                                                    onChange={(e) => handleFormChange(index, 'count', e.target.value)}
                                                    placeholder="0"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.4 }}
                                            >
                                                <Input
                                                    label="Цена с СПП за 1 шт"
                                                    type="number"
                                                    step="0.01"
                                                    value={form.priceWithSpp || ''}
                                                    onChange={(e) => handleFormChange(index, 'priceWithSpp', e.target.value)}
                                                    placeholder="0.00"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.5 }}
                                            >
                                                <Input
                                                    label="Затраты за 1 шт"
                                                    type="number"
                                                    step="0.01"
                                                    value={form.promosCosts || ''}
                                                    onChange={(e) => handleFormChange(index, 'promosCosts', e.target.value)}
                                                    placeholder="0.00"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.6 }}
                                            >
                                                <Input
                                                    label="Комментарий"
                                                    value={form.comment || ''}
                                                    onChange={(e) => handleFormChange(index, 'comment', e.target.value)}
                                                    placeholder="Дополнительная информация"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-40 lg:flex-shrink-0 w-full"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.7 }}
                                            >
                                                <Input
                                                    label="Подрядчик"
                                                    value={form.contractor || ''}
                                                    onChange={(e) => handleFormChange(index, 'contractor', e.target.value)}
                                                    placeholder="Название подрядчика"
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-32 lg:flex-shrink-0 w-full relative z-10"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.8 }}
                                            >
                                                <label className="text-sm text-gray-600 block mb-1">Есть отзыв?</label>
                                                <Select
                                                    className="min-w-32"
                                                    value={form.review ? 'true' : 'false'}
                                                    onChange={(value) => handleFormChange(index, 'review', value === 'true')}
                                                    options={['true', 'false']}
                                                    renderOption={(val) => val === 'true' ? 'Да' : 'Нет'}
                                                />
                                            </motion.div>
                                            <motion.div 
                                                className="lg:w-32 lg:flex-shrink-0 w-full relative z-10"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: 0.9 }}
                                            >
                                                <label className="text-sm text-gray-600 block mb-1">Выплачен кешбэк?</label>
                                                <Select
                                                    className="min-w-32"
                                                    value={form.cashback ? 'true' : 'false'}
                                                    onChange={(value) => handleFormChange(index, 'cashback', value === 'true')}
                                                    options={['true', 'false']}
                                                    renderOption={(val) => val === 'true' ? 'Да' : 'Нет'}
                                                />
                                            </motion.div>
                                        </>
                                    )}
                                </motion.div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {/* Add Row and Delete Buttons */}
                <motion.div 
                    className="flex items-center justify-between pt-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                >
                    <div className="flex items-center gap-4">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Button
                                variant="outline"
                                onClick={addNewRow}
                            >
                                <Plus size={16} className="mr-2" />
                                Добавить еще одну раздачу
                            </Button>
                        </motion.div>
                        {formData.length > 1 && (
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    variant="outline"
                                    onClick={toggleDeleteMode}
                                    className={`${
                                        isDeleteMode
                                            ? selectedRows.length > 0
                                                ? 'text-red-600 border-red-200 hover:bg-red-50'
                                                : 'text-gray-600 border-gray-200 hover:bg-gray-50'
                                            : 'text-red-600 border-red-200 hover:bg-red-50'
                                    }`}
                                >
                                    <Trash2 size={16} className="mr-2" />
                                    {isDeleteMode
                                        ? selectedRows.length > 0
                                            ? `Выбрано к удалению ${selectedRows.length} записей`
                                            : 'Выберите записи для удаления'
                                        : 'Удалить записи'
                                    }
                                </Button>
                            </motion.div>
                        )}
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div 
                    className="flex justify-end gap-4 pt-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 }}
                >
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
                            Отмена
                        </Button>
                    </motion.div>
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Button onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <Spinner size="4" color="blue" />
                                    <span className="ml-2">Добавление...</span>
                                </>
                            ) : (
                                'Добавить раздачи'
                            )}
                        </Button>
                    </motion.div>
                </motion.div>
            </div>
        </Modal>
    );
};