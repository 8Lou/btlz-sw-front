'use client';

import { useState } from 'react';
import { Button, LinkButton, InstructionButton, ThemeProvider, ThemeName } from '@/shared/design-system';
import SaveIcon from '@/shared/icons/SaveIcon';
import ArrowIcon from '@/shared/icons/ArrowIcon';

const mockImageSrc = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDYwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yNjguNSAyMDhIMzMxLjVNMzAwIDIwOFYxNDVNMzAwIDIwOFYyNzEiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4KPHRleHQgeD0iMzAwIiB5PSIzMDAiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzZCNzI4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW5zdHJ1Y3Rpb24gSW1hZ2U8L3RleHQ+Cjwvc3ZnPgo=';

export default function DesignSystemPage() {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('wb');
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const toggleTheme = () => {
    setCurrentTheme(prev => prev === 'wb' ? 'ozon' : 'wb');
  };

  const handleLoadingDemo = (buttonId: string) => {
    setLoadingStates(prev => ({ ...prev, [buttonId]: true }));
    setTimeout(() => {
      setLoadingStates(prev => ({ ...prev, [buttonId]: false }));
    }, 2000);
  };

  return (
    <ThemeProvider theme={currentTheme}>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 space-y-8">
          
          <header className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-gray-900">Design System</h1>
            <Button onClick={toggleTheme} variant="outline" size="lg">
              Theme: {currentTheme.toUpperCase()} - Click to Switch
            </Button>
          </header>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Button Variants</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="link">Link</Button>
            </div>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Button Sizes</h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="xs">XS</Button>
              <Button size="sm">SM</Button>
              <Button size="md">MD</Button>
              <Button size="lg">LG</Button>
              <Button size="xl">XL</Button>
            </div>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Button States</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Normal</h3>
                <Button fullWidth>Normal Button</Button>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Loading</h3>
                <Button 
                  fullWidth 
                  loading={loadingStates.demo1}
                  onClick={() => handleLoadingDemo('demo1')}
                >
                  {loadingStates.demo1 ? 'Loading...' : 'Click to Load'}
                </Button>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Disabled</h3>
                <Button fullWidth disabled>Disabled Button</Button>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Buttons with Icons</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <Button leftIcon={<SaveIcon />}>Save</Button>
              <Button rightIcon={<ArrowIcon />}>Continue</Button>
              <Button leftIcon={<SaveIcon />} rightIcon={<ArrowIcon />}>Save & Continue</Button>
              <Button leftIcon={<SaveIcon />} variant="outline">Save Draft</Button>
            </div>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Link Buttons</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Sizes</h3>
                <div className="space-y-2">
                  <LinkButton size="sm">Small Link</LinkButton>
                  <LinkButton size="md">Medium Link</LinkButton>
                  <LinkButton size="lg">Large Link</LinkButton>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">With Icons</h3>
                <div className="space-y-2">
                  <LinkButton rightIcon={<ArrowIcon />}>Learn More</LinkButton>
                  <LinkButton rightIcon={<ArrowIcon />} underlined>External Link</LinkButton>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">States</h3>
                <div className="space-y-2">
                  <LinkButton underlined>Underlined Link</LinkButton>
                  <LinkButton disabled>Disabled Link</LinkButton>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Instruction Buttons</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <InstructionButton
                buttonText="How does this work?"
                modalImageSrc={mockImageSrc}
                modalButtonText="Got it!"
              />
              <InstructionButton
                buttonText="Show tutorial"
                modalImageSrc={mockImageSrc}
                modalButtonText="Start using"
              />
              <InstructionButton
                buttonText="Setup instructions"
                modalImageSrc={mockImageSrc}
                modalButtonText="Begin setup"
              />
            </div>
          </section>

          <section className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Dynamic Width Test</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Long Text Buttons (No Text Wrapping)</h3>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary">+ Добавить токен</Button>
                  <Button variant="primary">+ Добавить новый элемент в систему</Button>
                  <Button variant="secondary">Сохранить изменения и продолжить</Button>
                  <Button variant="outline">Экспортировать данные в Excel файл</Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">Different Sizes with Long Text</h3>
                <div className="space-y-2">
                  <Button size="sm" variant="primary">+ Добавить новый токен в систему</Button>
                  <Button size="md" variant="primary">+ Добавить новый токен в систему</Button>
                  <Button size="lg" variant="primary">+ Добавить новый токен в систему</Button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-gray-700">With Icons and Long Text</h3>
                <div className="flex flex-wrap gap-3">
                  <Button leftIcon={<SaveIcon />} variant="primary">+ Добавить новый токен</Button>
                  <Button rightIcon={<ArrowIcon />} variant="secondary">Перейти к настройкам системы</Button>
                  <Button leftIcon={<SaveIcon />} rightIcon={<ArrowIcon />} variant="outline">Сохранить и перейти далее</Button>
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
                  <Button variant="primary" leftIcon={<SaveIcon />}>Save Changes</Button>
                  <Button variant="outline">Cancel</Button>
                  <Button variant="danger" size="sm">Delete</Button>
                  <LinkButton>Need help?</LinkButton>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Navigation</h3>
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" rightIcon={<ArrowIcon />}>Continue to Payment</Button>
                  <Button variant="ghost">Back</Button>
                  <LinkButton size="sm">Skip this step</LinkButton>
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
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Рекомендации разработчику:</h3>
                <div className="space-y-2 max-w-md">
                Старое в @/shared/ui, новое в @/shared/design-system, система не ломается, но постепенно переходит к новому подходу. Адаптер для перехода со старой кнопки на новую: src\shared\ui\button\ButtonLegacy.tsx
                </div>
              </div>
            </div>
          </section>

        </div>
      </div>
    </ThemeProvider>
  );
}