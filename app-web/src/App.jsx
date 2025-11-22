import { useEffect, useState } from 'react';
import api from './services/api';

function App() {
  // Productos
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  // Auth
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  // Form producto (crear/editar)
  const [formProduct, setFormProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productFormError, setProductFormError] = useState('');

  // Cargar productos al montar
  useEffect(() => {
    fetchProducts();
  }, []);

  // Configurar token en axios y traer /auth/me
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchCurrentUser();
      localStorage.setItem('token', token);
    } else {
      delete api.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      setUser(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductsError('');

      const res = await api.get('/products');
      const data = res.data;

      if (Array.isArray(data)) {
        setProducts(data);
      } else if (Array.isArray(data.products)) {
        setProducts(data.products);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error al obtener productos:', error);
      setProductsError('No se pudieron cargar los productos.');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchCurrentUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch (error) {
      console.error('Error al obtener usuario actual:', error);
      setToken('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setAuthLoading(true);
      setAuthError('');

      const res = await api.post('/auth/login', { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      setEmail('');
      setPassword('');
    } catch (error) {
      console.error('Error en login:', error);
      const msg =
        error.response?.data?.message ||
        'No se pudo iniciar sesión. Verifica las credenciales.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
  };

  // Form producto
  const handleProductChange = (e) => {
    const { name, value } = e.target;
    setFormProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetProductForm = () => {
    setFormProduct({
      name: '',
      description: '',
      price: '',
      stock: '',
    });
    setEditingId(null);
    setProductFormError('');
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      setSavingProduct(true);
      setProductFormError('');

      const payload = {
        name: formProduct.name,
        description: formProduct.description,
        price: parseFloat(formProduct.price || 0),
        stock: parseInt(formProduct.stock || 0, 10),
      };

      if (!payload.name || !payload.description) {
        setProductFormError('Nombre y descripción son obligatorios.');
        setSavingProduct(false);
        return;
      }

      if (!token) {
        setProductFormError('Necesitas estar autenticado como admin.');
        setSavingProduct(false);
        return;
      }

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }

      await fetchProducts();
      resetProductForm();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      const msg =
        error.response?.data?.message || 'No se pudo guardar el producto.';
      setProductFormError(msg);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingId(product._id);
    setFormProduct({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
    });
    setProductFormError('');
  };

  const handleDeleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      '¿Seguro que deseas eliminar este producto?'
    );
    if (!confirmDelete) return;

    try {
      if (!token) {
        alert('Necesitas estar autenticado como admin.');
        return;
      }

      await api.delete(`/products/${id}`);
      await fetchProducts();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      alert(
        error.response?.data?.message || 'No se pudo eliminar el producto.'
      );
    }
  };

const isAdmin = user?.role === 'admin';
const showLeftColumn = !user || isAdmin;


  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        padding: '24px 32px',
      }}
    >
      {/* Header */}
      <header
        style={{
          width: '100%',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '32px' }}>
  Sistema de Catálogo de Productos – Admin y Cliente
</h1>

          <p style={{ margin: '4px 0', color: '#555' }}>
            Usuario común ve el catálogo. El admin puede crear, editar y
            eliminar productos.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          {user ? (
            <>
              <div style={{ fontSize: '14px', marginBottom: '4px' }}>
                Sesión iniciada como{' '}
                <strong>{user.name || user.email}</strong>{' '}
                <span
                  style={{
                    backgroundColor: isAdmin ? '#1e88e5' : '#9e9e9e',
                    color: '#fff',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    marginLeft: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  padding: '6px 12px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: '#e53935',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '14px',
                }}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <span style={{ fontSize: '14px', color: '#777' }}>
              No hay sesión iniciada
            </span>
          )}
        </div>
      </header>

      <main
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 1fr) minmax(320px, 2fr)',
          gap: '24px',
        }}
      >
        {/* Columna izquierda: login + panel admin */}
        <section>
          {/* Login: solo si NO hay sesión (admin o user) */}
          {!user && (
            <div
              style={{
                backgroundColor: '#fff',
                padding: '16px',
                borderRadius: '8px',
                marginBottom: '16px',
                boxShadow:
                  '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06)',
              }}
            >
              <h2 style={{ marginTop: 0, fontSize: '18px' }}>
                Autenticación
              </h2>

              {authError && (
                <div
                  style={{
                    backgroundColor: '#ffebee',
                    color: '#c62828',
                    padding: '8px',
                    borderRadius: '4px',
                    marginBottom: '8px',
                    fontSize: '14px',
                  }}
                >
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '8px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      marginBottom: 4,
                    }}
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                      fontSize: '14px',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      marginBottom: 4,
                    }}
                  >
                    Contraseña
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                      fontSize: '14px',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: '#1976d2',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  {authLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
                </button>

                <p
                  style={{
                    fontSize: '12px',
                    color: '#777',
                    marginTop: '8px',
                  }}
                >
                  Para probar como <strong>admin</strong>:
                  <br />
                  <strong>admin@example.com / admin123</strong>
                  <br />
                  <br />
                  Para probar como <strong>usuario cliente</strong>:
                  <br />
                  <strong>user@example.com / user123</strong>
                </p>
              </form>
            </div>
          )}

          {/* Panel admin: solo para role=admin */}
          {isAdmin && (
            <div
              style={{
                backgroundColor: '#fff',
                padding: '16px',
                borderRadius: '8px',
                boxShadow:
                  '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06)',
              }}
            >
              <h2 style={{ marginTop: 0, fontSize: '18px' }}>
                Panel de administración
              </h2>
              <p style={{ fontSize: '14px', color: '#555' }}>
                Crear o editar productos. Estos cambios son los que ve el
                usuario común en el catálogo.
              </p>

              {productFormError && (
                <div
                  style={{
                    backgroundColor: '#ffebee',
                    color: '#c62828',
                    padding: '8px',
                    borderRadius: '4px',
                    marginBottom: '8px',
                    fontSize: '14px',
                  }}
                >
                  {productFormError}
                </div>
              )}

              <form onSubmit={handleSubmitProduct}>
                <div style={{ marginBottom: '8px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      marginBottom: 4,
                    }}
                  >
                    Nombre
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formProduct.name}
                    onChange={handleProductChange}
                    required
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                      fontSize: '14px',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '8px' }}>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '14px',
                      marginBottom: 4,
                    }}
                  >
                    Descripción
                  </label>
                  <textarea
                    name="description"
                    value={formProduct.description}
                    onChange={handleProductChange}
                    required
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                      fontSize: '14px',
                      resize: 'vertical',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '14px',
                        marginBottom: 4,
                      }}
                    >
                      Precio
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="price"
                      value={formProduct.price}
                      onChange={handleProductChange}
                      required
                      style={{
                        width: '100%',
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        fontSize: '14px',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '14px',
                        marginBottom: 4,
                      }}
                    >
                      Stock
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={formProduct.stock}
                      onChange={handleProductChange}
                      required
                      style={{
                        width: '100%',
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        fontSize: '14px',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '4px',
                      border: 'none',
                      backgroundColor: '#2e7d32',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    {savingProduct
                      ? 'Guardando...'
                      : editingId
                      ? 'Actualizar producto'
                      : 'Crear producto'}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={resetProductForm}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        backgroundColor: '#fafafa',
                        cursor: 'pointer',
                        fontSize: '14px',
                      }}
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </section>

        {/* Columna derecha: catálogo visible para todos */}
        <section>
          <div
            style={{
              backgroundColor: '#fff',
              padding: '16px',
              borderRadius: '8px',
              boxShadow:
                '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06)',
            }}
          >
            <h2 style={{ marginTop: 0, fontSize: '18px' }}>Catálogo</h2>

            {loadingProducts && <p>Cargando productos...</p>}

            {productsError && (
              <div
                style={{
                  backgroundColor: '#ffebee',
                  color: '#c62828',
                  padding: '8px',
                  borderRadius: '4px',
                  marginBottom: '8px',
                  fontSize: '14px',
                }}
              >
                {productsError}
              </div>
            )}

            {!loadingProducts && products.length === 0 && (
              <p>No hay productos para mostrar.</p>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '12px',
                marginTop: '12px',
              }}
            >
              {products.map((product) => (
                <div
                  key={product._id}
                  style={{
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    padding: '12px',
                    backgroundColor: '#fafafa',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: '0 0 4px 0',
                        fontSize: '16px',
                      }}
                    >
                      {product.name}
                    </h3>
                    <p
                      style={{
                        margin: '0 0 8px 0',
                        fontSize: '14px',
                        color: '#555',
                      }}
                    >
                      {product.description}
                    </p>
                    <p
                      style={{
                        margin: '0 0 4px 0',
                        fontWeight: 'bold',
                      }}
                    >
                      ${product.price}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '14px',
                        color: '#777',
                      }}
                    >
                      Stock: {product.stock}
                    </p>
                  </div>

                  {isAdmin && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: '10px',
                        gap: '8px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleEditProduct(product)}
                        style={{
                          flex: 1,
                          padding: '6px 8px',
                          borderRadius: '4px',
                          border: '1px solid #1976d2',
                          backgroundColor: '#e3f2fd',
                          color: '#0d47a1',
                          cursor: 'pointer',
                          fontSize: '13px',
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product._id)}
                        style={{
                          flex: 1,
                          padding: '6px 8px',
                          borderRadius: '4px',
                          border: 'none',
                          backgroundColor: '#e53935',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '13px',
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
            <footer
        style={{
          marginTop: '24px',
          paddingTop: '12px',
          borderTop: '1px solid #ddd',
          textAlign: 'center',
          fontSize: '13px',
          color: '#666',
        }}
      >
        Proyecto final – Sistema de catálogo de productos · Augusto Elipinali · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export default App;
