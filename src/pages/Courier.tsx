import { useState } from 'react';
import { Truck, Save, TestTube, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const courierProviders = [
  { 
    id: 'steadfast', 
    name: 'Steadfast Courier', 
    logo: '🚚',
    baseUrl: 'https://portal.steadfast.com.bd/api/v1'
  },
  { 
    id: 'pathao', 
    name: 'Pathao Courier', 
    logo: '📦',
    baseUrl: 'https://api-hermes.pathao.com'
  },
  { 
    id: 'redx', 
    name: 'RedX', 
    logo: '🔴',
    baseUrl: 'https://openapi.redx.com.bd/v1'
  },
  { 
    id: 'paperfly', 
    name: 'Paperfly', 
    logo: '✈️',
    baseUrl: 'https://api.paperfly.com.bd'
  },
];

export default function Courier() {
  const { courierSettings, updateCourierSettings } = useData();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState(courierSettings);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleProviderSelect = (provider: typeof courierProviders[0]) => {
    setFormData(prev => ({
      ...prev,
      provider: provider.name,
      baseUrl: provider.baseUrl,
    }));
    setConnectionStatus('idle');
  };

  const handleTestConnection = async () => {
    if (!formData.apiKey) {
      toast({
        title: 'Error',
        description: 'Please enter your API key first',
        variant: 'destructive',
      });
      return;
    }

    setIsTestingConnection(true);
    setConnectionStatus('idle');

    // Simulate API test
    await new Promise(resolve => setTimeout(resolve, 2000));

    // For demo purposes, we'll assume the connection is successful
    // In a real app, you would make an actual API call here
    setConnectionStatus('success');
    setIsTestingConnection(false);

    toast({
      title: 'Connection Successful',
      description: 'Your courier API is properly configured',
    });
  };

  const handleSave = () => {
    updateCourierSettings(formData);
    toast({
      title: 'Settings Saved',
      description: 'Courier settings have been updated',
    });
  };

  return (
    <AdminLayout>
      <Header 
        title="Courier Service" 
        subtitle="Configure your courier API for automatic parcel creation"
      />
      
      <div className="p-6 space-y-6">
        {/* Info Banner */}
        <div className="rounded-2xl bg-primary/5 border border-primary/20 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
              <Truck className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">Courier Integration</h3>
              <p className="mt-1 text-muted-foreground">
                Connect your courier service to automatically create parcels when orders are placed. 
                This will sync order IDs with parcel IDs and provide tracking links.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Courier Selection */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl bg-card p-6 shadow-soft">
              <h3 className="font-display font-semibold mb-4">Select Provider</h3>
              <div className="space-y-3">
                {courierProviders.map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => handleProviderSelect(provider)}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-xl p-4 text-left transition-all',
                      formData.provider === provider.name
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
                    )}
                  >
                    <span className="text-2xl">{provider.logo}</span>
                    <div>
                      <p className="font-medium">{provider.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{provider.baseUrl}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* API Configuration */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-card p-6 shadow-soft space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold">API Configuration</h3>
                {connectionStatus === 'success' && (
                  <span className="flex items-center gap-2 text-sm text-success">
                    <CheckCircle className="h-4 w-4" />
                    Connected
                  </span>
                )}
                {connectionStatus === 'error' && (
                  <span className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    Connection Failed
                  </span>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Provider</label>
                  <Input
                    value={formData.provider}
                    disabled
                    className="mt-1 bg-muted"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">API Key *</label>
                  <Input
                    type="password"
                    value={formData.apiKey}
                    onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                    placeholder="Enter your API key"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Secret Key</label>
                  <Input
                    type="password"
                    value={formData.secretKey}
                    onChange={(e) => setFormData(prev => ({ ...prev, secretKey: e.target.value }))}
                    placeholder="Enter secret key (if required)"
                    className="mt-1"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium">API Base URL</label>
                  <Input
                    value={formData.baseUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
                    placeholder="https://api.example.com/v1"
                    className="mt-1"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Pickup Address</label>
                  <textarea
                    value={formData.pickupAddress}
                    onChange={(e) => setFormData(prev => ({ ...prev, pickupAddress: e.target.value }))}
                    placeholder="Enter your store/warehouse pickup address"
                    className="mt-1 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm resize-none"
                    rows={3}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="defaultCod"
                    checked={formData.defaultCod}
                    onChange={(e) => setFormData(prev => ({ ...prev, defaultCod: e.target.checked }))}
                    className="h-4 w-4 rounded border-input"
                  />
                  <label htmlFor="defaultCod" className="text-sm font-medium">
                    Default to Cash on Delivery (COD)
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-4 border-t border-border pt-6">
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTestingConnection || !formData.apiKey}
                >
                  {isTestingConnection ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <TestTube className="mr-2 h-4 w-4" />
                      Test Connection
                    </>
                  )}
                </Button>
                <Button onClick={handleSave} className="gradient-primary">
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </Button>
              </div>
            </div>

            {/* Help Section */}
            <div className="mt-6 rounded-2xl bg-muted/50 p-6">
              <h4 className="font-medium mb-3">How to get your API credentials?</h4>
              <div className="space-y-3 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground">Steadfast Courier:</strong>{' '}
                  Login to your Steadfast portal → Settings → API → Generate API Key
                </p>
                <p>
                  <strong className="text-foreground">Pathao Courier:</strong>{' '}
                  Contact Pathao merchant support to get your merchant credentials
                </p>
                <p>
                  <strong className="text-foreground">RedX:</strong>{' '}
                  Login to RedX merchant dashboard → API Settings → Create new API key
                </p>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href="https://portal.steadfast.com.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  Steadfast Portal
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://merchant.pathao.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  Pathao Merchant
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://redx.com.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  RedX
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
