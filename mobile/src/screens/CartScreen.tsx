import React, { useCallback, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";
import { COLORS } from "../theme/colors";
import { useAuth } from "../context/AuthContext";

export function CartScreen() {
  const { user } = useAuth();
  const [cart, setCart] = useState<any>({ items: [], subtotal: "0.00" });

  const loadCart = useCallback(() => {
    if (!user) return;
    api
      .get("/cart/")
      .then((res) => setCart(res.data.data))
      .catch(() => setCart({ items: [], subtotal: "0.00" }));
  }, [user]);

  useFocusEffect(loadCart);

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Sign in to view your Cart</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cart.items || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{item.product_detail?.title}</Text>
              <Text style={styles.itemSub}>Qty: {item.quantity}</Text>
            </View>
            <Text style={styles.itemPrice}>₹{Number(item.line_total).toLocaleString("en-IN")}</Text>
          </View>
        )}
      />
      {cart.items?.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.subtotal}>Subtotal: ₹{Number(cart.subtotal).toLocaleString("en-IN")}</Text>
          <TouchableOpacity style={styles.checkoutBtn}>
            <Text style={styles.checkoutText}>Proceed to Checkout</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textMuted },
  list: { padding: 14, gap: 10 },
  itemCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemTitle: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  itemSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontSize: 15, fontWeight: "800", color: COLORS.primary },
  footer: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  subtotal: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  checkoutText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});
