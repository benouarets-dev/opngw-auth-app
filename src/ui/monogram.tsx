import { StyleSheet, Text, View } from 'react-native';

import { monogram } from './look';

/** A service's icon: its initials on a rounded square in a colour fixed by its name. */
export function Monogram({ name, size = 40 }: { name: string; size?: number }) {
  const mark = monogram(name);
  return (
    <View
      accessible={false}
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: size * 0.225,
          backgroundColor: mark.color,
        },
      ]}>
      <Text style={[styles.text, { fontSize: size * 0.4 }]} allowFontScaling={false}>
        {mark.initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderCurve: 'continuous' },
  text: { color: 'white', fontWeight: '700', letterSpacing: 0.5 },
});
