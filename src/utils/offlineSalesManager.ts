// Utility para manejar las ventas offline
// Aquí van las funciones que interactúan con tu base de datos

export interface OfflineSaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface OfflineSale {
  id: string;
  timestamp: number;
  customerId?: string;
  customerName?: string;
  items: OfflineSaleItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  synced: boolean;
}

export class OfflineSalesManager {
  private static readonly STORAGE_KEY = 'offline_sales';

  // Guardar venta offline
  static saveSale(saleData: Omit<OfflineSale, 'id' | 'timestamp' | 'synced'>): string {
    const sale: OfflineSale = {
      ...saleData,
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      synced: false
    };

    const existingSales = this.getAllSales();
    const updatedSales = [...existingSales, sale];
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSales));
    
    return sale.id;
  }

  // Obtener todas las ventas
  static getAllSales(): OfflineSale[] {
    try {
      const sales = localStorage.getItem(this.STORAGE_KEY);
      return sales ? JSON.parse(sales) : [];
    } catch (error) {
      console.error('Error loading offline sales:', error);
      return [];
    }
  }

  // Obtener ventas pendientes de sincronizar
  static getPendingSales(): OfflineSale[] {
    return this.getAllSales().filter(sale => !sale.synced);
  }

  // Marcar venta como sincronizada
  static markAsSynced(saleId: string): void {
    const sales = this.getAllSales();
    const updatedSales = sales.map(sale => 
      sale.id === saleId ? { ...sale, synced: true } : sale
    );
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSales));
  }

  // Marcar múltiples ventas como sincronizadas
  static markMultipleAsSynced(saleIds: string[]): void {
    const sales = this.getAllSales();
    const updatedSales = sales.map(sale => 
      saleIds.includes(sale.id) ? { ...sale, synced: true } : sale
    );
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSales));
  }

  // TODO: AQUÍ VAN TUS CONEXIONES A BASE DE DATOS
  // Implementar estas funciones según tu backend:

  // Sincronizar una venta específica
  static async syncSaleToDatabase(sale: OfflineSale): Promise<boolean> {
    try {
      // TODO: Implementar conexión a tu base de datos
      // Ejemplo:
      /*
      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + getAuthToken()
        },
        body: JSON.stringify({
          id: sale.id,
          customerId: sale.customerId,
          items: sale.items,
          subtotal: sale.subtotal,
          tax: sale.tax,
          total: sale.total,
          paymentMethod: sale.paymentMethod,
          timestamp: sale.timestamp
        })
      });

      if (!response.ok) {
        throw new Error('Failed to sync sale');
      }

      // Marcar como sincronizada
      this.markAsSynced(sale.id);
      return true;
      */
      
      // Simulación para desarrollo (remover en producción)
      await new Promise(resolve => setTimeout(resolve, 500));
      this.markAsSynced(sale.id);
      return true;
      
    } catch (error) {
      console.error('Error syncing sale:', error);
      return false;
    }
  }

  // Sincronizar todas las ventas pendientes
  static async syncAllPendingSales(): Promise<{ success: number; failed: number }> {
    const pendingSales = this.getPendingSales();
    let success = 0;
    let failed = 0;

    for (const sale of pendingSales) {
      const result = await this.syncSaleToDatabase(sale);
      if (result) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }

  // Validar conectividad antes de sincronizar
  static async checkConnectivity(): Promise<boolean> {
    try {
      // TODO: Implementar verificación de conectividad con tu servidor
      // Ejemplo:
      /*
      const response = await fetch('/api/health', {
        method: 'GET',
        timeout: 5000
      });
      return response.ok;
      */
      
      // Verificación básica de conectividad
      return navigator.onLine;
    } catch (error) {
      return false;
    }
  }

  // Obtener estadísticas de ventas offline
  static getStats() {
    const sales = this.getAllSales();
    const pending = this.getPendingSales();
    const synced = sales.filter(sale => sale.synced);
    
    const totalAmount = sales.reduce((sum, sale) => sum + sale.total, 0);
    const pendingAmount = pending.reduce((sum, sale) => sum + sale.total, 0);
    
    return {
      totalSales: sales.length,
      pendingSales: pending.length,
      syncedSales: synced.length,
      totalAmount,
      pendingAmount
    };
  }

  // Limpiar ventas sincronizadas (opcional)
  static clearSyncedSales(): void {
    const pendingSales = this.getPendingSales();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(pendingSales));
  }
}