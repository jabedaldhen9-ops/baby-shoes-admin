import { useState } from 'react';
import { Plus, Search, Eye, Truck, Filter, Phone, MapPin } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { StatusBadge } from '@/components/ui/status-badge';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { Order, OrderStatus } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface OrderFormData {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  productId: string;
  color: string;
  size: string;
  quantity: number;
  notes: string;
}

const initialFormData: OrderFormData = {
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  productId: '',
  color: '',
  size: '',
  quantity: 1,
  notes: '',
};

const statusOptions: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'exchange'];

export default function Orders() {
  const { orders, products, addOrder, updateOrderStatus, getProductById } = useData();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [formData, setFormData] = useState<OrderFormData>(initialFormData);
  const [currentStep, setCurrentStep] = useState(1);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.phone.includes(searchQuery) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const selectedProduct = formData.productId ? getProductById(formData.productId) : null;
  const availableColors = selectedProduct?.variants.map(v => v.color) || [];
  const selectedVariant = selectedProduct?.variants.find(v => v.color === formData.color);
  const availableSizes = selectedVariant?.sizes || [];
  const selectedSize = availableSizes.find(s => s.size === formData.size);
  const maxQuantity = selectedSize?.quantity || 0;

  const openCreateModal = () => {
    setFormData(initialFormData);
    setCurrentStep(1);
    setIsModalOpen(true);
  };

  const openViewModal = (order: Order) => {
    setViewingOrder(order);
    setIsViewModalOpen(true);
  };

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    updateOrderStatus(orderId, newStatus);
    toast({
      title: 'Status Updated',
      description: `Order status changed to ${newStatus}`,
    });
  };

  const handleProductSelect = (productId: string) => {
    setFormData(prev => ({
      ...prev,
      productId,
      color: '',
      size: '',
      quantity: 1,
    }));
  };

  const handleColorSelect = (color: string) => {
    setFormData(prev => ({
      ...prev,
      color,
      size: '',
      quantity: 1,
    }));
  };

  const handleSubmit = () => {
    if (!formData.customerName || !formData.customerPhone || !formData.customerAddress) {
      toast({
        title: 'Error',
        description: 'Please fill in all customer details',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedProduct || !formData.color || !formData.size || formData.quantity <= 0) {
      toast({
        title: 'Error',
        description: 'Please select product, color, size and quantity',
        variant: 'destructive',
      });
      return;
    }

    if (formData.quantity > maxQuantity) {
      toast({
        title: 'Error',
        description: `Only ${maxQuantity} items available in stock`,
        variant: 'destructive',
      });
      return;
    }

    addOrder({
      customer: {
        name: formData.customerName,
        phone: formData.customerPhone,
        address: formData.customerAddress,
      },
      items: [{
        productId: formData.productId,
        productName: selectedProduct.name,
        color: formData.color,
        size: formData.size,
        quantity: formData.quantity,
        price: selectedProduct.sellPrice,
      }],
      totalAmount: selectedProduct.sellPrice * formData.quantity,
      status: 'pending',
      notes: formData.notes,
    });

    toast({
      title: 'Order Created',
      description: 'Order has been created successfully',
    });

    setIsModalOpen(false);
    setFormData(initialFormData);
  };

  return (
    <AdminLayout>
      <Header 
        title="Orders" 
        subtitle={`Manage customer orders (${orders.length} total)`}
      />
      
      <div className="p-6 space-y-6">
        {/* Actions Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, phone, or order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-input bg-background px-4 py-2 text-sm"
            >
              <option value="all">All Status</option>
              {statusOptions.map(status => (
                <option key={status} value={status} className="capitalize">{status}</option>
              ))}
            </select>
          </div>
          <Button onClick={openCreateModal} className="gradient-primary">
            <Plus className="mr-2 h-4 w-4" />
            Create Order
          </Button>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-card py-20 shadow-soft">
            <Truck className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 font-display text-xl font-semibold">No orders found</h3>
            <p className="mt-2 text-muted-foreground">
              {orders.length === 0 ? 'Create your first order to get started' : 'Try adjusting your search or filter'}
            </p>
            {orders.length === 0 && (
              <Button onClick={openCreateModal} className="mt-6 gradient-primary">
                <Plus className="mr-2 h-4 w-4" />
                Create First Order
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-card p-5 shadow-soft transition-all hover:shadow-elevated"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Order Info */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary">
                      {order.customer.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-foreground">{order.customer.name}</h3>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {order.customer.phone}
                        </span>
                        <span>ID: {order.id}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {order.customer.address}
                      </p>
                    </div>
                  </div>

                  {/* Order Details */}
                  <div className="flex flex-col gap-2 lg:items-end">
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">৳{order.totalAmount}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.items.length} item(s) • {format(new Date(order.createdAt), 'dd MMM yyyy, hh:mm a')}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status} className="capitalize">{status}</option>
                        ))}
                      </select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openViewModal(order)}
                      >
                        <Eye className="mr-1 h-4 w-4" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="mt-4 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item, index) => (
                      <div
                        key={index}
                        className="rounded-lg bg-muted/50 px-3 py-2 text-sm"
                      >
                        <span className="font-medium">{item.productName}</span>
                        <span className="ml-2 text-muted-foreground">
                          {item.color} / Size {item.size} × {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Courier Info */}
                {order.courier?.parcelId && (
                  <div className="mt-4 flex items-center gap-4 rounded-lg bg-success/5 p-3 border border-success/20">
                    <Truck className="h-5 w-5 text-success" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Parcel ID: {order.courier.parcelId}</p>
                      <p className="text-xs text-muted-foreground">{order.courier.provider}</p>
                    </div>
                    {order.courier.trackingLink && (
                      <a
                        href={order.courier.trackingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Track Parcel
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Order"
        subtitle={`Step ${currentStep} of 2`}
        size="lg"
      >
        {currentStep === 1 ? (
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Customer Information</h4>
            
            <div>
              <label className="text-sm font-medium">Customer Name *</label>
              <Input
                value={formData.customerName}
                onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                placeholder="Enter customer name"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Phone Number *</label>
              <Input
                value={formData.customerPhone}
                onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
                placeholder="01XXXXXXXXX"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Delivery Address *</label>
              <textarea
                value={formData.customerAddress}
                onChange={(e) => setFormData(prev => ({ ...prev, customerAddress: e.target.value }))}
                placeholder="Enter full delivery address"
                className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm resize-none"
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Notes (Optional)</label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any special instructions"
                className="mt-1"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <h4 className="font-medium text-foreground">Select Product</h4>

            {/* Product Selection */}
            <div>
              <label className="text-sm font-medium">Product *</label>
              <select
                value={formData.productId}
                onChange={(e) => handleProductSelect(e.target.value)}
                className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2"
              >
                <option value="">Select a product</option>
                {products.filter(p => p.status === 'active' && p.totalStock > 0).map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} - ৳{product.sellPrice} (Stock: {product.totalStock})
                  </option>
                ))}
              </select>
            </div>

            {/* Color Selection */}
            {selectedProduct && (
              <div>
                <label className="text-sm font-medium">Color *</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {availableColors.map(color => {
                    const variant = selectedProduct.variants.find(v => v.color === color);
                    const hasStock = variant?.sizes.some(s => s.quantity > 0);
                    return (
                      <button
                        key={color}
                        onClick={() => hasStock && handleColorSelect(color)}
                        disabled={!hasStock}
                        className={cn(
                          'rounded-lg px-4 py-2 text-sm font-medium transition-all',
                          formData.color === color
                            ? 'bg-primary text-primary-foreground'
                            : hasStock
                              ? 'bg-muted hover:bg-muted-foreground/10'
                              : 'bg-muted/50 text-muted-foreground cursor-not-allowed'
                        )}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {formData.color && (
              <div>
                <label className="text-sm font-medium">Size *</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {availableSizes.map(size => (
                    <button
                      key={size.size}
                      onClick={() => size.quantity > 0 && setFormData(prev => ({ ...prev, size: size.size, quantity: 1 }))}
                      disabled={size.quantity <= 0}
                      className={cn(
                        'rounded-lg px-4 py-2 text-sm font-medium transition-all',
                        formData.size === size.size
                          ? 'bg-primary text-primary-foreground'
                          : size.quantity > 0
                            ? 'bg-muted hover:bg-muted-foreground/10'
                            : 'bg-muted/50 text-muted-foreground cursor-not-allowed line-through'
                      )}
                    >
                      {size.size} ({size.quantity})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {formData.size && (
              <div>
                <label className="text-sm font-medium">Quantity * (Max: {maxQuantity})</label>
                <Input
                  type="number"
                  min={1}
                  max={maxQuantity}
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    quantity: Math.min(Number(e.target.value), maxQuantity) 
                  }))}
                  className="mt-1 w-32"
                />
              </div>
            )}

            {/* Order Summary */}
            {selectedProduct && formData.size && (
              <div className="rounded-xl bg-muted/50 p-4">
                <h5 className="font-medium mb-3">Order Summary</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Product:</span>
                    <span className="font-medium">{selectedProduct.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Variant:</span>
                    <span>{formData.color} / Size {formData.size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price:</span>
                    <span>৳{selectedProduct.sellPrice} × {formData.quantity}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                    <span>Total:</span>
                    <span className="text-primary">৳{selectedProduct.sellPrice * formData.quantity}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter>
          {currentStep === 2 && (
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Back
            </Button>
          )}
          {currentStep === 1 ? (
            <Button 
              onClick={() => setCurrentStep(2)} 
              className="gradient-primary"
              disabled={!formData.customerName || !formData.customerPhone || !formData.customerAddress}
            >
              Next: Select Product
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit} 
              className="gradient-primary"
              disabled={!formData.productId || !formData.color || !formData.size || formData.quantity <= 0}
            >
              Create Order
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* View Order Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={`Order ${viewingOrder?.id || ''}`}
        subtitle={viewingOrder ? format(new Date(viewingOrder.createdAt), 'dd MMMM yyyy, hh:mm a') : ''}
        size="lg"
      >
        {viewingOrder && (
          <div className="space-y-6">
            {/* Customer Details */}
            <div className="rounded-xl bg-muted/50 p-4">
              <h4 className="font-medium mb-3">Customer Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium">{viewingOrder.customer.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a href={`tel:${viewingOrder.customer.phone}`} className="text-primary hover:underline">
                    {viewingOrder.customer.phone}
                  </a>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span>{viewingOrder.customer.address}</span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h4 className="font-medium mb-3">Order Items</h4>
              <div className="space-y-3">
                {viewingOrder.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between rounded-xl bg-muted/50 p-4">
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.color} / Size {item.size} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-bold">৳{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-border pt-4">
                <span className="font-medium">Total Amount</span>
                <span className="text-xl font-bold text-primary">৳{viewingOrder.totalAmount}</span>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current Status</span>
              <StatusBadge status={viewingOrder.status} />
            </div>

            {/* Notes */}
            {viewingOrder.notes && (
              <div className="rounded-xl bg-muted/50 p-4">
                <h4 className="font-medium mb-2">Notes</h4>
                <p className="text-sm text-muted-foreground">{viewingOrder.notes}</p>
              </div>
            )}

            {/* Courier Info */}
            {viewingOrder.courier?.parcelId && (
              <div className="rounded-xl bg-success/5 p-4 border border-success/20">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Truck className="h-5 w-5 text-success" />
                  Courier Information
                </h4>
                <div className="space-y-2 text-sm">
                  <p>Provider: {viewingOrder.courier.provider}</p>
                  <p>Parcel ID: {viewingOrder.courier.parcelId}</p>
                  {viewingOrder.courier.trackingLink && (
                    <a
                      href={viewingOrder.courier.trackingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-primary hover:underline"
                    >
                      View Tracking →
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <ModalFooter>
          <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>
    </AdminLayout>
  );
}
