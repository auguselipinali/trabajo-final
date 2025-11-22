import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import axios from "axios";

// AJUSTÁ ESTA URL SEGÚN CÓMO PRUEBES
const API_BASE_URL = "http://localhost:4000/api";
// Si vas a probar desde el CELU físico en la misma WiFi, usá algo así:
// const API_BASE_URL = "http://TU_IP_LOCAL:4000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

type User = {
  name?: string;
  email: string;
  role: "user" | "admin";
};

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
};

export default function HomeScreen() {
  // Auth
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState("");

  // Productos
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");

  // Form producto (crear / editar)
  const [formProduct, setFormProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productFormError, setProductFormError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductsError("");

      const res = await api.get("/products");
      const data = res.data;

      if (Array.isArray(data)) {
        setProducts(data as Product[]);
      } else if (Array.isArray(data.products)) {
        setProducts(data.products as Product[]);
      } else {
        setProducts([]);
      }
    } catch (error: any) {
      console.error("Error al obtener productos:", error.message);
      setProductsError("No se pudieron cargar los productos.");
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleLogin = async () => {
    try {
      setAuthLoading(true);
      setAuthError("");

      const res = await api.post("/auth/login", { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      setEmail("");
      setPassword("");
    } catch (error: any) {
      console.error("Error en login:", error.message);
      const msg =
        error.response?.data?.message ||
        "No se pudo iniciar sesión. Verifica las credenciales.";
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken("");
    setUser(null);
  };

  const resetProductForm = () => {
    setFormProduct({
      name: "",
      description: "",
      price: "",
      stock: "",
    });
    setEditingId(null);
    setProductFormError("");
  };

  const handleSaveProduct = async () => {
    if (!user || user.role !== "admin") {
      setProductFormError("Solo el admin puede crear o editar productos.");
      return;
    }

    const price = parseFloat(formProduct.price || "0");
    const stock = parseInt(formProduct.stock || "0", 10);

    if (!formProduct.name || !formProduct.description) {
      setProductFormError("Nombre y descripción son obligatorios.");
      return;
    }

    try {
      setSavingProduct(true);
      setProductFormError("");

      const payload = {
        name: formProduct.name,
        description: formProduct.description,
        price,
        stock,
      };

      if (editingId) {
        // actualizar
        await api.put(`/products/${editingId}`, payload);
      } else {
        // crear
        await api.post("/products", payload);
      }

      await fetchProducts();
      resetProductForm();
    } catch (error: any) {
      console.error("Error al guardar producto:", error.message);
      const msg =
        error.response?.data?.message ||
        "No se pudo guardar el producto.";
      setProductFormError(msg);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingId(product._id);
    setFormProduct({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
    });
    setProductFormError("");
  };

  const handleDeleteProduct = async (id: string) => {
    if (!user || user.role !== "admin") {
      Alert.alert("Permiso denegado", "Solo el admin puede eliminar productos.");
      return;
    }

    Alert.alert(
      "Eliminar producto",
      "¿Seguro que deseas eliminar este producto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/products/${id}`);
              await fetchProducts();
            } catch (error: any) {
              console.error("Error al eliminar producto:", error.message);
              Alert.alert(
                "Error",
                error.response?.data?.message ||
                  "No se pudo eliminar el producto."
              );
            }
          },
        },
      ]
    );
  };

  const isAdmin = user?.role === "admin";

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productDescription}>{item.description}</Text>
      <Text style={styles.productPrice}>${item.price}</Text>
      <Text style={styles.productStock}>Stock: {item.stock}</Text>

      {isAdmin && (
        <View style={styles.productActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleEditProduct(item)}
          >
            <Text style={styles.editButtonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteProduct(item._id)}
          >
            <Text style={styles.deleteButtonText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header / sesión */}
        <View style={styles.header}>
          <Text style={styles.title}>Catálogo de Productos (Mobile)</Text>
          {user ? (
            <View style={styles.userInfo}>
              <Text style={styles.userText}>
                Sesión: {user.name || user.email} ({user.role})
              </Text>
              <Button
                title="Cerrar sesión"
                color="#e53935"
                onPress={handleLogout}
              />
            </View>
          ) : (
            <Text style={styles.userText}>No hay sesión iniciada</Text>
          )}
        </View>

{/* Login: solo si NO hay usuario */}
{!user && (
  <View style={styles.card}>
    <Text style={styles.sectionTitle}>Iniciar sesión</Text>

    {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

    <TextInput
      style={styles.input}
      placeholder="Email"
      autoCapitalize="none"
      keyboardType="email-address"
      value={email}
      onChangeText={setEmail}
    />

    <TextInput
      style={styles.input}
      placeholder="Contraseña"
      secureTextEntry
      value={password}
      onChangeText={setPassword}
    />

    <Button
      title={authLoading ? "Iniciando..." : "Iniciar sesión"}
      onPress={handleLogin}
      disabled={authLoading}
    />

    <Text style={styles.helperText}>
      Admin de prueba: admin@example.com / admin123
    </Text>
  </View>
)}


        {/* Panel admin: crear / editar */}
        {isAdmin && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Panel admin: crear / editar producto
            </Text>
            <Text style={styles.helperText}>
              Estos cambios se reflejan en el catálogo que ve el usuario común.
            </Text>

            {productFormError ? (
              <Text style={styles.errorText}>{productFormError}</Text>
            ) : null}

            <TextInput
              style={styles.input}
              placeholder="Nombre"
              value={formProduct.name}
              onChangeText={(text) =>
                setFormProduct((prev) => ({ ...prev, name: text }))
              }
            />

            <TextInput
              style={[styles.input, { height: 70 }]}
              multiline
              placeholder="Descripción"
              value={formProduct.description}
              onChangeText={(text) =>
                setFormProduct((prev) => ({ ...prev, description: text }))
              }
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <TextInput
                  style={styles.input}
                  placeholder="Precio"
                  keyboardType="numeric"
                  value={formProduct.price}
                  onChangeText={(text) =>
                    setFormProduct((prev) => ({ ...prev, price: text }))
                  }
                />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <TextInput
                  style={styles.input}
                  placeholder="Stock"
                  keyboardType="numeric"
                  value={formProduct.stock}
                  onChangeText={(text) =>
                    setFormProduct((prev) => ({ ...prev, stock: text }))
                  }
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <Button
                  title={
                    savingProduct
                      ? "Guardando..."
                      : editingId
                      ? "Actualizar producto"
                      : "Crear producto"
                  }
                  onPress={handleSaveProduct}
                  disabled={savingProduct}
                  color="#2e7d32"
                />
              </View>

              {editingId && (
                <View style={{ flex: 1, marginLeft: 6 }}>
                  <Button title="Cancelar edición" onPress={resetProductForm} />
                </View>
              )}
            </View>
          </View>
        )}

        {/* Lista de productos */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Productos</Text>

          {loadingProducts && (
            <ActivityIndicator size="large" color="#1976d2" />
          )}

          {productsError ? (
            <Text style={styles.errorText}>{productsError}</Text>
          ) : null}

          {!loadingProducts && products.length === 0 ? (
            <Text>No hay productos para mostrar.</Text>
          ) : (
            <FlatList
              data={products}
              keyExtractor={(item) => item._id}
              renderItem={renderProduct}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
  },
  userInfo: {
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userText: {
    fontSize: 14,
    color: "#555",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: "#777",
    marginTop: 4,
    marginBottom: 4,
  },
  errorText: {
    color: "#c62828",
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 14,
    color: "#555",
    marginBottom: 4,
  },
  productPrice: {
    fontWeight: "bold",
    marginBottom: 2,
  },
  productStock: {
    fontSize: 13,
    color: "#777",
    marginBottom: 8,
  },
  productActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#e3f2fd",
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: "center",
    marginRight: 4,
  },
  editButtonText: {
    color: "#0d47a1",
    fontWeight: "600",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#e53935",
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: "center",
    marginLeft: 4,
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
});
