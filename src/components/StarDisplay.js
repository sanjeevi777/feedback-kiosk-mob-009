import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RATING_SCALE } from '../constants/ratings';
import { COLORS } from '../constants/theme';

export default function StarDisplay({ rating = 0, size = 18 }) {
  const rounded = Math.round(rating);

  return (
    <View
      style={styles.row}
      accessibilityLabel={`${rating} out of 5 stars`}
      accessible
    >
      {RATING_SCALE.map((star) => {
        const isFilled = star <= rounded;
        return (
          <Ionicons
            key={star}
            name={isFilled ? 'star' : 'star-outline'}
            size={size}
            color={isFilled ? COLORS.starFilled : COLORS.starEmpty}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
});
