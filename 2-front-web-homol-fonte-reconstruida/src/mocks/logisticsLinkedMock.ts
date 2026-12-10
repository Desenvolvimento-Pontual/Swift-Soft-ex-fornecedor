import type { Driver, Truck } from 'types/fleet';
import type { LogisticsOrder } from 'types/logisticsOrders';
import type { RoutePlannerDelivery } from 'types/logisticsRoutePlanner';

export const mockDrivers: Driver[] = [
  { id: 'drv-001', name: 'Joao Carlos Mendes' } as Driver,
  { id: 'drv-002', name: 'Marcio Fernandes Lima' } as Driver,
  { id: 'drv-003', name: 'Renato de Souza' } as Driver
];

export const mockTrucks: Truck[] = [
  {
    id: 'trk-001',
    plate: 'RXL3E42',
    name: 'Iveco Daily',
    compartments: [
      { id: 'c1', name: 'Compartimento 1', capacityLiters: 8000 },
      { id: 'c2', name: 'Compartimento 2', capacityLiters: 7000 }
    ]
  } as unknown as Truck,
  {
    id: 'trk-002',
    plate: 'QJT9B17',
    name: 'Volvo VM',
    compartments: [
      { id: 'c3', name: 'Compartimento 1', capacityLiters: 6000 },
      { id: 'c4', name: 'Compartimento 2', capacityLiters: 6000 }
    ]
  } as unknown as Truck
];

export const mockOrders: LogisticsOrder[] = [
  {
    id: 'PED-45821',
    name: 'Entrega Diesel Serra Azul',
    description: 'Abastecimento mensal posto matriz.',
    status: 'PENDING',
    negotiation: {
      id: 'neg-001',
      quantity: 15000,
      company: { nomeFantasia: 'Auto Posto Serra Azul' },
      service: { name: 'Diesel B S500' },
      deliveryAddress: { address: 'Rod. BR-282, Km 503, Xanxere/SC', city: 'Xanxere' },
      payload: { deliveryDate: '2026-03-18', lat: -26.8752, lng: -52.4041, danfe: 'DANFE-45821.pdf' }
    }
  },
  {
    id: 'PED-45834',
    name: 'Entrega Arla Cooperativa',
    description: 'Entrega programada para patio principal.',
    status: 'PENDING',
    negotiation: {
      id: 'neg-002',
      quantity: 1000,
      company: { nomeFantasia: 'Cooperativa Vale Norte' },
      service: { name: 'Arla 32' },
      deliveryAddress: { address: 'Rua Projetada B, 220, Faxinal dos Guedes/SC', city: 'Faxinal dos Guedes' },
      payload: { deliveryDate: '2026-03-18', lat: -26.8529, lng: -52.2581, certQuality: 'CERT-ARLA-8891.pdf' }
    }
  },
  {
    id: 'PED-45901',
    name: 'Entrega Diesel Translog',
    description: 'Entrega com janela critica.',
    status: 'IN_PROGRESS',
    negotiation: {
      id: 'neg-003',
      quantity: 12000,
      company: { nomeFantasia: 'Translog Sul' },
      service: { name: 'Diesel S10' },
      deliveryAddress: { address: 'Av. Industrial, 1450, Chapeco/SC', city: 'Chapeco' },
      payload: { deliveryDate: '2026-03-20', lat: -27.1004, lng: -52.6152 }
    }
  },
  {
    id: 'PED-45915',
    name: 'Entrega Gasolina Bela Vista',
    description: 'Entrega para tanque subterraneo.',
    status: 'IN_PROGRESS',
    negotiation: {
      id: 'neg-004',
      quantity: 8000,
      company: { nomeFantasia: 'Posto Bela Vista' },
      service: { name: 'Gasolina Comum' },
      deliveryAddress: { address: 'Rua das Palmeiras, 88, Sao Carlos/SC', city: 'Sao Carlos' },
      payload: { deliveryDate: '2026-03-20', lat: -27.0809, lng: -53.0064, nfNumber: 'NF-991251' }
    }
  },
  {
    id: 'PED-46002',
    name: 'Entrega Diesel Vale Verde',
    description: 'Entrega concluida com comprovante.',
    status: 'COMPLETED',
    negotiation: {
      id: 'neg-005',
      quantity: 10000,
      company: { nomeFantasia: 'Posto Vale Verde' },
      service: { name: 'Diesel S10' },
      deliveryAddress: { address: 'Av. Central, 455, Concordia/SC', city: 'Concordia' },
      payload: { deliveryDate: '2026-03-22', lat: -27.2334, lng: -52.0266, docReceipt: 'REC-46002.png' }
    }
  }
];

export const mockRouteDeliveries: RoutePlannerDelivery[] = [
  {
    id: 'RP-2026-0318-01',
    status: 'PENDING',
    scheduledAt: '2026-03-18',
    driverId: 'drv-001',
    truckId: 'trk-001',
    driver: { id: 'drv-001', name: 'Joao Carlos Mendes' },
    truck: { id: 'trk-001', plate: 'RXL3E42' },
    orders: [mockOrders[0], mockOrders[1]],
    createdAt: '2026-03-17T09:00:00Z',
    updatedAt: '2026-03-17T09:00:00Z'
  },
  {
    id: 'RP-2026-0320-03',
    status: 'IN_PROGRESS',
    scheduledAt: '2026-03-20',
    driverId: 'drv-002',
    truckId: 'trk-002',
    driver: { id: 'drv-002', name: 'Marcio Fernandes Lima' },
    truck: { id: 'trk-002', plate: 'QJT9B17' },
    orders: [mockOrders[2], mockOrders[3]],
    createdAt: '2026-03-19T17:00:00Z',
    updatedAt: '2026-03-20T11:30:00Z'
  },
  {
    id: 'RP-2026-0322-02',
    status: 'COMPLETED',
    scheduledAt: '2026-03-22',
    driverId: 'drv-003',
    truckId: 'trk-001',
    driver: { id: 'drv-003', name: 'Renato de Souza' },
    truck: { id: 'trk-001', plate: 'RXL3E42' },
    orders: [mockOrders[4]],
    createdAt: '2026-03-21T12:00:00Z',
    updatedAt: '2026-03-22T10:00:00Z'
  }
];

let mockRouteDeliveriesStore: RoutePlannerDelivery[] = [...mockRouteDeliveries];

export function getMockRouteDeliveries(): RoutePlannerDelivery[] {
  return [...mockRouteDeliveriesStore];
}

export function replaceMockRouteDeliveries(next: RoutePlannerDelivery[]): void {
  mockRouteDeliveriesStore = [...next];
}

export function upsertMockRouteDelivery(route: RoutePlannerDelivery): void {
  const idx = mockRouteDeliveriesStore.findIndex((item) => item.id === route.id);
  if (idx >= 0) {
    const clone = [...mockRouteDeliveriesStore];
    clone[idx] = route;
    mockRouteDeliveriesStore = clone;
    return;
  }
  mockRouteDeliveriesStore = [route, ...mockRouteDeliveriesStore];
}

