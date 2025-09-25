import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  X, 
  Database, 
  Clock, 
  User, 
  Package,
  DollarSign,
  CheckCircle
} from 'lucide-react';

interface OfflineSale {
  id: string;
  timestamp: number;
  customerId?: string;
  customerName?: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    total: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  synced: boolean;
}

interface OfflineSalesNotificationProps {
  isOnline: boolean;
  onReconnect?: () => void;
}

const OfflineSalesNotification: React.FC<OfflineSalesNotificationProps> = ({
  isOnline,
  onReconnect
}) => {
  const [showNotification, setShowNotification] = useState(false);
  const [showSalesHistory, setShowSalesHistory] = useState(false);
  const [offlineSales, setOfflineSales] = useState<OfflineSale[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [hasShownReconnectNotification, setHasShownReconnectNotification] = useState(false);

  // Cargar ventas offline del localStorage
  useEffect(() => {
    const loadOfflineSales = () => {
      try {
        const sales = JSON.parse(localStorage.getItem('offline_sales') || '[]');
        setOfflineSales(sales);
      } catch (error) {
        console.error('Error loading offline sales:', error);
      }
    };

    loadOfflineSales();
    
    // Verificar cada 5 segundos por nuevas ventas offline
    const interval = setInterval(loadOfflineSales, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Mostrar notificaciones según el estado de conexión
  useEffect(() => {
    if (!isOnline) {
      setShowNotification(true);
      setHasShownReconnectNotification(false);
      toast({
        title: "📴 Sin conexión a internet",
        description: "Las ventas se guardarán localmente",
        className: "border-orange-200 bg-orange-50"
      });
    } else if (isOnline && !hasShownReconnectNotification) {
      setHasShownReconnectNotification(true);
      const pendingSales = offlineSales.filter(sale => !sale.synced);
      
      if (pendingSales.length > 0) {
        toast({
          title: "📶 Conexión restablecida",
          description: `${pendingSales.length} ventas pendientes de sincronizar`,
          className: "border-green-200 bg-green-50",
          action: (
            <Button 
              size="sm" 
              onClick={() => setShowSalesHistory(true)}
              className="ml-2"
            >
              Ver ventas
            </Button>
          )
        });
      }
    }
  }, [isOnline, offlineSales, hasShownReconnectNotification]);

  // Función para sincronizar ventas (aquí van las conexiones a BD)
  const handleSyncSales = async () => {
    setSyncing(true);
    
    try {
      const pendingSales = offlineSales.filter(sale => !sale.synced);
      
      // TODO: AQUÍ VA LA CONEXIÓN A TU BASE DE DATOS
      // Ejemplo de lo que debes implementar:
      /*
      for (const sale of pendingSales) {
        await syncSaleToDatabase(sale);
        // Actualizar el estado local después de sincronizar cada venta
        sale.synced = true;
      }
      */
      
      // Simulación de sincronización (remover cuando implementes la BD real)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Marcar todas las ventas como sincronizadas
      const updatedSales = offlineSales.map(sale => ({ ...sale, synced: true }));
      setOfflineSales(updatedSales);
      localStorage.setItem('offline_sales', JSON.stringify(updatedSales));
      
      toast({
        title: "✅ Sincronización completada",
        description: `${pendingSales.length} ventas sincronizadas exitosamente`,
        className: "border-green-200 bg-green-50"
      });
      
      setShowSalesHistory(false);
      
    } catch (error) {
      console.error('Error syncing sales:', error);
      toast({
        title: "❌ Error de sincronización",
        description: "No se pudieron sincronizar algunas ventas",
        variant: "destructive"
      });
    } finally {
      setSyncing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const pendingSales = offlineSales.filter(sale => !sale.synced);

  return (
    <>
      {/* Notificación flotante cuando está offline */}
      {showNotification && !isOnline && (
        <div className="fixed top-4 right-4 z-50 w-96">
          <Card className="border-orange-200 bg-orange-50 shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <WifiOff className="h-5 w-5" />
                  Sin conexión a internet
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowNotification(false)}
                  className="h-6 w-6 p-0 text-orange-600 hover:text-orange-800"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-orange-700">
                Las ventas se están guardando localmente y se sincronizarán automáticamente cuando vuelva la conexión.
              </p>
              
              {pendingSales.length > 0 && (
                <div className="flex items-center justify-between p-2 bg-orange-100 rounded">
                  <span className="text-sm font-medium text-orange-800">
                    {pendingSales.length} ventas pendientes
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowSalesHistory(true)}
                    className="border-orange-300 text-orange-700 hover:bg-orange-200"
                  >
                    Ver detalle
                  </Button>
                </div>
              )}
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={onReconnect}
                  className="flex-1 bg-orange-600 hover:bg-orange-700"
                >
                  <Wifi className="h-4 w-4 mr-2" />
                  Reconectar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowNotification(false)}
                  className="flex-1 border-orange-300 text-orange-700 hover:bg-orange-200"
                >
                  Continuar sin internet
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notificación flotante cuando se recupera la conexión */}
      {isOnline && pendingSales.length > 0 && (
        <div className="fixed top-4 right-4 z-50 w-96">
          <Card className="border-green-200 bg-green-50 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-green-800">
                <Wifi className="h-5 w-5" />
                Conexión restablecida
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-green-700">
                Tienes {pendingSales.length} ventas pendientes de sincronizar.
              </p>
              
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => setShowSalesHistory(true)}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sincronizar ahora
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 border-green-300 text-green-700 hover:bg-green-200"
                >
                  Continuar sin sincronizar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal con historial de ventas offline */}
      <Dialog open={showSalesHistory} onOpenChange={setShowSalesHistory}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Ventas Offline - Historial de Sincronización
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Estadísticas */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{offlineSales.length}</div>
                  <div className="text-sm text-gray-600">Total ventas</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-orange-600">{pendingSales.length}</div>
                  <div className="text-sm text-gray-600">Pendientes</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {offlineSales.filter(sale => sale.synced).length}
                  </div>
                  <div className="text-sm text-gray-600">Sincronizadas</div>
                </CardContent>
              </Card>
            </div>

            {/* Botón de sincronización */}
            {pendingSales.length > 0 && isOnline && (
              <div className="flex justify-center">
                <Button
                  onClick={handleSyncSales}
                  disabled={syncing}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Sincronizando...' : `Sincronizar ${pendingSales.length} ventas`}
                </Button>
              </div>
            )}

            {/* Lista de ventas */}
            <div className="space-y-3">
              {offlineSales.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay ventas offline registradas</p>
                </div>
              ) : (
                offlineSales.map(sale => (
                  <Card key={sale.id} className={`border ${sale.synced ? 'border-green-200 bg-green-50' : 'border-orange-200 bg-orange-50'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant={sale.synced ? "default" : "secondary"}>
                              {sale.synced ? (
                                <><CheckCircle className="h-3 w-3 mr-1" /> Sincronizada</>
                              ) : (
                                <><Clock className="h-3 w-3 mr-1" /> Pendiente</>
                              )}
                            </Badge>
                            <span className="text-sm text-gray-600">
                              {formatTimestamp(sale.timestamp)}
                            </span>
                          </div>
                          
                          {sale.customerName && (
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-4 w-4" />
                              <span>{sale.customerName}</span>
                            </div>
                          )}
                          
                          <div className="space-y-1">
                            {sale.items.map((item, index) => (
                              <div key={index} className="text-sm text-gray-700">
                                {item.quantity}x {item.productName} - {formatCurrency(item.total)}
                              </div>
                            ))}
                          </div>
                          
                          <div className="text-sm text-gray-600">
                            Método de pago: {sale.paymentMethod}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-lg font-bold">
                            <DollarSign className="h-4 w-4" />
                            {formatCurrency(sale.total)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default OfflineSalesNotification;