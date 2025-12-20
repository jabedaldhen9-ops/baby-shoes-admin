import { useState } from 'react';
import { Plus, Search, Edit, Trash2, Package, Eye, Filter } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { Product, ProductVariant } from '@/types';
import { cn } from '@/lib/utils';

interface ProductFormData {
  name: string;
  category: 'boy' | 'girl' | 'unisex';
  ageRange: string;
  buyPrice: number;
  sellPrice: number;
  variants: ProductVariant[];
  images: string[];
  status: 'active' | 'inactive';
}

const initialFormData: ProductFormData = {
  name: '',
  category: 'unisex',
  ageRange: '3 months - 5 years',
  buyPrice: 0,
  sellPrice: 0,
  variants: [{ color: '', sizes: [{ size: '', quantity: 0 }] }],
  images: [],
  status: 'active',
};

const ageRanges = [
  '3 months - 1 year',
  '1 - 2 years',
  '2 - 3 years',
  '3 - 4 years',
  '4 - 5 years',
  '3 months - 5 years',
];

export default function Products() {
  const { products, addProduct, updateProduct, deleteProduct } = useData();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [currentStep, setCurrentStep] = useState(1);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(initialFormData);
    setCurrentStep(1);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      ageRange: product.ageRange,
      buyPrice: product.buyPrice,
      sellPrice: product.sellPrice,
      variants: product.variants,
      images: product.images,
      status: product.status,
    });
    setCurrentStep(1);
    setIsModalOpen(true);
  };

  const openViewModal = (product: Product) => {
    setViewingProduct(product);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (product: Product) => {
    setDeletingProduct(product);
    setIsDeleteModalOpen(true);
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { color: '', sizes: [{ size: '', quantity: 0 }] }],
    }));
  };

  const handleRemoveVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleAddSize = (variantIndex: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => {
        if (i === variantIndex) {
          return {
            ...variant,
            sizes: [...variant.sizes, { size: '', quantity: 0 }],
          };
        }
        return variant;
      }),
    }));
  };

  const handleRemoveSize = (variantIndex: number, sizeIndex: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => {
        if (i === variantIndex) {
          return {
            ...variant,
            sizes: variant.sizes.filter((_, si) => si !== sizeIndex),
          };
        }
        return variant;
      }),
    }));
  };

  const handleVariantChange = (variantIndex: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => {
        if (i === variantIndex) {
          return { ...variant, [field]: value };
        }
        return variant;
      }),
    }));
  };

  const handleSizeChange = (variantIndex: number, sizeIndex: number, field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((variant, i) => {
        if (i === variantIndex) {
          return {
            ...variant,
            sizes: variant.sizes.map((size, si) => {
              if (si === sizeIndex) {
                return { ...size, [field]: value };
              }
              return size;
            }),
          };
        }
        return variant;
      }),
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || formData.sellPrice <= 0) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, formData);
      toast({
        title: 'Success',
        description: 'Product updated successfully',
      });
    } else {
      addProduct(formData);
      toast({
        title: 'Success',
        description: 'Product added successfully',
      });
    }

    setIsModalOpen(false);
    setFormData(initialFormData);
  };

  const handleDelete = () => {
    if (deletingProduct) {
      deleteProduct(deletingProduct.id);
      toast({
        title: 'Deleted',
        description: 'Product deleted successfully',
      });
      setIsDeleteModalOpen(false);
      setDeletingProduct(null);
    }
  };

  return (
    <AdminLayout>
      <Header 
        title="Products" 
        subtitle={`Manage your inventory (${products.length} products)`}
      />
      
      <div className="p-6 space-y-6">
        {/* Actions Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-input bg-background px-4 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="boy">Boy</option>
              <option value="girl">Girl</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>
          <Button onClick={openAddModal} className="gradient-primary">
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-card py-20 shadow-soft">
            <Package className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 font-display text-xl font-semibold">No products found</h3>
            <p className="mt-2 text-muted-foreground">
              {products.length === 0 ? 'Add your first product to get started' : 'Try adjusting your search or filter'}
            </p>
            {products.length === 0 && (
              <Button onClick={openAddModal} className="mt-6 gradient-primary">
                <Plus className="mr-2 h-4 w-4" />
                Add First Product
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group rounded-2xl bg-card p-4 shadow-soft transition-all hover:shadow-elevated"
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package className="h-12 w-12 text-muted-foreground/50" />
                    </div>
                  )}
                  
                  {/* Category Badge */}
                  <span className={cn(
                    'absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium',
                    product.category === 'boy' ? 'bg-primary/90 text-primary-foreground' :
                    product.category === 'girl' ? 'bg-pink-500 text-white' :
                    'bg-accent/90 text-accent-foreground'
                  )}>
                    {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                  </span>

                  {/* Status */}
                  {product.status === 'inactive' && (
                    <span className="absolute right-3 top-3 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      Inactive
                    </span>
                  )}
                </div>

                {/* Product Info */}
                <div className="mt-4 space-y-2">
                  <h3 className="font-medium text-foreground line-clamp-1">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-primary">৳{product.sellPrice}</span>
                    <span className="text-sm text-muted-foreground">Stock: {product.totalStock}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{product.ageRange}</p>
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openViewModal(product)}
                    className="flex-1"
                  >
                    <Eye className="mr-1 h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditModal(product)}
                    className="flex-1"
                  >
                    <Edit className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openDeleteModal(product)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        subtitle={`Step ${currentStep} of 2`}
        size="lg"
      >
        {currentStep === 1 ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Product Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter product name"
                className="mt-1"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as ProductFormData['category'] }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2"
                >
                  <option value="boy">Boy</option>
                  <option value="girl">Girl</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Age Range</label>
                <select
                  value={formData.ageRange}
                  onChange={(e) => setFormData(prev => ({ ...prev, ageRange: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2"
                >
                  {ageRanges.map(range => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Buy Price (৳)</label>
                <Input
                  type="number"
                  value={formData.buyPrice}
                  onChange={(e) => setFormData(prev => ({ ...prev, buyPrice: Number(e.target.value) }))}
                  placeholder="0"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Sell Price (৳) *</label>
                <Input
                  type="number"
                  value={formData.sellPrice}
                  onChange={(e) => setFormData(prev => ({ ...prev, sellPrice: Number(e.target.value) }))}
                  placeholder="0"
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-2"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">Product Image URL</label>
              <Input
                value={formData.images[0] || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, images: [e.target.value] }))}
                placeholder="https://example.com/image.jpg"
                className="mt-1"
              />
              <p className="mt-1 text-xs text-muted-foreground">Enter a direct image URL</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Add color and size variants with stock quantities
            </p>

            {formData.variants.map((variant, variantIndex) => (
              <div key={variantIndex} className="rounded-xl border border-border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <Input
                    value={variant.color}
                    onChange={(e) => handleVariantChange(variantIndex, 'color', e.target.value)}
                    placeholder="Color (e.g., Red, Blue)"
                    className="max-w-xs"
                  />
                  {formData.variants.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveVariant(variantIndex)}
                      className="text-destructive"
                    >
                      Remove Color
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  {variant.sizes.map((size, sizeIndex) => (
                    <div key={sizeIndex} className="flex items-center gap-3">
                      <Input
                        value={size.size}
                        onChange={(e) => handleSizeChange(variantIndex, sizeIndex, 'size', e.target.value)}
                        placeholder="Size (e.g., 18, 19)"
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        value={size.quantity}
                        onChange={(e) => handleSizeChange(variantIndex, sizeIndex, 'quantity', Number(e.target.value))}
                        placeholder="Qty"
                        className="w-24"
                      />
                      {variant.sizes.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveSize(variantIndex, sizeIndex)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddSize(variantIndex)}
                  >
                    + Add Size
                  </Button>
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={handleAddVariant} className="w-full">
              + Add Another Color
            </Button>
          </div>
        )}

        <ModalFooter>
          {currentStep === 2 && (
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Back
            </Button>
          )}
          {currentStep === 1 ? (
            <Button onClick={() => setCurrentStep(2)} className="gradient-primary">
              Next: Add Variants
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="gradient-primary">
              {editingProduct ? 'Update Product' : 'Add Product'}
            </Button>
          )}
        </ModalFooter>
      </Modal>

      {/* View Product Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={viewingProduct?.name || 'Product Details'}
        size="lg"
      >
        {viewingProduct && (
          <div className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="aspect-square overflow-hidden rounded-xl bg-muted">
                {viewingProduct.images[0] ? (
                  <img
                    src={viewingProduct.images[0]}
                    alt={viewingProduct.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package className="h-16 w-16 text-muted-foreground/50" />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <p className="font-medium capitalize">{viewingProduct.category}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Age Range</p>
                  <p className="font-medium">{viewingProduct.ageRange}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Buy Price</p>
                    <p className="font-medium">৳{viewingProduct.buyPrice}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sell Price</p>
                    <p className="text-xl font-bold text-primary">৳{viewingProduct.sellPrice}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Stock</p>
                  <p className="text-2xl font-bold">{viewingProduct.totalStock}</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-4 font-display font-semibold">Stock by Variant</h4>
              <div className="space-y-3">
                {viewingProduct.variants.map((variant, index) => (
                  <div key={index} className="rounded-xl bg-muted/50 p-4">
                    <p className="mb-2 font-medium">{variant.color}</p>
                    <div className="flex flex-wrap gap-2">
                      {variant.sizes.map((size, sizeIndex) => (
                        <span
                          key={sizeIndex}
                          className={cn(
                            'rounded-lg px-3 py-1 text-sm',
                            size.quantity <= 0 ? 'bg-destructive/10 text-destructive' :
                            size.quantity <= 5 ? 'bg-warning/10 text-warning' :
                            'bg-success/10 text-success'
                          )}
                        >
                          Size {size.size}: {size.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <ModalFooter>
          <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
            Close
          </Button>
          <Button onClick={() => {
            setIsViewModalOpen(false);
            if (viewingProduct) openEditModal(viewingProduct);
          }} className="gradient-primary">
            <Edit className="mr-2 h-4 w-4" />
            Edit Product
          </Button>
        </ModalFooter>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Product"
        size="sm"
      >
        <p className="text-muted-foreground">
          Are you sure you want to delete <span className="font-medium text-foreground">{deletingProduct?.name}</span>? 
          This action cannot be undone.
        </p>

        <ModalFooter>
          <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete Product
          </Button>
        </ModalFooter>
      </Modal>
    </AdminLayout>
  );
}
