import { useThemeStore } from '@/shared/lib/themeStore';
import Button from '@/shared/ui/button/Button';

const ToggleTheme = () => {
  const { variant, setVariant } = useThemeStore();

  function toggleTheme() {
    setVariant(variant === 'ozon' ? 'wb' : 'ozon');
  }

  return <Button onClick={toggleTheme}>ToggleTheme</Button>;
}

export default ToggleTheme;
