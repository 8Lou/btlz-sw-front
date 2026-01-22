import Select, {
  ActionMeta,
  components,
  GroupBase,
  OnChangeValue,
  OptionProps,
  Props,
  StylesConfig,
} from 'react-select';
import Checkbox from '../../checkbox/Checkbox';

export interface SelectOption {
  value: string;
  label: string;
}

export type CustomSelectProps<IsMulti extends boolean> = Props<SelectOption, IsMulti> & {
  options: SelectOption[];
  value?: SelectOption | SelectOption[] | null;
  // onChange?: (value: OnChangeValue<SelectOption, IsMulti>) => void;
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
  // const { emoji, onEmojiClick } = props.selectProps;

  if (!props.isMulti) {
    return <components.Option {...props}>{children}</components.Option>;
  }

  return (
    <components.Option {...props}>
      <div className="flex items-center">
        <Checkbox
          checked={props.isSelected}
          className="mr-2.5"
          // className={multiSelectStyles.checkBox}
          // onChange={selectAll}
        />
        {props.isSelected ? 'checked' : 'not'}
        {children}
      </div>
    </components.Option>
  );
};

const CustomSelect = <IsMulti extends boolean>({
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
}: CustomSelectProps<IsMulti>) => {
  const sizeStyles = {
    sm: {
      controlHeight: '32px',
      fontSize: '11px',
      padding: '6px 10px',
      optionPadding: '8px 10px',
      dropdownFontSize: '12px',
    },
    md: {
      controlHeight: '40px',
      fontSize: '14px',
      padding: '11.5px 12px',
      optionPadding: '9px 12px',
      dropdownFontSize: '14px',
    },
    lg: {
      controlHeight: '48px',
      fontSize: '16px',
      padding: '14.5px 14px',
      optionPadding: '10px 14px',
      dropdownFontSize: '16px',
    },
  };

  const widthClass = width === 'full' ? '100%' : `${width}px`;

  const customStyles: StylesConfig<SelectOption, boolean, GroupBase<SelectOption>> = {
    control: (base, state) => ({
      ...base,
      cursor: 'pointer',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: '#F9F9F9',
      borderRadius: '6px',
      border: '1px solid #DBDFE9',
      transition: 'all 0.2s ease',
      width: widthClass,
      color: '#252F4A',
      minHeight: sizeStyles[size].controlHeight,
      fontSize: sizeStyles[size].fontSize,
      padding: sizeStyles[size].padding,
      boxShadow: 'none',
      '&:hover': {
        color: '#78829D',
        background: '#F9F9F9',
        borderColor: '#DBDFE9',
      },
      '&:focus-within': {
        outline: 'none',
        borderColor: '#762ADA',
        color: '#252F4A',
        background: '#F9F9F9',
      },
      borderColor: state.isFocused ? '#762ADA' : '#DBDFE9',
    }),
    valueContainer: (base) => ({
      ...base,
      padding: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    }),
    singleValue: (base) => ({
      ...base,
      color: 'inherit',
      margin: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    }),
    placeholder: (base) => ({
      ...base,
      color: '#78829D',
      margin: 0,
    }),
    input: (base) => ({
      ...base,
      color: '#252F4A',
      margin: 0,
      padding: 0,
    }),
    indicatorsContainer: (base) => ({
      ...base,
      padding: 0,
      marginLeft: '8px',
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      padding: 0,
      color: '#252F4A',
      transition: 'transform 0.2s ease',
      transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
      '&:hover': {
        color: '#78829D',
      },
      svg: {
        width: '16px',
        height: '16px',
      },
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
    menu: (base) => ({
      ...base,
      borderRadius: '8px',
      background: 'white',
      border: '1px solid #e5e7eb',
      //   maxHeight: '240px',
      overflow: 'auto',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      zIndex: 9999,
    }),
    menuList: (base) => ({
      ...base,
      padding: '4px 0',
    }),
    option: (base, state) => ({
      ...base,
      cursor: 'pointer',
      display: 'block',
      width: '100%',
      textAlign: 'left',
      transition: 'all 0.2s ease',
      padding: sizeStyles[size].optionPadding,
      fontSize: sizeStyles[size].dropdownFontSize,
      backgroundColor: state.isSelected ? '#F9F9F9' : state.isFocused ? '#F9F9F9' : 'white',
      color: state.isSelected ? '#252F4A' : '#252F4A',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      '&:hover': {
        color: '#78829D',
        background: '#F9F9F9',
      },
      '&:active': {
        background: '#F9F9F9',
      },
    }),
    multiValue: (base) => ({
      ...base,
      background: '#F9F9F9',
      borderRadius: '4px',
      border: '1px solid #DBDFE9',
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: '#252F4A',
      fontSize: sizeStyles[size].fontSize,
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: '#78829D',
      '&:hover': {
        background: '#DBDFE9',
        color: '#252F4A',
      },
    }),
    noOptionsMessage: (base) => ({
      ...base,
      padding: '12px',
      textAlign: 'center',
      color: '#78829D',
      fontSize: '12px',
    }),
    loadingMessage: (base) => ({
      ...base,
      padding: '12px',
      textAlign: 'center',
      color: '#78829D',
      fontSize: '12px',
    }),
  };

  function handleChange(
    newValue: OnChangeValue<SelectOption, IsMulti>,
    actionMeta: ActionMeta<SelectOption>,
  ): void {
    onChange?.(newValue, actionMeta);
    console.log(actionMeta);
  }

  return (
    <div className="select" style={{ width: widthClass }}>
      {label && (
        <label
          className="label"
          style={{
            display: 'block',
            fontSize: '14px',
            color: '#6B7280',
            marginBottom: '4px',
          }}
        >
          {label}
        </label>
      )}
      <Select
        options={options}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        isMulti={isMulti}
        isSearchable={isSearchable}
        isDisabled={isDisabled}
        styles={customStyles}
        noOptionsMessage={() => emptyStateMessage}
        components={{
          IndicatorSeparator: null,
          Option: Option<SelectOption, IsMulti>,
        }}
        closeMenuOnSelect={!isMulti}
      />
    </div>
  );
};

export default CustomSelect;
