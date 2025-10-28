# Quality & UX Analysis

## Текущее состояние

### Тесты
- **Unit тесты**: Отсутствуют
- **Component тесты**: Отсутствуют  
- **E2E тесты**: Отсутствуют
- **Тестовое покрытие**: 0%

### Линтинг и форматирование
- **ESLint**: Настроен базово
- **Prettier**: Не настроен
- **Import sorter**: Не настроен
- **TypeScript strict**: Частично настроен

### Дизайн-система
- **Компоненты**: Базовые в shared/ui
- **Токены**: Tailwind CSS классы
- **Доступность**: Частично (aria-label в Brand)
- **Скелетоны**: Есть OrderCardSkeleton
- **Обработка ошибок**: Базовая

## Предложения по улучшению

### 1. Тестирование

#### Unit тесты (Vitest)
```typescript
// tests/unit/shared/lib/geo.test.ts
import { describe, it, expect } from 'vitest';
import { haversineDistance } from '@shared/lib/geo';

describe('haversineDistance', () => {
  it('should calculate distance correctly', () => {
    const distance = haversineDistance(55.7558, 37.6176, 55.7558, 37.6177);
    expect(distance).toBeCloseTo(0.0064, 4);
  });
});
```

#### Component тесты (Testing Library)
```typescript
// tests/components/features/address-autocomplete/AddressField.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { AddressField } from '@features/address-autocomplete/ui/AddressField';

describe('AddressField', () => {
  it('should render input field', () => {
    render(<AddressField kind="from" />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });
  
  it('should show suggestions on input', async () => {
    render(<AddressField kind="from" />);
    const input = screen.getByRole('textbox');
    
    fireEvent.change(input, { target: { value: 'Москва' } });
    
    await screen.findByText('Москва, Россия');
  });
});
```

#### E2E тесты (Playwright)
```typescript
// tests/e2e/order-creation.spec.ts
import { test, expect } from '@playwright/test';

test('should create order', async ({ page }) => {
  await page.goto('/');
  
  // Заполнить адреса
  await page.fill('[data-testid="from-address"]', 'Красная площадь');
  await page.fill('[data-testid="to-address"]', 'Аэропорт Шереметьево');
  
  // Выбрать тип поездки
  await page.click('[data-testid="ride-type-passenger"]');
  
  // Нажать поиск
  await page.click('[data-testid="search-button"]');
  
  // Проверить результат
  await expect(page.locator('[data-testid="ride-info"]')).toBeVisible();
});
```

### 2. Линтинг и форматирование

#### ESLint конфигурация
```json
// .eslintrc.json
{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended",
    "plugin:react-hooks/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "react-hooks/exhaustive-deps": "error",
    "no-console": "warn"
  }
}
```

#### Prettier конфигурация
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2
}
```

#### Import sorter
```json
// .eslintrc.json
{
  "rules": {
    "import/order": [
      "error",
      {
        "groups": [
          "builtin",
          "external",
          "internal",
          "parent",
          "sibling",
          "index"
        ],
        "newlines-between": "always"
      }
    ]
  }
}
```

### 3. Дизайн-система

#### Токены дизайна
```typescript
// src/shared/ui/tokens.ts
export const tokens = {
  colors: {
    primary: {
      50: '#f0f9ff',
      500: '#3b82f6',
      900: '#1e3a8a',
    },
    neon: {
      cyan: '#00ffff',
      pink: '#ff00ff',
      purple: '#8000ff',
    },
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
    },
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
    },
  },
} as const;
```

#### Компоненты дизайн-системы
```typescript
// src/shared/ui/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  onClick,
}) => {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'disabled:pointer-events-none disabled:opacity-50',
        {
          'bg-primary text-primary-foreground hover:bg-primary/90': variant === 'primary',
          'border border-input bg-background hover:bg-accent': variant === 'secondary',
          'hover:bg-accent hover:text-accent-foreground': variant === 'ghost',
        },
        {
          'h-8 px-3 text-sm': size === 'sm',
          'h-10 px-4': size === 'md',
          'h-12 px-6 text-lg': size === 'lg',
        }
      )}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <Spinner className="mr-2" />}
      {children}
    </button>
  );
};
```

### 4. Доступность (A11y)

#### ARIA атрибуты
```typescript
// src/features/address-autocomplete/ui/AddressField.tsx
export const AddressField: React.FC<AddressFieldProps> = ({ kind }) => {
  return (
    <div className="relative">
      <input
        type="text"
        placeholder={kind === 'from' ? 'Откуда' : 'Куда'}
        aria-label={`Адрес ${kind === 'from' ? 'отправления' : 'назначения'}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-activedescendant={activeId}
        role="combobox"
        // ...
      />
      
      {open && (
        <ul
          role="listbox"
          aria-label="Предложения адресов"
          className="absolute z-10 w-full bg-white border rounded-md shadow-lg"
        >
          {list.map((item, index) => (
            <li
              key={item.id}
              role="option"
              aria-selected={index === activeIndex}
              id={`suggestion-${index}`}
              // ...
            >
              {item.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

#### Keyboard navigation
```typescript
// src/shared/lib/keyboard.ts
export const useKeyboardNavigation = (items: any[], onSelect: (item: any) => void) => {
  const [activeIndex, setActiveIndex] = useState(-1);
  
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => Math.min(prev + 1, items.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && items[activeIndex]) {
          onSelect(items[activeIndex]);
        }
        break;
      case 'Escape':
        setActiveIndex(-1);
        break;
    }
  }, [activeIndex, items, onSelect]);
  
  return { activeIndex, handleKeyDown };
};
```

### 5. Обработка ошибок

#### Error Boundary
```typescript
// src/shared/ui/ErrorBoundary.tsx
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8">
          <h2 className="text-xl font-bold text-red-500 mb-4">
            Что-то пошло не так
          </h2>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Попробовать снова
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

#### Loading states
```typescript
// src/shared/ui/LoadingSpinner.tsx
export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ 
  size = 'md' 
}) => {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-gray-300 border-t-blue-500',
        {
          'h-4 w-4': size === 'sm',
          'h-6 w-6': size === 'md',
          'h-8 w-8': size === 'lg',
        }
      )}
    />
  );
};
```

## Quick Wins (быстрые улучшения)

### 1. Настройка инструментов (1 день)
- Установить и настроить Prettier
- Настроить import sorter
- Добавить pre-commit hooks

### 2. Базовые тесты (2-3 дня)
- Написать unit тесты для shared/lib
- Добавить component тесты для ключевых компонентов
- Настроить CI для запуска тестов

### 3. A11y улучшения (1 день)
- Добавить aria-label для всех интерактивных элементов
- Реализовать keyboard navigation
- Добавить focus management

### 4. Error handling (1 день)
- Добавить ErrorBoundary в корень приложения
- Создать компоненты для loading/error состояний
- Добавить retry логику для API запросов

## План внедрения

### Неделя 1: Инструменты и тесты
- День 1-2: Настройка Prettier, ESLint, import sorter
- День 3-4: Unit тесты для shared/lib
- День 5: Component тесты для features

### Неделя 2: UX и доступность
- День 1-2: A11y улучшения
- День 3-4: Error handling и loading states
- День 5: E2E тесты с Playwright

## Ожидаемые улучшения
- **Качество кода**: Единообразное форматирование и импорты
- **Надежность**: Покрытие тестами критических функций
- **Доступность**: Поддержка screen readers и keyboard navigation
- **UX**: Лучшая обработка ошибок и loading состояний
