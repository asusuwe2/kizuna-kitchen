import { Injectable, Module } from '@nestjs/common';

export interface BridgeOrderLine {
  menuId: string;
  name: string;
  qty: number;
  price: number;
}

export interface BridgeOrder {
  id: string;
  outletCode: string;
  lines: BridgeOrderLine[];
  customerName: string;
  status: string;
}

/**
 * Penghubung antara modul pesanan pelanggan dan papan operasional outlet.
 * OrdersService memanggil emitPaid(); OpsService memasang handler di constructor.
 */
@Injectable()
export class OutletBridge {
  onOrderPaid?: (order: BridgeOrder) => void;

  emitPaid(order: BridgeOrder) {
    try {
      this.onOrderPaid?.(order);
    } catch {
      // Papan outlet tidak boleh menggagalkan pembayaran pelanggan.
    }
  }
}

@Module({ providers: [OutletBridge], exports: [OutletBridge] })
export class OutletBridgeModule {}
