import { useEffect } from 'react';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * The time left of a code as a ring that empties smoothly (not in one-second steps) until the
 * code changes. `period` and `counter` say which window is running; the ring starts over with each.
 */
export function Ring({
  period,
  counter,
  color,
  size = 28,
  stroke = 3.5,
}: {
  period: number;
  counter: number;
  /** A hex colour (SVG does not take system colours). */
  color: string;
  size?: number;
  stroke?: number;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const left = useSharedValue(1);

  useEffect(() => {
    const window = period * 1000;
    const remaining = window - (Date.now() % window);
    cancelAnimation(left);
    left.value = remaining / window;
    left.value = withTiming(0, { duration: remaining, easing: Easing.linear });
  }, [period, counter, left]);

  const animated = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - left.value),
  }));

  return (
    <Svg width={size} height={size} accessible={false}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(120,120,128,0.24)"
        strokeWidth={stroke}
        fill="none"
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${circumference} ${circumference}`}
        animatedProps={animated}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}
