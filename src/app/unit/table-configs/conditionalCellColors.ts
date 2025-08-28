import { Row } from "@/components/table/types/types";

// Конфигурация условного подкрашивания ячеек для unit таблицы
export const getConditionalCellColor = (column: string, row: Row, allData?: Row[]): string => {
  // Логика для поля turnover
  if (column === 'turnover') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Rule 1: Если значение меньше 7 → красный
    if (numValue < 7) {
      return 'bg-red-200';
    }
    
    // Rule 2: Если значение между 7 и 30 → зеленый
    if (numValue >= 7 && numValue <= 30) {
      return 'bg-green-200';
    }
    
    // Rule 3: Если значение между 30 и 60 → желтый
    if (numValue > 30 && numValue <= 60) {
      return 'bg-yellow-200';
    }
    
    // Rule 4: Если значение больше 60 → красный
    if (numValue > 60) {
      return 'bg-red-200';
    }
  }
  
  // Логика для поля priemkaRub - градиент красного от 1.1 по возрастанию
  if (column === 'priemkaRub') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Если значение 0 - без градиента
    if (numValue === 0) {
      return '';
    }
    
    // Градиент красного от 1.1 по возрастанию
    if (numValue >= 1.1) {
      // Вычисляем интенсивность красного (от 1.1 до 10+ с шагом градации)
      if (numValue >= 1.1 && numValue < 2) {
        return 'bg-red-100'; // Самый светлый красный
      } else if (numValue >= 2 && numValue < 3) {
        return 'bg-red-200';
      } else if (numValue >= 3 && numValue < 4) {
        return 'bg-red-300';
      } else if (numValue >= 4 && numValue < 6) {
        return 'bg-red-400';
      } else if (numValue >= 6) {
        return 'bg-red-500'; // Самый темный красный
      }
    }
  }
  
  // Логика для поля buyoutPercent - сравнение с buyoutPercentSpecial
  if (column === 'buyoutPercent') {
    const buyoutPercent = row['buyoutPercent'];
    const buyoutPercentSpecial = row['buyoutPercentSpecial'];
    
    const buyoutPercentValue = typeof buyoutPercent === 'number' ? buyoutPercent : Number(buyoutPercent);
    const buyoutPercentSpecialValue = typeof buyoutPercentSpecial === 'number' ? buyoutPercentSpecial : Number(buyoutPercentSpecial);
    
    // Проверяем, что оба значения являются числами
    if (isNaN(buyoutPercentValue) || isNaN(buyoutPercentSpecialValue)) {
      return '';
    }
    
    // Rule 1: Если buyoutPercent больше buyoutPercentSpecial → зеленый
    if (buyoutPercentValue > buyoutPercentSpecialValue) {
      return 'bg-green-200';
    }
    
    // Rule 2: Если buyoutPercent меньше buyoutPercentSpecial → красный
    if (buyoutPercentValue < buyoutPercentSpecialValue) {
      return 'bg-red-200';
    }
    
    // Если значения равны - без подкрашивания
    return '';
  }
  
  // Логика для поля discountedPrice
  if (column === 'discountedPrice') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Rule: Если discountedPrice больше нуля → зеленый
    if (numValue > 0) {
      return 'bg-green-200';
    }
  }
  
  // Логика для поля expenses
  if (column === 'expenses') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Rule 1: Если expenses больше нуля → зеленый
    if (numValue > 0) {
      return 'bg-green-200';
    }
    
    // Rule 2: Если expenses меньше нуля → красный
    if (numValue < 0) {
      return 'bg-red-200';
    }
  }
  
  // Логика для поля profitWithAdv
  if (column === 'profitWithAdv') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Rule 1: Если profitWithAdv больше нуля → зеленый
    if (numValue > 0) {
      return 'bg-green-200';
    }
    
    // Rule 2: Если profitWithAdv меньше нуля → красный
    if (numValue < 0) {
      return 'bg-red-200';
    }
  }
  
  // Логика для поля naRsDoDrr
  if (column === 'naRsDoDrr') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Rule 1: Если naRsDoDrr больше нуля → зеленый
    if (numValue > 0) {
      return 'bg-green-200';
    }
    
    // Rule 2: Если naRsDoDrr меньше нуля → красный
    if (numValue < 0) {
      return 'bg-red-200';
    }
  }
  
  // Логика для поля margWithoutAdv - градиент от красного до зеленого
  if (column === 'margWithoutAdv') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Если значение отрицательное → красный
    if (numValue < 0) {
      return 'bg-red-200';
    }
    
    // Для положительных значений вычисляем градиент
    if (numValue > 0 && allData && allData.length > 0) {
      // Собираем все положительные значения margWithoutAdv
      const positiveValues = allData
        .map(r => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter(val => val !== null) as number[];
      
      if (positiveValues.length > 0) {
        // Находим максимальное значение
        const maxValue = Math.max(...positiveValues);
        
        // Вычисляем процентиль текущего значения (0-1)
        const percentile = numValue / maxValue;
        
        // Определяем интенсивность цвета на основе процентиля
        // Градиент: красный → желтый → зеленый
        if (percentile <= 0.2) {
          return 'bg-red-200'; // Очень слабый результат (0-20%)
        } else if (percentile <= 0.4) {
          return 'bg-red-100'; // Слабый результат (20-40%)
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200'; // Средний результат (40-60%) - желтый
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100'; // Хороший результат (60-80%) - светло-желтый
        } else {
          return 'bg-green-200'; // Отличный результат (80-100%) - зеленый
        }
      }
    }
    
    // Если нет данных для сравнения, но значение положительное
    if (numValue > 0) {
      return 'bg-green-100';
    }
  }
  
  // Логика для поля margWithAdv - градиент от красного до зеленого (как margWithoutAdv)
  if (column === 'margWithAdv') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Если значение отрицательное → красный
    if (numValue < 0) {
      return 'bg-red-200';
    }
    
    // Для положительных значений вычисляем градиент
    if (numValue > 0 && allData && allData.length > 0) {
      // Собираем все положительные значения margWithAdv
      const positiveValues = allData
        .map(r => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter(val => val !== null) as number[];
      
      if (positiveValues.length > 0) {
        // Находим максимальное значение
        const maxValue = Math.max(...positiveValues);
        
        // Вычисляем процентиль текущего значения (0-1)
        const percentile = numValue / maxValue;
        
        // Определяем интенсивность цвета на основе процентиля
        // Градиент: красный → желтый → зеленый
        if (percentile <= 0.2) {
          return 'bg-red-200'; // Очень слабый результат (0-20%)
        } else if (percentile <= 0.4) {
          return 'bg-red-100'; // Слабый результат (20-40%)
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200'; // Средний результат (40-60%) - желтый
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100'; // Хороший результат (60-80%) - светло-желтый
        } else {
          return 'bg-green-200'; // Отличный результат (80-100%) - зеленый
        }
      }
    }
    
    // Если нет данных для сравнения, но значение положительное
    if (numValue > 0) {
      return 'bg-green-100';
    }
  }
  
  // Логика для поля clickToCart - обратный градиент (большие значения = зеленый)
  if (column === 'clickToCart') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Если значение равно 0 → зеленый
    if (numValue === 0) {
      return 'bg-green-200';
    }
    
    // Для положительных значений вычисляем обратный градиент
    if (numValue > 0 && allData && allData.length > 0) {
      // Собираем все положительные значения clickToCart
      const positiveValues = allData
        .map(r => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter(val => val !== null) as number[];
      
      if (positiveValues.length > 0) {
        // Находим максимальное значение
        const maxValue = Math.max(...positiveValues);
        
        // Вычисляем процентиль текущего значения (0-1)
        const percentile = numValue / maxValue;
        
        // Определяем интенсивность цвета на основе процентиля (обратный градиент)
        // Обратная логика: маленькие значения = красный, большие = зеленый
        if (percentile <= 0.2) {
          return 'bg-red-200'; // Маленькие значения (0-20%) - красный
        } else if (percentile <= 0.4) {
          return 'bg-red-100'; // Небольшие значения (20-40%) - светло-красный
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200'; // Средние значения (40-60%) - желтый
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100'; // Хорошие значения (60-80%) - светло-желтый
        } else {
          return 'bg-green-200'; // Большие значения (80-100%) - зеленый
        }
      }
    }
    
    // Если нет данных для сравнения, но значение положительное
    if (numValue > 0) {
      return 'bg-red-100'; // По умолчанию красный для положительных
    }
  }
  
  // Логика для поля cartToOrder - обратный градиент (как clickToCart)
  if (column === 'cartToOrder') {
    const value = row[column];
    const numValue = typeof value === 'number' ? value : Number(value);
    
    // Проверяем, что значение является числом
    if (isNaN(numValue)) {
      return '';
    }
    
    // Если значение равно 0 → зеленый
    if (numValue === 0) {
      return 'bg-green-200';
    }
    
    // Для положительных значений вычисляем обратный градиент
    if (numValue > 0 && allData && allData.length > 0) {
      // Собираем все положительные значения cartToOrder
      const positiveValues = allData
        .map(r => {
          const val = r[column];
          const num = typeof val === 'number' ? val : Number(val);
          return isNaN(num) || num <= 0 ? null : num;
        })
        .filter(val => val !== null) as number[];
      
      if (positiveValues.length > 0) {
        // Находим максимальное значение
        const maxValue = Math.max(...positiveValues);
        
        // Вычисляем процентиль текущего значения (0-1)
        const percentile = numValue / maxValue;
        
        // Определяем интенсивность цвета на основе процентиля (обратный градиент)
        // Обратная логика: маленькие значения = красный, большие = зеленый
        if (percentile <= 0.2) {
          return 'bg-red-200'; // Маленькие значения (0-20%) - красный
        } else if (percentile <= 0.4) {
          return 'bg-red-100'; // Небольшие значения (20-40%) - светло-красный
        } else if (percentile <= 0.6) {
          return 'bg-yellow-200'; // Средние значения (40-60%) - желтый
        } else if (percentile <= 0.8) {
          return 'bg-yellow-100'; // Хорошие значения (60-80%) - светло-желтый
        } else {
          return 'bg-green-200'; // Большие значения (80-100%) - зеленый
        }
      }
    }
    
    // Если нет данных для сравнения, но значение положительное
    if (numValue > 0) {
      return 'bg-red-100'; // По умолчанию красный для положительных
    }
  }
  
  // Для всех остальных колонок возвращаем пустую строку
  return '';
};
