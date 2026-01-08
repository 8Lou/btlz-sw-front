import useBaseMeasure, { Options } from 'react-use-measure';

type Props = {
  enabled: boolean;
} & Options;

export function useMeasure({ enabled = true, ...rest }: Props) {
  const [ref, rect] = useBaseMeasure({ ...rest });

  return [enabled ? ref : null, enabled ? rect : null] as const;
}
