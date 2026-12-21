import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { GRADE_BADGE_COLORS } from "../theme/colors";

export function ConditionGradeBadge({ grade }: { grade: string }) {
  const style = GRADE_BADGE_COLORS[grade] || GRADE_BADGE_COLORS.PARTS;
  return (
    <View style={[styles.badge, { backgroundColor: style.bg, borderColor: style.border }]}>
      <Text style={[styles.text, { color: style.text }]}>{style.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  text: {
    fontSize: 11,
    fontWeight: "700",
  },
});
