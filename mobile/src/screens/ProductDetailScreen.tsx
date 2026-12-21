import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import api from "../services/api";
import { COLORS } from "../theme/colors";
import { useAuth } from "../context/AuthContext";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function ProductDetailScreen({ route, navigation }: any) {
  const { productId } = route.params;
  const { user } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/products/${productId}/`)
      .then((res) => setProduct(res.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [productId]);

  const handleAddToCart = async () => {
    if (!user) {
      Alert.alert("Sign In Required", "Please sign in from the Account tab to add items to your cart.");
      return;
    }
    try {
      await api.post("/cart/items/", { product_id: product.id, quantity: 1 });
      Alert.alert("Added to Cart", `${product.title} has been added to your cart.`, [
        { text: "View Cart", onPress: () => navigation.navigate("CartTab") },
        { text: "Continue" },
      ]);
    } catch {
      Alert.alert("Error", "Could not add item to cart.");
    }
  };

  if (loading) return <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />;
  if (!product) return <Text style={{ padding: 20 }}>Product not found.</Text>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <ConditionGradeBadge grade={product.condition_grade} />
        {product.is_inspected && <Text style={styles.inspected}>✓ ReCommerce Inspected</Text>}
      </View>

      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>₹{Number(product.selling_price).toLocaleString("en-IN")}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.label}>Seller</Text>
        <Text style={styles.value}>
          {product.seller_name} ({product.seller_verified ? "Verified Seller" : "Unverified"})
        </Text>
        <Text style={[styles.label, { marginTop: 8 }]}>Location</Text>
        <Text style={styles.value}>
          {product.location_city}, {product.location_state} ({product.postal_code})
        </Text>
      </View>

      <Text style={styles.desc}>{product.description}</Text>

      <TouchableOpacity onPress={handleAddToCart} style={styles.ctaBtn}>
        <Text style={styles.ctaText}>Add to Cart</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  inspected: { fontSize: 12, fontWeight: "700", color: COLORS.emerald },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  price: { fontSize: 26, fontWeight: "800", color: COLORS.primary },
  infoCard: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: { fontSize: 11, fontWeight: "600", color: COLORS.textMuted, textTransform: "uppercase" },
  value: { fontSize: 14, fontWeight: "600", color: COLORS.text, marginTop: 2 },
  desc: { fontSize: 14, lineHeight: 20, color: COLORS.textMuted },
  ctaBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  ctaText: { fontSize: 15, fontWeight: "800", color: "#0B1120" },
});
