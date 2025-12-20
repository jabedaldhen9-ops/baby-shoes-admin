import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Order, CourierSettings, DashboardStats } from '@/types';

interface DataContextType {
  products: Product[];
  orders: Order[];
  courierSettings: CourierSettings;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'totalStock'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  updateCourierSettings: (settings: CourierSettings) => void;
  getStats: () => DashboardStats;
  getProductById: (id: string) => Product | undefined;
  getLowStockProducts: () => Product[];
  getRecentOrders: (limit?: number) => Order[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'babyShoeAdmin_products',
  ORDERS: 'babyShoeAdmin_orders',
  COURIER: 'babyShoeAdmin_courier',
};

export function DataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [courierSettings, setCourierSettings] = useState<CourierSettings>({
    provider: 'Steadfast',
    apiKey: '',
    secretKey: '',
    baseUrl: 'https://portal.steadfast.com.bd/api/v1',
    defaultCod: true,
    pickupAddress: '',
  });

  // Load data from localStorage on mount
  useEffect(() => {
    const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
    const savedCourier = localStorage.getItem(STORAGE_KEYS.COURIER);

    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedCourier) setCourierSettings(JSON.parse(savedCourier));
  }, []);

  // Save products to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  // Save orders to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  // Save courier settings to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COURIER, JSON.stringify(courierSettings));
  }, [courierSettings]);

  const calculateTotalStock = (variants: Product['variants']): number => {
    return variants.reduce((total, variant) => {
      return total + variant.sizes.reduce((sizeTotal, size) => sizeTotal + size.quantity, 0);
    }, 0);
  };

  const addProduct = (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'totalStock'>) => {
    const newProduct: Product = {
      ...productData,
      id: `PROD-${Date.now()}`,
      totalStock: calculateTotalStock(productData.variants),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: string, productData: Partial<Product>) => {
    setProducts(prev => prev.map(product => {
      if (product.id === id) {
        const updated = { ...product, ...productData, updatedAt: new Date().toISOString() };
        if (productData.variants) {
          updated.totalStock = calculateTotalStock(productData.variants);
        }
        return updated;
      }
      return product;
    }));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(product => product.id !== id));
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Deduct stock for each item
    orderData.items.forEach(item => {
      setProducts(prev => prev.map(product => {
        if (product.id === item.productId) {
          const updatedVariants = product.variants.map(variant => {
            if (variant.color === item.color) {
              return {
                ...variant,
                sizes: variant.sizes.map(size => {
                  if (size.size === item.size) {
                    return { ...size, quantity: Math.max(0, size.quantity - item.quantity) };
                  }
                  return size;
                }),
              };
            }
            return variant;
          });
          return {
            ...product,
            variants: updatedVariants,
            totalStock: calculateTotalStock(updatedVariants),
            updatedAt: new Date().toISOString(),
          };
        }
        return product;
      }));
    });

    setOrders(prev => [...prev, newOrder]);
  };

  const updateOrder = (id: string, orderData: Partial<Order>) => {
    setOrders(prev => prev.map(order => {
      if (order.id === id) {
        return { ...order, ...orderData, updatedAt: new Date().toISOString() };
      }
      return order;
    }));
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    updateOrder(id, { status });
  };

  const updateCourierSettings = (settings: CourierSettings) => {
    setCourierSettings(settings);
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find(p => p.id === id);
  };

  const getLowStockProducts = (): Product[] => {
    return products.filter(product => {
      return product.variants.some(variant => 
        variant.sizes.some(size => size.quantity > 0 && size.quantity <= 5)
      );
    });
  };

  const getRecentOrders = (limit: number = 5): Order[] => {
    return [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  };

  const getStats = (): DashboardStats => {
    const today = new Date().toDateString();
    const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);

    return {
      totalProducts: products.length,
      totalStock: products.reduce((sum, p) => sum + p.totalStock, 0),
      todayOrders: todayOrders.length,
      todaySales: todayOrders
        .filter(o => o.status === 'delivered')
        .reduce((sum, o) => sum + o.totalAmount, 0),
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      deliveredOrders: orders.filter(o => o.status === 'delivered').length,
      cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
      lowStockProducts: getLowStockProducts().length,
    };
  };

  return (
    <DataContext.Provider value={{
      products,
      orders,
      courierSettings,
      addProduct,
      updateProduct,
      deleteProduct,
      addOrder,
      updateOrder,
      updateOrderStatus,
      updateCourierSettings,
      getStats,
      getProductById,
      getLowStockProducts,
      getRecentOrders,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
