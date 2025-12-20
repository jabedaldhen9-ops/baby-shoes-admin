import { useState } from 'react';
import { User, Lock, Shield, Bell, Database, Trash2, Download, Save } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal, ModalFooter } from '@/components/ui/modal';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type SettingsTab = 'profile' | 'security' | 'notifications' | 'data';

const tabs = [
  { id: 'profile' as SettingsTab, label: 'Profile', icon: User },
  { id: 'security' as SettingsTab, label: 'Security', icon: Lock },
  { id: 'notifications' as SettingsTab, label: 'Notifications', icon: Bell },
  { id: 'data' as SettingsTab, label: 'Data Management', icon: Database },
];

export default function Settings() {
  const { user } = useAuth();
  const { products, orders } = useData();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [isClearDataModalOpen, setIsClearDataModalOpen] = useState(false);
  const [clearDataConfirmation, setClearDataConfirmation] = useState('');

  const handleExportData = () => {
    const data = {
      products,
      orders,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `baby-shoe-admin-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Export Complete',
      description: 'Your data has been exported successfully',
    });
  };

  const handleClearData = () => {
    if (clearDataConfirmation !== 'DELETE ALL DATA') {
      toast({
        title: 'Error',
        description: 'Please type the confirmation text correctly',
        variant: 'destructive',
      });
      return;
    }

    localStorage.removeItem('babyShoeAdmin_products');
    localStorage.removeItem('babyShoeAdmin_orders');
    localStorage.removeItem('babyShoeAdmin_courier');

    toast({
      title: 'Data Cleared',
      description: 'All data has been cleared. Refreshing page...',
    });

    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  return (
    <AdminLayout>
      <Header 
        title="Settings" 
        subtitle="Manage your account and system preferences"
      />
      
      <div className="p-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar Tabs */}
          <div className="w-full lg:w-64">
            <nav className="space-y-1 rounded-2xl bg-card p-4 shadow-soft">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all',
                    activeTab === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <tab.icon className="h-5 w-5" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="rounded-2xl bg-card p-6 shadow-soft">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold">Profile Information</h3>
                    <p className="text-sm text-muted-foreground">
                      View and manage your admin profile details
                    </p>
                  </div>

                  <div className="flex items-center gap-6 p-6 rounded-xl bg-muted/50">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full gradient-primary text-3xl font-bold text-primary-foreground">
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold">{user?.username}</h4>
                      <p className="text-muted-foreground">Administrator</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Account ID: {user?.username}@admin.local
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium">Username</label>
                      <Input value={user?.username || ''} disabled className="mt-1 bg-muted" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Role</label>
                      <Input value="Super Admin" disabled className="mt-1 bg-muted" />
                    </div>
                  </div>

                  <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
                    <p className="text-sm text-muted-foreground">
                      <Shield className="inline-block mr-2 h-4 w-4 text-primary" />
                      Your account is protected with password authentication
                    </p>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold">Security Settings</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage your account security and access
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Password</h4>
                          <p className="text-sm text-muted-foreground">
                            Last changed: Never
                          </p>
                        </div>
                        <Button variant="outline" disabled>
                          Change Password
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Two-Factor Authentication</h4>
                          <p className="text-sm text-muted-foreground">
                            Add an extra layer of security
                          </p>
                        </div>
                        <Button variant="outline" disabled>
                          Enable 2FA
                        </Button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Active Sessions</h4>
                          <p className="text-sm text-muted-foreground">
                            1 active session
                          </p>
                        </div>
                        <Button variant="outline" disabled>
                          Manage Sessions
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-warning/5 border border-warning/20 p-4">
                    <p className="text-sm text-muted-foreground">
                      <Lock className="inline-block mr-2 h-4 w-4 text-warning" />
                      Advanced security features require backend integration with Firebase or Supabase
                    </p>
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold">Notification Preferences</h3>
                    <p className="text-sm text-muted-foreground">
                      Configure how you receive notifications
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: 'New Order Alerts', description: 'Get notified when a new order is created' },
                      { label: 'Low Stock Alerts', description: 'Receive alerts when products are running low' },
                      { label: 'Order Status Updates', description: 'Track order status changes' },
                      { label: 'Daily Summary', description: 'Receive a daily summary of your store activity' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between rounded-xl border border-border p-4">
                        <div>
                          <h4 className="font-medium">{item.label}</h4>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <label className="relative inline-flex cursor-pointer items-center">
                          <input type="checkbox" className="peer sr-only" defaultChecked={index < 2} />
                          <div className="h-6 w-11 rounded-full bg-muted peer-checked:bg-primary peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                        </label>
                      </div>
                    ))}
                  </div>

                  <Button className="gradient-primary">
                    <Save className="mr-2 h-4 w-4" />
                    Save Preferences
                  </Button>
                </div>
              )}

              {/* Data Management Tab */}
              {activeTab === 'data' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold">Data Management</h3>
                    <p className="text-sm text-muted-foreground">
                      Export, backup, or clear your store data
                    </p>
                  </div>

                  {/* Statistics */}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-muted/50 p-4 text-center">
                      <p className="text-3xl font-bold text-foreground">{products.length}</p>
                      <p className="text-sm text-muted-foreground">Total Products</p>
                    </div>
                    <div className="rounded-xl bg-muted/50 p-4 text-center">
                      <p className="text-3xl font-bold text-foreground">{orders.length}</p>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                    </div>
                    <div className="rounded-xl bg-muted/50 p-4 text-center">
                      <p className="text-3xl font-bold text-foreground">
                        {products.reduce((sum, p) => sum + p.totalStock, 0)}
                      </p>
                      <p className="text-sm text-muted-foreground">Total Stock Units</p>
                    </div>
                  </div>

                  {/* Export */}
                  <div className="rounded-xl border border-border p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Export Data</h4>
                        <p className="text-sm text-muted-foreground">
                          Download all your data as a JSON file
                        </p>
                      </div>
                      <Button variant="outline" onClick={handleExportData}>
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </div>
                  </div>

                  {/* Clear Data */}
                  <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-destructive">Clear All Data</h4>
                        <p className="text-sm text-muted-foreground">
                          Permanently delete all products and orders. This cannot be undone!
                        </p>
                      </div>
                      <Button variant="destructive" onClick={() => setIsClearDataModalOpen(true)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear Data
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground">
                      <Database className="inline-block mr-2 h-4 w-4 text-primary" />
                      Data is currently stored in your browser's local storage. 
                      For permanent cloud storage, connect to Firebase or Supabase.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Clear Data Confirmation Modal */}
      <Modal
        isOpen={isClearDataModalOpen}
        onClose={() => {
          setIsClearDataModalOpen(false);
          setClearDataConfirmation('');
        }}
        title="Clear All Data"
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-destructive/10 p-4 text-center">
            <Trash2 className="mx-auto h-12 w-12 text-destructive" />
          </div>
          
          <p className="text-center text-muted-foreground">
            This will permanently delete all <strong>{products.length} products</strong> and{' '}
            <strong>{orders.length} orders</strong>. This action cannot be undone.
          </p>

          <div>
            <label className="text-sm font-medium">
              Type <span className="font-mono text-destructive">DELETE ALL DATA</span> to confirm
            </label>
            <Input
              value={clearDataConfirmation}
              onChange={(e) => setClearDataConfirmation(e.target.value)}
              placeholder="DELETE ALL DATA"
              className="mt-1"
            />
          </div>
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={() => {
            setIsClearDataModalOpen(false);
            setClearDataConfirmation('');
          }}>
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleClearData}
            disabled={clearDataConfirmation !== 'DELETE ALL DATA'}
          >
            Clear All Data
          </Button>
        </ModalFooter>
      </Modal>
    </AdminLayout>
  );
}
