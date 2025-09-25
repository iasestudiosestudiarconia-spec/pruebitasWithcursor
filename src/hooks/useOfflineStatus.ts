import { useState, useEffect } from 'react';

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

export const useOfflineStatus = () => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isOnline: navigator.onLine,
    lastSyncTime: null,
    pendingOperations: 0,
    syncInProgress: false
  });

  const [pendingOperations, setPendingOperations] = useState<OfflineOperation[]>([]);

  // Función para cargar operaciones pendientes
  const loadPendingOperations = () => {
    try {
      const operations = JSON.parse(localStorage.getItem('pos_pending_operations') || '[]');
      setPendingOperations(operations);
      setConnectionStatus(prev => ({
        ...prev,
        pendingOperations: operations.length
      }));
      return operations;
    } catch (error) {
      console.error('Error loading pending operations:', error);
      return [];
    }
  };

  // Función para agregar operación pendiente
  const addPendingOperation = (operation: Omit<OfflineOperation, 'id' | 'retryCount'>) => {
    const newOperation: OfflineOperation = {
      ...operation,
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      retryCount: 0
    };

    const currentOperations = loadPendingOperations();
    const updatedOperations = [...currentOperations, newOperation];
    
    localStorage.setItem('pos_pending_operations', JSON.stringify(updatedOperations));
    setPendingOperations(updatedOperations);
    setConnectionStatus(prev => ({
      ...prev,
      pendingOperations: updatedOperations.length
    }));

    return newOperation.id;
  };

  // Función para remover operación pendiente
  const removePendingOperation = (operationId: string) => {
    const currentOperations = loadPendingOperations();
    const filteredOperations = currentOperations.filter(op => op.id !== operationId);
    
    localStorage.setItem('pos_pending_operations', JSON.stringify(filteredOperations));
    setPendingOperations(filteredOperations);
    setConnectionStatus(prev => ({
      ...prev,
      pendingOperations: filteredOperations.length
    }));
  };

  // Función para actualizar error de operación
  const updateOperationError = (operationId: string, error: string) => {
    const currentOperations = loadPendingOperations();
    const updatedOperations = currentOperations.map(op => 
      op.id === operationId 
        ? { ...op, retryCount: op.retryCount + 1, lastError: error }
        : op
    );
    
    localStorage.setItem('pos_pending_operations', JSON.stringify(updatedOperations));
    setPendingOperations(updatedOperations);
  };

  // Función para marcar inicio de sincronización
  const setSyncInProgress = (inProgress: boolean) => {
    setConnectionStatus(prev => ({
      ...prev,
      syncInProgress: inProgress
    }));
  };

  // Función para marcar sincronización completada
  const setSyncCompleted = () => {
    setConnectionStatus(prev => ({
      ...prev,
      syncInProgress: false,
      lastSyncTime: Date.now()
    }));
  };

  // Función para verificar conectividad
  const checkConnection = () => {
    const isOnline = navigator.onLine;
    setConnectionStatus(prev => ({
      ...prev,
      isOnline
    }));
    return isOnline;
  };

  // Efecto para manejar eventos de conexión
  useEffect(() => {
    const handleOnline = () => {
      setConnectionStatus(prev => ({
        ...prev,
        isOnline: true
      }));
      
      console.log('📶 Conexión restablecida');
    };

    const handleOffline = () => {
      setConnectionStatus(prev => ({
        ...prev,
        isOnline: false
      }));
      
      console.log('📴 Conexión perdida - trabajando offline');
    };

    // Agregar listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Cargar operaciones pendientes al inicio
    loadPendingOperations();

    // Verificar conexión cada 30 segundos
    const connectionCheck = setInterval(() => {
      checkConnection();
    }, 30000);

    // Actualizar operaciones pendientes cada 5 segundos
    const operationsCheck = setInterval(() => {
      loadPendingOperations();
    }, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(connectionCheck);
      clearInterval(operationsCheck);
    };
  }, []);

  return {
    connectionStatus,
    pendingOperations,
    addPendingOperation,
    removePendingOperation,
    updateOperationError,
    setSyncInProgress,
    setSyncCompleted,
    checkConnection,
    loadPendingOperations
  };
};