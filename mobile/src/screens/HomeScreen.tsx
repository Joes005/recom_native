import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../services/api";
import { COLORS } from "../theme/colors";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function HomeScreen({ navigation }: any) {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/categories/")
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : res.data.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { ordering: "-created_at" };
    if (search.trim()) params.search = search.trim();
    if (selectedCat) params.category = selectedCat;

    api
      .get("/products/", { params })
      .then((res) => setProducts(res.data.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, selectedCat]);

  return (
    <View style={styles.container}>
      {/* Midnight Navy Header + Search */}
      <View style={styles.header}>
        <Text style={styles.brand}>ReCommerce</Text>
        <Text style={styles.subtitle}>Tamil Nadu Verified Pre-Owned Marketplace</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search phones, laptops, furniture..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />
      </View>

      {/* Category Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catBar}>
        <TouchableOpacity
          onPress={() => setSelectedCat("")}
          style={[styles.catPill, !selectedCat && styles.catPillActive]}
        >
          <Text style={[styles.catText, !selectedCat && styles.catTextActive]}>All</Text>
        </TouchableOpacity>
        {categories.map((cat) => {
          const active = selectedCat === cat.slug;
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setSelectedCat(active ? "" : cat.slug)}
              style={[styles.catPill, active && styles.catPillActive]}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No active listings found</Text>
              <Text style={styles.emptySub}>Try another search or category.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate("ProductDetail", { productId: item.id })}
              style={styles.card}
            >
              <View style={styles.cardRow}>
                <ConditionGradeBadge grade={item.condition_grade} />
                {item.is_inspected && <Text style={styles.inspectedTag}>✓ Inspected</Text>}
              </View>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>₹{Number(item.selling_price).toLocaleString("en-IN")}</Text>
                <Text style={styles.city}>{item.location_city}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { backgroundColor: COLORS.secondary, padding: 16, paddingTop: 18, gap: 6 },
  brand: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  subtitle: { color: "#A5B4FC", fontSize: 12, marginBottom: 6 },
  searchInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  catBar: { maxHeight: 52, paddingHorizontal: 12, paddingVertical: 8 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  catPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  catTextActive: { color: "#FFFFFF" },
  listContent: { padding: 14, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  cardRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  inspectedTag: { fontSize: 11, fontWeight: "700", color: COLORS.emerald },
  cardTitle: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  price: { fontSize: 17, fontWeight: "800", color: COLORS.primary },
  city: { fontSize: 12, color: COLORS.textMuted },
  emptyBox: { padding: 40, alignItems: "center", gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textMuted },
});
