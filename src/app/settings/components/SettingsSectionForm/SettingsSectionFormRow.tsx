import React from 'react';

interface Props {
  fields: React.ReactNode[];
}

export default function SettingsSectionFormRow({ fields }: Props) {
  return (
    <div className="flex items-center">
      <div className="flex gap-6 items-start max-md:flex-col max-md:gap-4">
        {fields.map((field, index) => (
          <div key={index} className="flex-1 max-md:w-full">
            {field}
          </div>
        ))}
      </div>
    </div>
  );
}
