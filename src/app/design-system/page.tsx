'use client';

import { useState } from 'react';
import Button from '@/shared/ui/button/Button';
import SaveIcon from '@/public/images/icons/Save';
import ArrowIcon from '@/public/images/icons/ArrowRight';

const mockImageSrc = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDYwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yNjguNSAyMDhIMzMxLjVNMzAwIDIwOFYxNDVNMzAwIDIwOFYyNzEiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHRleHQgeD0iMzAwIiB5PSIzMDAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzZCNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW5zdHJ1Y3Rpb24gSW1hZ2U8L3RleHQ+Cjwvc3ZnPgo=';

export default function DesignSystemPage() {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const handleLoadingDemo = (buttonId: string) => {
    setLoadingStates((prev: Record<string, boolean>) => ({ ...prev, [buttonId]: true }));
    setTimeout(() => {
      setLoadingStates((prev: Record<string, boolean>) => ({ ...prev, [buttonId]: false }));
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 mt-8">
      <div className="max-w-6xl mx-auto px-4 space-y-8">
        
        <header className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">Design System: (Button)</h1>
          <p className="text-gray-600">Демонстрация вариантов и состояний компонента Button</p>
        </header>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Button Variants</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="ghost-danger">Danger</Button>
            <Button variant="link">Link</Button>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Button Sizes</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="xxs">XXS</Button>
            <Button size="xs">XS</Button>
            <Button size="sm">SM</Button>
            <Button size="md">MD</Button>
            <Button size="lg">LG</Button>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Button States</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Normal</h3>
              <Button>Default Button</Button>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Loading</h3>
              <Button 
                loading={loadingStates.demo1}
                onClick={() => handleLoadingDemo('demo1')}
              >
                {loadingStates.demo1 ? 'Loading...' : 'Click to Load'}
              </Button>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Disabled</h3>
              <Button disabled>Disabled Button</Button>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Buttons with Icons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <Button leftIcon={<SaveIcon size={16} />}>Save</Button>
            <Button rightIcon={<ArrowIcon size={16} />}>Continue</Button>
            <Button leftIcon={<SaveIcon size={16} />} rightIcon={<ArrowIcon size={16} />}>Save & Continue</Button>
            <Button leftIcon={<SaveIcon size={16} />} variant="outline">Save Draft</Button>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Loading States by Variant</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Button 
              variant="primary" 
              loading={loadingStates.primary}
              onClick={() => handleLoadingDemo('primary')}
            >
              Primary Loading
            </Button>
            <Button 
              variant="secondary" 
              loading={loadingStates.secondary}
              onClick={() => handleLoadingDemo('secondary')}
            >
              Secondary Loading
            </Button>
            <Button 
              variant="outline" 
              loading={loadingStates.outline}
              onClick={() => handleLoadingDemo('outline')}
            >
              Outline Loading
            </Button>
            <Button 
              variant="ghost" 
              loading={loadingStates.ghost}
              onClick={() => handleLoadingDemo('ghost')}
            >
              Ghost Loading
            </Button>
            <Button 
              variant="ghost-danger" 
              loading={loadingStates.ghostDanger}
              onClick={() => handleLoadingDemo('ghostDanger')}
            >
              Danger Loading
            </Button>
            <Button 
              variant="link" 
              loading={loadingStates.link}
              onClick={() => handleLoadingDemo('link')}
            >
              Link Loading
            </Button>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Width & Alignment Options</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Auto Width (default)</h3>
              <div className="flex flex-wrap gap-2">
                <Button>Auto Width</Button>
                <Button variant="outline">Auto Outline</Button>
                <Button size="sm">Small Auto</Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Full Width with Left Alignment</h3>
              <div className="max-w-md space-y-2">
                <Button fullWidth textAlign="left" leftIcon={<SaveIcon size={16} />}>
                  Left Aligned with Icon
                </Button>
                <Button fullWidth textAlign="left" variant="outline">
                  Left Aligned Outline
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Dynamic Width Test</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Long Text Buttons (No Text Wrapping)</h3>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">+ Добавить токен</Button>
                <Button variant="primary">+ Добавить новый элемент</Button>
                <Button variant="secondary">Сохранить</Button>
                <Button variant="outline">Экспортировать данные в Excel файл</Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">Different Sizes with Long Text</h3>
              <div className="space-y-2 space-x-2">
                <Button size="sm" variant="primary">+ Добавить</Button>
                <Button size="md" variant="primary">+ Добавить новый токен</Button>
                <Button size="lg" variant="primary">+ Добавить новый токен в систему</Button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-gray-700">With Icons and Long Text</h3>
              <div className="flex flex-wrap gap-3">
                <Button leftIcon={<SaveIcon size={16} />} variant="primary">+ Добавить новый токен</Button>
                <Button rightIcon={<ArrowIcon size={16} />} variant="secondary">Перейти к настройкам системы</Button>
                <Button leftIcon={<SaveIcon size={16} />} rightIcon={<ArrowIcon size={16} />} variant="outline">Сохранить и перейти далее</Button>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Real-world Examples</h2>
          
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Form Actions</h3>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" leftIcon={<SaveIcon size={16} />}>Save Changes</Button>
                <Button variant="outline">Cancel</Button>
                <Button variant="ghost-danger" size="sm">Delete</Button>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Navigation</h3>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" rightIcon={<ArrowIcon size={16} />}>Continue to Payment</Button>
                <Button variant="ghost">Back</Button>
                <Button variant="link" size="sm">Skip this step</Button>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Full Width Examples</h3>
              <div className="space-y-2 max-w-md">
                <Button fullWidth>Full Width Primary</Button>
                <Button fullWidth variant="outline">Full Width Outline</Button>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Изменения</h3>
              <div className="space-y-3">
                <div className="text-sm text-gray-600">
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Tailwind токены вместо CSS-переменных</li>
                    <li>Упрощенние логики disabled состояний</li>
                    <li>Комбинация состояний</li>
                    <li>Константы для повторяющихся классов</li>
                    <li>Используется clsx (уже есть в проекте)</li>
                    <li>Spinner компонент</li>
                    <li>Установите default type="button", чтобы предотвратить случайную отправку формы</li>
                  </ul>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Button 
                    variant="primary" 
                    size="sm" 
                    loading={loadingStates.showcase1}
                    onClick={() => handleLoadingDemo('showcase1')}
                  >
                    Improved Primary Small
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    loading={loadingStates.showcase2}
                    onClick={() => handleLoadingDemo('showcase2')}
                  >
                    Improved Outline Large
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}