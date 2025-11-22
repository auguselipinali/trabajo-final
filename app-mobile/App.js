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
} from "react-native";
import axios from "axios";

// AJUSTA ESTA CONSTANTE SEGÚN CÓMO PRUEBES
const API_BASE_URL = "http://localhost:4000/api";
// Si probás desde un celular físico en la misma red, usá algo así:
// const API_BASE_URL = "http://192.168.0.15:4000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

export default function App() {
  // Auth
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  // Productos
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");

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
        setProducts(data);
      } else if (Array.isArray(data.products)) {
        setProducts(data.products);
      } else {
        setProducts([]);
      }
    } catch (error) {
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
    } catch (error) {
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

  const handleDeleteProduct = async (id) => {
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
            } catch (error) {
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

  const renderProduct = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productDescription}>{item.description}</Text>
      <Text style={styles.productPrice}>${item.price}</Text>
      <Text style={styles.productStock}>Stock: {item.stock}</Text>

      {isAdmin && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteProduct(item._id)}
        >
          <Text style={styles.deleteButtonText}>Eliminar (admin)</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header / Estado de sesión */}
      <View style={styles.header}>
        <Text style={styles.title}>Catálogo de Productos</Text>
        {user ? (
          <View style={styles.userInfo}>
            <Text style={styles.userText}>
              Sesión: {user.name || user.email} ({user.role})
            </Text>
            <Button title="Cerrar sesión" color="#e53935" onPress={handleLogout} />
          </View>
        ) : (
          <Text style={styles.userText}>No hay sesión iniciada</Text>
        )}
      </View>

      {/* Login */}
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
          Para probar admin: admin@example.com / admin123
        </Text>
      </View>

      {/* Lista de productos */}
      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Productos</Text>

        {loadingProducts && <ActivityIndicator size="large" color="#1976d2" />}

        {productsError ? (
          <Text style={styles.errorText}>{productsError}</Text>
        ) : null}

        {!loadingProducts && products.length === 0 ? (
          <Text>No hay productos para mostrar.</Text>
        ) : null}

        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          renderItem={renderProduct}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      </View>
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
    marginTop: 6,
  },
  listContainer: {
    flex: 1,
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
  deleteButton: {
    backgroundColor: "#e53935",
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
