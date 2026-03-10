'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import {
  SearchIcon,
  EyeIcon,
  EyeSlashIcon,
  CrossIcon,
  DownloadIcon,
  ExternalCostsIcon,
  SettingsIcon,
  FilterIcon,
} from '@/icons';
import { isDevEnvironment } from '@/shared/consts/environment';

export default function DesignSystemPage() {
  if (!isDevEnvironment) {
    notFound();
  }

  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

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
          <h1 className="text-4xl font-bold text-gray-900">Design System</h1>
          <p className="text-gray-600">Демонстрация компонентов Button и Input</p>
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
              <Button loading={loadingStates.demo1} onClick={() => handleLoadingDemo('demo1')}>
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
            <Button leftIcon={<DownloadIcon size={16} />}>Save</Button>
            <Button rightIcon={<ExternalCostsIcon size={16} />}>Continue</Button>
            <Button
              leftIcon={<DownloadIcon size={16} />}
              rightIcon={<ExternalCostsIcon size={16} />}
            >
              Save & Continue
            </Button>
            <Button leftIcon={<DownloadIcon size={16} />} variant="outline">
              Save Draft
            </Button>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Icon Only Buttons</h2>
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-700">Different Sizes</h3>
              <div className="flex items-center gap-3">
                <Button
                  size="xxs"
                  leftIcon={<SettingsIcon width={10} height={10} />}
                  aria-label="Settings"
                />
                <Button
                  size="xs"
                  leftIcon={<SettingsIcon width={12} height={12} />}
                  aria-label="Settings"
                />
                <Button
                  size="sm"
                  leftIcon={<SettingsIcon width={14} height={14} />}
                  aria-label="Settings"
                />
                <Button
                  size="md"
                  leftIcon={<SettingsIcon width={16} height={16} />}
                  aria-label="Settings"
                />
                <Button
                  size="lg"
                  leftIcon={<SettingsIcon width={20} height={20} />}
                  aria-label="Settings"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-700">Different Variants</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  leftIcon={<SettingsIcon width={16} height={16} />}
                  aria-label="Settings"
                />
                <Button
                  variant="secondary"
                  leftIcon={<FilterIcon width={16} height={16} />}
                  aria-label="Filter"
                />
                <Button
                  variant="outline"
                  leftIcon={<SearchIcon width={16} height={16} />}
                  aria-label="Search"
                />
                <Button
                  variant="ghost"
                  leftIcon={<DownloadIcon width={16} height={16} />}
                  aria-label="Download"
                />
                <Button
                  variant="ghost-danger"
                  leftIcon={<CrossIcon width={16} height={16} />}
                  aria-label="Delete"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-700">Loading States</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  leftIcon={<SettingsIcon width={16} height={16} />}
                  aria-label="Settings"
                  loading={loadingStates.iconSettings}
                  onClick={() => handleLoadingDemo('iconSettings')}
                />
                <Button
                  variant="secondary"
                  leftIcon={<FilterIcon width={16} height={16} />}
                  aria-label="Filter"
                  loading={loadingStates.iconFilter}
                  onClick={() => handleLoadingDemo('iconFilter')}
                />
                <Button
                  variant="outline"
                  leftIcon={<SearchIcon width={16} height={16} />}
                  aria-label="Search"
                  loading={loadingStates.iconSearch}
                  onClick={() => handleLoadingDemo('iconSearch')}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-700">Disabled State</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  leftIcon={<SettingsIcon width={16} height={16} />}
                  aria-label="Settings"
                  disabled
                />
                <Button
                  variant="secondary"
                  leftIcon={<FilterIcon width={16} height={16} />}
                  aria-label="Filter"
                  disabled
                />
                <Button
                  variant="outline"
                  leftIcon={<SearchIcon width={16} height={16} />}
                  aria-label="Search"
                  disabled
                />
              </div>
            </div>
          </div>
        </section>

        {/* INPUT COMPONENT SECTIONS */}
        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Input Sizes</h2>
          <div className="space-y-4 max-w-md">
            <Input size="sm" placeholder="Small input" label="Small (sm)" />
            <Input size="md" placeholder="Medium input" label="Medium (md)" />
            <Input size="lg" placeholder="Large input" label="Large (lg)" />
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Input States</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <Input placeholder="Normal input" label="Normal State" />
              <Input placeholder="Disabled input" label="Disabled State" disabled />
              <Input
                placeholder="Error input"
                label="Error State"
                error
                errorMessage="This field is required"
              />
            </div>
            <div className="space-y-4">
              <Input
                placeholder="With value"
                label="With Value"
                value={inputValues.demo1 || 'Sample text'}
                onChange={(e) => setInputValues((prev) => ({ ...prev, demo1: e.target.value }))}
              />
              <Input placeholder="Focus me" label="Focus State" className="focus:ring-blue-500" />
              <Input placeholder="Required field" label="Required Field" required />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Input with Icons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700">Prefix Icons</h3>
              <Input
                placeholder="Search..."
                label="Search Input"
                prefixIcon={<SearchIcon width={16} height={16} />}
              />
              <Input
                placeholder="Enter email"
                label="Email Input"
                type="email"
                prefixIcon={<SearchIcon width={16} height={16} />}
                size="lg"
              />
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700">Postfix Icons</h3>
              <Input
                placeholder="Clear me"
                label="Clearable Input"
                value={inputValues.clearable || ''}
                onChange={(e) => setInputValues((prev) => ({ ...prev, clearable: e.target.value }))}
                postfixIcon={<CrossIcon width={16} height={16} />}
                onPostfixIconClick={() => setInputValues((prev) => ({ ...prev, clearable: '' }))}
              />
              <Input
                placeholder="Password"
                label="Password Input"
                type="password"
                postfixIcon={
                  showPassword ? (
                    <EyeSlashIcon width={16} height={16} />
                  ) : (
                    <EyeIcon width={16} height={16} />
                  )
                }
                onPostfixIconClick={() => setShowPassword(!showPassword)}
                size="lg"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Input Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <Input type="text" placeholder="Text input" label="Text" />
              <Input type="email" placeholder="email@example.com" label="Email" />
              <Input type="password" placeholder="Password" label="Password" />
              <Input type="number" placeholder="123" label="Number" />
            </div>
            <div className="space-y-4">
              <Input type="tel" placeholder="+1 (555) 123-4567" label="Phone" />
              <Input type="url" placeholder="https://example.com" label="URL" />
              <Input type="date" label="Date" />
              <Input type="time" label="Time" />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Complex Input Examples</h2>
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700">Form Example</h3>
              <div className="max-w-md space-y-4">
                <Input label="Full Name" placeholder="Enter your full name" required />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="your.email@example.com"
                  prefixIcon={<SearchIcon width={16} height={16} />}
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Create a strong password"
                  postfixIcon={
                    showPassword ? (
                      <EyeSlashIcon width={16} height={16} />
                    ) : (
                      <EyeIcon width={16} height={16} />
                    )
                  }
                  onPostfixIconClick={() => setShowPassword(!showPassword)}
                  required
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  error={false}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
