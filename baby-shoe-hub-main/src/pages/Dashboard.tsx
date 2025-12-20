import { 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  AlertTriangle,
  Truck,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatCard } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { useData } from '@/contexts/DataContext';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { getStats, getRecentOrders, getLowStockProducts } = useData();
  const stats = getStats();
  const recentOrders = getRecentOrders(5);
  const lowStockProducts = getLowStockProducts();

  return (
    <AdminLayout>
      <Header 
        title="Dashboard" 
        subtitle="Welcome back! Here's what's happening with your store."
      />
      
      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            icon={Package}
            variant="primary"
          />
          <StatCard
            title="Total Stock"
            value={stats.totalStock}
            icon={TrendingUp}
            variant="success"
          />
          <StatCard
            title="Today's Orders"
            value={stats.todayOrders}
            icon={ShoppingCart}
            variant="warning"
          />
          <StatCard
            title="Today's Sales"
            value={`৳${stats.todaySales.toLocaleString()}`}
            icon={TrendingUp}
            variant="default"
          />
        </div>

        {/* Order Stats */}
        <div className="grid gap-6 md:grid-cols-4">
          <div className="rounded-2xl bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.pendingOrders}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.deliveredOrders}</p>
                <p className="text-sm text-muted-foreground">Delivered</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.cancelledOrders}</p>
                <p className="text-sm text-muted-foreground">Cancelled</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
                <AlertTriangle className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.lowStockProducts}</p>
                <p className="text-sm text-muted-foreground">Low Stock</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Orders */}
          <div className="rounded-2xl bg-card p-6 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Recent Orders</h3>
              <a href="/orders" className="text-sm font-medium text-primary hover:underline">
                View All
              </a>
            </div>
            
            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShoppingCart className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 font-medium text-muted-foreground">No orders yet</p>
                <p className="text-sm text-muted-foreground/70">Orders will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-xl bg-muted/50 p-4 transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 font-medium text-primary">
                        {order.customer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{order.customer.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.items.length} item(s) • ৳{order.totalAmount}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={order.status} />
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alert */}
          <div className="rounded-2xl bg-card p-6 shadow-soft">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Low Stock Alert</h3>
              <a href="/products" className="text-sm font-medium text-primary hover:underline">
                Manage Stock
              </a>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle className="h-12 w-12 text-success/50" />
                <p className="mt-4 font-medium text-muted-foreground">All stock levels are good!</p>
                <p className="text-sm text-muted-foreground/70">No products running low</p>
              </div>
            ) : (
              <div className="space-y-4">
                {lowStockProducts.slice(0, 5).map((product) => {
                  const lowVariants = product.variants.flatMap(v => 
                    v.sizes.filter(s => s.quantity > 0 && s.quantity <= 5).map(s => ({
                      color: v.color,
                      size: s.size,
                      quantity: s.quantity,
                    }))
                  );
                  
                  return (
                    <div
                      key={product.id}
                      className="flex items-center justify-between rounded-xl bg-warning/5 p-4 border border-warning/20"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                          <AlertTriangle className="h-5 w-5 text-warning" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{product.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {lowVariants.map(v => `${v.color}-${v.size}: ${v.quantity}`).join(', ')}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                        Low Stock
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
