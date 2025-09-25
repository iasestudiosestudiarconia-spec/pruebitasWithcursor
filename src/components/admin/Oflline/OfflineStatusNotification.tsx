import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { 
  WifiOff, 
  Wifi, 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  AlertTriangle, 
  CheckCheck, 
  Upload,
  Clock,
  X,
  Eye,
  Database,
  Signal
} from 'lucide-react';

interface OfflineOperation {
  id: string;
  type: 'sale' | 'customer' | 'product';
  operation: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
  retryCount: number;
  lastError?: string;
}

interface ConnectionStatus {
  isOnline: boolean;
  lastSyncTime: number | null;
  pendingOperations: number;
  syncInProgress: boolean;
}

interface OfflineStatusProps {
  connectionStatus: ConnectionStatus;
  onSync?: () => void;
  onShowPendingOperations?: () => void;
}

const OfflineStatusNotification: React.FC<OfflineStatusProps> = ({
  connectionStatus,
  onSync,
  onShowPendingOperations
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [pendingOperations, setPendingOperations] = useState<OfflineOperation[]>([]);
  const [showNotification, setShowNotification] = useState(false);

  // Obtener operaciones pendientes del localStorage
  const loadPendingOperations = () => {
    try {
      const operations = JSON.parse(localStorage.getItem('pos_pending_operations') || '[]');
      setPendingOperations(operations);
      return operations;
    } catch (error) {
      console.error('Error loading pending operations:', error);
      return [];
    }
  };

  // Efecto para cargar operaciones pendientes
  useEffect(() => {
    loadPendingOperations();
    
    // Actualizar cada 5 segundos
    const interval = setInterval(() => {
      loadPendingOperations();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Mostrar notificación cuando cambia el estado de conexión
  useEffect(() => {
    if (!connectionStatus.isOnline && connectionStatus.pendingOperations > 0) {
      setShowNotification(true);
      
      toast({
        title: "📴 Trabajando sin conexión",
        description: `${connectionStatus.pendingOperations} operaciones pendientes de sincronización`,
        className: "border-orange-200 bg-orange-50"
      });
    } else if (connectionStatus.isOnline && connectionStatus.pendingOperations === 0) {
      toast({
        title: "✅ Conexión restablecida",
        description: "Todas las operaciones han sido sincronizadas",
        className: "border-green-200 bg-green-50"
      });
    }
  }, [connectionStatus.isOnline, connectionStatus.pendingOperations]);

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOperationDescription = (operation: OfflineOperation) => {
    const actions = {
      create: 'Crear',
      update: 'Actualizar', 
      delete: 'Eliminar'
    };

    const types = {
      sale: 'Venta',
      customer: 'Cliente',
      product: 'Producto'
    };

    return `${actions[operation.operation]} ${types[operation.type]}`;
  };

  const getOperationIcon = (operation: OfflineOperation) => {
    if (operation.type === 'sale') return '🛒';
    if (operation.type === 'customer') return '👤';
    if (operation.type === 'product') return '📦';
    return '📄';
  };

  const handleSync = () => {
    if (onSync) {
      onSync();
    }
    loadPendingOperations();
  };

  // Componente de estado flotante cuando está offline
  const FloatingOfflineStatus = () => {
    if (connectionStatus.isOnline || !showNotification) return null;

    return (
      <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
        <Card className="w-80 border-l-4 border-l-orange-500 shadow-lg bg-orange-50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <WifiOff className="h-5 w-5 text-orange-600" />
                <CardTitle className="text-lg text-orange-800">Sin conexión</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotification(false)}
                className="h-6 w-6 p-0 text-orange-600 hover:bg-orange-100"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <p className="text-sm text-orange-700">
                Trabajando en modo offline. Los datos se sincronizarán automáticamente cuando se restablezca la conexión.
              </p>
              
              {connectionStatus.pendingOperations > 0 && (
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-orange-600" />
                  <span className="text-sm text-orange-700">
                    {connectionStatus.pendingOperations} operación(es) pendientes
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDetails(true)}
                  className="flex-1 border-orange-200 text-orange-700 hover:bg-orange-100"
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Ver detalles
                </Button>
                
                {connectionStatus.isOnline && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSync}
                    disabled={connectionStatus.syncInProgress}
                    className="flex-1 border-green-200 text-green-700 hover:bg-green-100"
                  >
                    {connectionStatus.syncInProgress ? (
                      <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-1" />
                    )}
                    Sincronizar
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Indicador de estado en la barra de estado
  const StatusIndicator = () => (
    <div className="flex items-center gap-3">
      {/* Estado de conexión */}
      <div className="flex items-center gap-2">
        {connectionStatus.isOnline ? (
          <>
            <Wifi className="h-4 w-4 text-green-600" />
            <span className="text-sm text-green-700 font-medium">En línea</span>
          </>
        ) : (
          <>
            <WifiOff className="h-4 w-4 text-orange-600" />
            <span className="text-sm text-orange-700 font-medium">Sin conexión</span>
          </>
        )}
      </div>

      {/* Operaciones pendientes */}
      {connectionStatus.pendingOperations > 0 && (
        <Badge variant="outline" className="border-orange-300 text-orange-700 bg-orange-50">
          <Database className="h-3 w-3 mr-1" />
          {connectionStatus.pendingOperations} pendientes
        </Badge>
      )}

      {/* Estado de sincronización */}
      {connectionStatus.syncInProgress && (
        <div className="flex items-center gap-1">
          <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />
          <span className="text-sm text-blue-700">Sincronizando...</span>
        </div>
      )}

      {/* Último sync */}
      {connectionStatus.lastSyncTime && (
        <span className="text-xs text-gray-500">
          Último sync: {formatTimestamp(connectionStatus.lastSyncTime)}
        </span>
      )}

      {/* Botón para ver detalles */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowDetails(true)}
        className="h-6 px-2 text-xs"
      >
        <Eye className="h-3 w-3 mr-1" />
        Detalles
      </Button>
    </div>
  );

  return (
    <>
      {/* Notificación flotante */}
      <FloatingOfflineStatus />

      {/* Indicador de estado */}
      <StatusIndicator />

      {/* Modal de detalles */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {connectionStatus.isOnline ? (
                <Cloud className="h-5 w-5 text-green-600" />
              ) : (
                <CloudOff className="h-5 w-5 text-orange-600" />
              )}
              Estado de Sincronización
            </DialogTitle>
            <DialogDescription>
              Información detallada sobre el estado de conexión y operaciones pendientes
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Estado de conexión */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Signal className="h-5 w-5" />
                  Estado de Conexión
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {connectionStatus.isOnline ? (
                        <>
                          <Wifi className="h-4 w-4 text-green-600" />
                          <span className="text-green-700 font-medium">Conectado</span>
                        </>
                      ) : (
                        <>
                          <WifiOff className="h-4 w-4 text-orange-600" />
                          <span className="text-orange-700 font-medium">Desconectado</span>
                        </>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      {connectionStatus.isOnline ? 
                        'Sincronización automática activa' : 
                        'Trabajando en modo offline'
                      }
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm">
                      <span className="text-gray-600">Operaciones pendientes:</span>
                      <span className="ml-2 font-medium">{connectionStatus.pendingOperations}</span>
                    </div>
                    
                    {connectionStatus.lastSyncTime && (
                      <div className="text-sm">
                        <span className="text-gray-600">Última sincronización:</span>
                        <div className="ml-2 font-medium">
                          {formatTimestamp(connectionStatus.lastSyncTime)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Operaciones pendientes */}
            {pendingOperations.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      Operaciones Pendientes ({pendingOperations.length})
                    </CardTitle>
                    
                    {connectionStatus.isOnline && (
                      <Button
                        onClick={handleSync}
                        disabled={connectionStatus.syncInProgress}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {connectionStatus.syncInProgress ? (
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4 mr-2" />
                        )}
                        Sincronizar Ahora
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="max-h-64 overflow-y-auto space-y-3">
                    {pendingOperations.map((operation, index) => (
                      <div key={operation.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <span className="text-xl">{getOperationIcon(operation)}</span>
                        
                        <div className="flex-1">
                          <div className="font-medium">
                            {getOperationDescription(operation)}
                          </div>
                          <div className="text-sm text-gray-600">
                            {formatTimestamp(operation.timestamp)}
                          </div>
                          {operation.lastError && (
                            <div className="text-sm text-red-600 mt-1">
                              <AlertTriangle className="h-3 w-3 inline mr-1" />
                              Error: {operation.lastError}
                            </div>
                          )}
                        </div>

                        <div className="text-right">
                          <Badge variant={operation.retryCount > 0 ? "destructive" : "secondary"}>
                            {operation.retryCount > 0 ? 
                              `${operation.retryCount} reintentos` : 
                              'Pendiente'
                            }
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Estado cuando no hay operaciones pendientes */}
            {pendingOperations.length === 0 && connectionStatus.isOnline && (
              <Card>
                <CardContent className="py-8">
                  <div className="text-center space-y-3">
                    <CheckCheck className="h-12 w-12 text-green-600 mx-auto" />
                    <div className="text-lg font-medium text-green-700">
                      Todo sincronizado
                    </div>
                    <div className="text-sm text-gray-600">
                      No hay operaciones pendientes de sincronización
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default OfflineStatusNotification;