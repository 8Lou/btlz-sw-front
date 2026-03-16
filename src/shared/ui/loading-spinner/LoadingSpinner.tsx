export default function LoadingSpinner({ size = 24, color = 'var(--color-primary-500, #762ADA)' }) {
  const segments = Array.from({ length: 12 }, (_, i) => i);

  // Вычисляем пропорции лучей относительно базового размера (size):
  const thickness = Math.max(2, size * 0.0625); // Толщина луча (1/16 от размера)
  const height = size * 0.25; // Длина луча (1/4 от размера)
  const armRadius = size * 0.625; // Внешний радиус спиннера
  const minArmRadius = armRadius * 0.75; // Внутренний отступ (пустота в центре)

  return (
    <div style={{ width: size, height: size }} className="relative inline-block">
      {segments.map((i) => (
        <div
          key={i}
          className="absolute top-1/2 left-1/2"
          style={{
            width: thickness,
            height: height,
            transformOrigin: `center ${minArmRadius}px`,
            transform: `translateX(-50%) translateY(-${minArmRadius}px) rotate(${i * 30}deg)`,
          }}
        >
          <span
            className="inline-block absolute rounded-full left-0 bottom-0"
            style={{
              width: thickness,
              height: height,
              background: color,
              animation: 'loading-spinner-spinfade 1.3s ease-in-out infinite',

              // Равномерно распределяем задержку (1.3 сек) по 12 лучам для эффекта кругового затухания
              animationDelay: `${1.3 * (-(11 - i) * (1 / 12))}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
