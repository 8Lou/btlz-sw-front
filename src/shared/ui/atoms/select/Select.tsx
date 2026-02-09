import Select, {
  ActionMeta,
  components,
  GroupBase,
  OnChangeValue,
  OptionProps,
  Props,
} from 'react-select';
import Checkbox from '../../checkbox/Checkbox';

export interface SelectOption {
  value: string;
}

export type CustomSelectProps<TSelectOption extends SelectOption, IsMulti extends boolean> = Props<TSelectOption, IsMulti> & {
  options: TSelectOption[];
  value?: TSelectOption | TSelectOption[] | null;
  placeholder?: string;
  isMulti?: IsMulti;
  isSearchable?: boolean;
  isDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  width?:
    | '80'
    | '120'
    | '128'
    | '136'
    | '160'
    | '180'
    | '190'
    | '200'
    | '220'
    | '240'
    | '260'
    | '280'
    | 'full';
  label?: string;
  emptyStateMessage?: string;
};

const Option = <TOption, IsMulti extends boolean>({
  children,
  ...props
}: OptionProps<TOption, IsMulti>) => {
  if (!props.isMulti) {
    return <components.Option {...props}>{children}</components.Option>;
  }

  return (
    <components.Option {...props}>
      <div className="flex items-center">
        <Checkbox checked={props.isSelected} className="mr-2.5" />
        {children}
      </div>
    </components.Option>
  );
};

const CustomSelect = <TSelectOption extends SelectOption, IsMulti extends boolean>({
  options,
  value,
  onChange,
  placeholder = 'Поиск...',
  isMulti,
  isSearchable = true,
  isDisabled = false,
  size = 'md',
  width = 'full',
  label,
  emptyStateMessage = 'Ничего не найдено',
  ...restProps
}: CustomSelectProps<TSelectOption, IsMulti>) => {
  const widthClass =
    width === 'full'
      ? 'w-full'
      : `w-[${width}px]`;

  function handleChange(
    newValue: OnChangeValue<TSelectOption, IsMulti>,
    actionMeta: ActionMeta<TSelectOption>,
  ): void {
    onChange?.(newValue, actionMeta);
  }

  return (
    <div className={widthClass}>
      {label && (
        <label className="mb-1 block text-sm text-gray-500">
          {label}
        </label>
      )}

      <Select<TSelectOption, IsMulti, GroupBase<TSelectOption>>
        options={options}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        isMulti={isMulti}
        isSearchable={isSearchable}
        isDisabled={isDisabled}
        unstyled
        className="react-select"
        classNames={{
          control: (state) => [
            'flex items-center justify-between cursor-pointer border rounded-md bg-[#F9F9F9] text-[#252F4A] transition-all shadow-none',
            'border-[#DBDFE9]',
            state.isFocused && 'border-[var(--color-primary-500)]',

            size === 'sm' && 'min-h-[32px]! text-[11px] px-[10px] py-[6px]',
            size === 'md' && 'min-h-[40px]! text-[14px] px-[12px] py-[11.5px]',
            size === 'lg' && 'min-h-[48px]! text-[16px] px-[14px] py-[14.5px]',

            'hover:text-[#78829D]',
          ].join(' '),
          valueContainer: () =>
            'p-0 overflow-hidden text-ellipsis whitespace-nowrap',
          singleValue: () =>
            'm-0 overflow-hidden text-ellipsis whitespace-nowrap text-inherit',
          placeholder: () =>
            'm-0 text-[#78829D]',
          input: () =>
            'm-0 p-0 text-[#252F4A]',
          indicatorsContainer: () =>
            'ml-2 flex items-center p-0',
          dropdownIndicator: (state) =>
            [
              'p-0 text-[#252F4A] transition-transform',
              state.selectProps.menuIsOpen ? 'rotate-180' : 'rotate-0',
              'hover:text-[#78829D]',
              '[&>svg]:w-4 [&>svg]:h-4',
            ].join(' '),
          indicatorSeparator: () => 'hidden',
          menu: () =>
            'mt-1 rounded-lg border border-gray-200 bg-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-1px_rgba(0,0,0,0.06)] z-[9999]',
          menuList: () =>
            'py-1',
          option: (state) =>
            [
              'cursor-pointer block w-full text-left transition-all truncate',
              size === 'sm' && 'px-[10px] py-2 text-[12px]',
              size === 'md' && 'px-3 py-[9px] text-[14px]',
              size === 'lg' && 'px-[14px] py-[10px] text-[16px]',
              state.isSelected
                ? 'bg-[#F9F9F9] text-[#252F4A]'
                : state.isFocused
                ? 'bg-[#F9F9F9] text-[#252F4A]'
                : 'bg-white text-[#252F4A]',
              'hover:text-[#78829D] hover:bg-[#F9F9F9] active:bg-[#F9F9F9]',
            ].join(' '),
          multiValue: () =>
            'flex items-center rounded border border-[#DBDFE9] bg-[#F9F9F9]',
          multiValueLabel: () =>
            [
              'px-1 text-[#252F4A]',
              size === 'sm' && 'text-[11px]',
              size === 'md' && 'text-[14px]',
              size === 'lg' && 'text-[16px]',
            ].join(' '),
          multiValueRemove: () =>
            'px-1 text-[#78829D] hover:bg-[#DBDFE9] hover:text-[#252F4A]',
          noOptionsMessage: () =>
            'px-3 py-3 text-center text-xs text-[#78829D]',
          loadingMessage: () =>
            'px-3 py-3 text-center text-xs text-[#78829D]',
        }}
        noOptionsMessage={() => emptyStateMessage}
        components={{
          IndicatorSeparator: null,
          Option: Option<TSelectOption, IsMulti>,
        }}
        closeMenuOnSelect={!isMulti}
        {...restProps}
      />
    </div>
  );
};

export default CustomSelect;
