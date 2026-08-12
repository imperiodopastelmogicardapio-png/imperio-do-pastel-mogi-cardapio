import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  User,
  Store,
  Product,
  Category,
  Order,
  Table,
  Command,
  DeliveryDriver,
  DeliveryZone,
  InventoryItem,
  InventoryMovement,
  PaymentConfig,
  FinancialEntry,
  Customer,
  Coupon,
  LoyaltyProgram,
  WhatsAppConnection,
  IntegrationStatus,
  AuditLog,
  Notification,
} from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DBData {
  stores: Store[];
  users: User[];
  categories: Category[];
  products: Product[];
  orders: Order[];
  tables: Table[];
  commands: Command[];
  drivers: DeliveryDriver[];
  deliveryZones: DeliveryZone[];
  inventoryItems: InventoryItem[];
  inventoryMovements: InventoryMovement[];
  paymentConfigs: PaymentConfig[];
  financialEntries: FinancialEntry[];
  customers: Customer[];
  coupons: Coupon[];
  loyaltyPrograms: LoyaltyProgram[];
  whatsappConnections: WhatsAppConnection[];
  integrationStatuses: IntegrationStatus[];
  auditLogs: AuditLog[];
  notifications: Notification[];
}

let dbCache: DBData | null = null;

function seedInitialData(): DBData {
  const store1Id = 'store-matriz-01';
  const store2Id = 'store-filial-02';

  const defaultPermissions = {
    dashboard: true,
    orders: true,
    pdv: true,
    tables: true,
    commands: true,
    kds: true,
    delivery: true,
    products: true,
    inventory: true,
    customers: true,
    crm: true,
    loyalty: true,
    marketing: true,
    whatsapp: true,
    financial: true,
    reports: true,
    employees: true,
    integrations: true,
    multiStore: true,
    settings: true,
  };

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@pastelariapro.com.br';

  const users: User[] = [
    {
      id: 'usr-admin-01',
      name: 'Gerente Geral (Admin)',
      email: adminEmail,
      role: 'ADMIN',
      storeId: store1Id,
      active: true,
      permissions: defaultPermissions,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-caixa-01',
      name: 'Maria Silva (Caixa)',
      email: 'caixa@pastelariapro.com.br',
      role: 'CASHIER',
      storeId: store1Id,
      active: true,
      permissions: {
        ...defaultPermissions,
        financial: false,
        settings: false,
        employees: false,
      },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-cozinha-01',
      name: 'João Chefe (Cozinha KDS)',
      email: 'cozinha@pastelariapro.com.br',
      role: 'KITCHEN',
      storeId: store1Id,
      active: true,
      permissions: {
        ...defaultPermissions,
        dashboard: false,
        pdv: false,
        financial: false,
        reports: false,
        employees: false,
      },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr-garcom-01',
      name: 'Lucas Garçom',
      email: 'garcom@pastelariapro.com.br',
      role: 'WAITER',
      storeId: store1Id,
      active: true,
      permissions: {
        dashboard: false,
        orders: true,
        pdv: false,
        tables: true,
        commands: true,
        kds: false,
        delivery: false,
        products: false,
        inventory: false,
        customers: false,
        crm: false,
        loyalty: false,
        marketing: false,
        whatsapp: false,
        financial: false,
        reports: false,
        employees: false,
        integrations: false,
        multiStore: false,
        settings: false,
      },
      createdAt: new Date().toISOString(),
    },
  ];

  const stores: Store[] = [
    {
      id: store1Id,
      name: 'Império do Pastel - Matriz Centro',
      slug: 'imperio-matriz',
      companyName: 'Pastelaria Império do Pastel LTDA',
      cnpj: '12.345.678/0001-90',
      phone: '(11) 98765-4321',
      email: 'contato@imperiodopastel.com.br',
      address: {
        street: 'Rua das Flores',
        number: '150',
        neighborhood: 'Centro',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01001-000',
      },
      logoUrl: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=200&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
      primaryColor: '#D97706', // Warm Golden Amber
      secondaryColor: '#B45309',
      layoutMode: 'SCROLL',
      active: true,
      minDeliveryOrder: 20.0,
      minTakeoutOrder: 0.0,
      estimatedDeliveryTime: '30-45 min',
      estimatedTakeoutTime: '15-20 min',
      allowDelivery: true,
      allowTakeout: true,
      allowDineIn: true,
      allowScheduling: true,
      businessHours: [
        { dayOfWeek: 0, dayName: 'Domingo', isOpen: true, shifts: [{ open: '17:00', close: '23:30' }] },
        { dayOfWeek: 1, dayName: 'Segunda-feira', isOpen: true, shifts: [{ open: '11:00', close: '23:00' }] },
        { dayOfWeek: 2, dayName: 'Terça-feira', isOpen: true, shifts: [{ open: '11:00', close: '23:00' }] },
        { dayOfWeek: 3, dayName: 'Quarta-feira', isOpen: true, shifts: [{ open: '11:00', close: '23:00' }] },
        { dayOfWeek: 4, dayName: 'Quinta-feira', isOpen: true, shifts: [{ open: '11:00', close: '23:00' }] },
        { dayOfWeek: 5, dayName: 'Sexta-feira', isOpen: true, shifts: [{ open: '11:00', close: '23:59' }] },
        { dayOfWeek: 6, dayName: 'Sábado', isOpen: true, shifts: [{ open: '11:00', close: '23:59' }] },
      ],
    },
    {
      id: store2Id,
      name: 'Império do Pastel - Filial Shopping',
      slug: 'imperio-shopping',
      companyName: 'Pastelaria Império Shopping LTDA',
      cnpj: '12.345.678/0002-71',
      phone: '(11) 99887-6543',
      email: 'shopping@imperiodopastel.com.br',
      address: {
        street: 'Av. Paulista',
        number: '1000 - Loja 42',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01310-100',
      },
      logoUrl: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=200&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
      primaryColor: '#EA580C',
      secondaryColor: '#C2410C',
      layoutMode: 'STEPS',
      active: true,
      minDeliveryOrder: 25.0,
      minTakeoutOrder: 0.0,
      estimatedDeliveryTime: '35-50 min',
      estimatedTakeoutTime: '15-25 min',
      allowDelivery: true,
      allowTakeout: true,
      allowDineIn: true,
      allowScheduling: true,
      businessHours: [
        { dayOfWeek: 0, dayName: 'Domingo', isOpen: true, shifts: [{ open: '12:00', close: '22:00' }] },
        { dayOfWeek: 1, dayName: 'Segunda-feira', isOpen: true, shifts: [{ open: '10:00', close: '22:00' }] },
        { dayOfWeek: 2, dayName: 'Terça-feira', isOpen: true, shifts: [{ open: '10:00', close: '22:00' }] },
        { dayOfWeek: 3, dayName: 'Quarta-feira', isOpen: true, shifts: [{ open: '10:00', close: '22:00' }] },
        { dayOfWeek: 4, dayName: 'Quinta-feira', isOpen: true, shifts: [{ open: '10:00', close: '22:00' }] },
        { dayOfWeek: 5, dayName: 'Sexta-feira', isOpen: true, shifts: [{ open: '10:00', close: '23:00' }] },
        { dayOfWeek: 6, dayName: 'Sábado', isOpen: true, shifts: [{ open: '10:00', close: '23:00' }] },
      ],
    },
  ];

  const categories: Category[] = [
    { id: 'cat-01', storeId: store1Id, name: 'Pastéis Salgados 20cm', icon: 'Utensils', displayOrder: 1, active: true },
    { id: 'cat-02', storeId: store1Id, name: 'Pastéis Especiais da Casa', icon: 'Star', displayOrder: 2, active: true },
    { id: 'cat-03', storeId: store1Id, name: 'Pastéis Doces Crocantes', icon: 'Sparkles', displayOrder: 3, active: true },
    { id: 'cat-04', storeId: store1Id, name: 'Porções & Acompanhamentos', icon: 'Package', displayOrder: 4, active: true },
    { id: 'cat-05', storeId: store1Id, name: 'Caldo de Cana & Bebidas', icon: 'Coffee', displayOrder: 5, active: true },
  ];

  const molhosGroup = {
    id: 'grp-molhos',
    name: 'Escolha o Molho da Casa (Gratuito)',
    required: false,
    minSelection: 0,
    maxSelection: 2,
    options: [
      { id: 'opt-m1', name: 'Maionese Especial de Alho com Ervas', price: 0, available: true },
      { id: 'opt-m2', name: 'Pimenta do Chef Cremosa', price: 0, available: true },
      { id: 'opt-m3', name: 'Molho Vinagrete Tradicional', price: 0, available: true },
    ],
  };

  const adicionaisSalgedosGroup = {
    id: 'grp-adicionais',
    name: 'Adicionais & Borda Recheada',
    required: false,
    minSelection: 0,
    maxSelection: 4,
    options: [
      { id: 'opt-a1', name: 'Catupiry Original Extra', price: 4.5, available: true },
      { id: 'opt-a2', name: 'Queijo Mussarela Crocante', price: 4.0, available: true },
      { id: 'opt-a3', name: 'Bacon Crocante em Cubos', price: 5.0, available: true },
      { id: 'opt-a4', name: 'Ovo frito caipira', price: 2.5, available: true },
      { id: 'opt-a5', name: 'Azeitona fatiada', price: 2.0, available: true },
    ],
  };

  const caldoSaboresGroup = {
    id: 'grp-caldo',
    name: 'Sabor do Caldo de Cana',
    required: true,
    minSelection: 1,
    maxSelection: 1,
    options: [
      { id: 'opt-c1', name: 'Caldo de Cana Puro Natural', price: 0, available: true },
      { id: 'opt-c2', name: 'Com Suco de Limão Taiti', price: 0, available: true },
      { id: 'opt-c3', name: 'Com Suco de Abacaxi Fresco', price: 1.0, available: true },
    ],
  };

  const products: Product[] = [
    {
      id: 'prod-01',
      storeId: store1Id,
      categoryId: 'cat-01',
      sku: 'PST-CARNE',
      name: 'Pastel de Carne com Azeitonas',
      description: 'Massa crocante artesanal, carne moída de primeira bem temperada, azeitonas verdes fatiadas e cheiro verde.',
      price: 14.9,
      costPrice: 4.5,
      imageUrl: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 150,
      minStockQty: 20,
      optionGroups: [molhosGroup, adicionaisSalgedosGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-02',
      storeId: store1Id,
      categoryId: 'cat-01',
      sku: 'PST-QUEIJO',
      name: 'Pastel de Queijo Mussarela Duplo',
      description: 'Massa super sequinha recheada com generosa porção de queijo mussarela derretido e orégano.',
      price: 14.5,
      costPrice: 4.2,
      imageUrl: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 180,
      minStockQty: 25,
      optionGroups: [molhosGroup, adicionaisSalgedosGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-03',
      storeId: store1Id,
      categoryId: 'cat-01',
      sku: 'PST-FRANGCAT',
      name: 'Pastel de Frango com Catupiry Original',
      description: 'Peito de frango desfiado suculento temperado com especiarias e coberto por Catupiry legítimo.',
      price: 16.9,
      costPrice: 5.1,
      imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 120,
      minStockQty: 15,
      optionGroups: [molhosGroup, adicionaisSalgedosGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-04',
      storeId: store1Id,
      categoryId: 'cat-02',
      sku: 'PST-ESP-IMPERIO',
      name: 'Pastel Especial Império Suprema (25cm)',
      description: 'Carne moída especial, carne seca desfiada, presunto, mussarela, ovo caipira, bacon e Catupiry.',
      price: 24.9,
      costPrice: 8.5,
      imageUrl: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 80,
      minStockQty: 10,
      optionGroups: [molhosGroup, adicionaisSalgedosGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-05',
      storeId: store1Id,
      categoryId: 'cat-02',
      sku: 'PST-BAURU',
      name: 'Pastel Bauru do Chef',
      description: 'Mussarela derretida, presunto artesanal, tomate fatiado, azeitona verde e um toque de orégano.',
      price: 15.9,
      costPrice: 4.8,
      imageUrl: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 100,
      minStockQty: 15,
      optionGroups: [molhosGroup, adicionaisSalgedosGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-06',
      storeId: store1Id,
      categoryId: 'cat-03',
      sku: 'PST-NUTELLA-MORANGO',
      name: 'Pastel Doce de Nutella com Morango',
      description: 'Massa crocante polvilhada com açúcar e canela, recheada com bastante Nutella e morangos frescos.',
      price: 18.9,
      costPrice: 6.0,
      imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 90,
      minStockQty: 10,
      optionGroups: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-07',
      storeId: store1Id,
      categoryId: 'cat-03',
      sku: 'PST-DOCEDELEITE',
      name: 'Pastel Doce de Leite com Banana e Canela',
      description: 'Doce de leite mineiro cremoso, rodelas de banana e toque de canela polvilhada.',
      price: 16.5,
      costPrice: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 85,
      minStockQty: 10,
      optionGroups: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-08',
      storeId: store1Id,
      categoryId: 'cat-04',
      sku: 'POR-MINIPASTEIS',
      name: 'Porção Mix Mini Pastéis (12 Unidades)',
      description: 'Porção mista crocante: 4 de carne, 4 de queijo e 4 de frango com catupiry. Acompanha maionese da casa.',
      price: 32.9,
      costPrice: 10.5,
      imageUrl: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 50,
      minStockQty: 8,
      optionGroups: [molhosGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-09',
      storeId: store1Id,
      categoryId: 'cat-05',
      sku: 'BEB-CALDOCANA',
      name: 'Caldo de Cana Gelado 500ml',
      description: 'Extraído na hora de cana-de-açúcar fresca e super gelado.',
      price: 9.9,
      costPrice: 2.5,
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 200,
      minStockQty: 30,
      optionGroups: [caldoSaboresGroup],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-10',
      storeId: store1Id,
      categoryId: 'cat-05',
      sku: 'BEB-GUARANA350',
      name: 'Guaraná Antarctica Lança 350ml',
      description: 'Lata trincando de gelada.',
      price: 6.5,
      costPrice: 2.8,
      imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
      available: true,
      trackInventory: true,
      stockQty: 300,
      minStockQty: 40,
      optionGroups: [],
      createdAt: new Date().toISOString(),
    },
  ];

  const tables: Table[] = Array.from({ length: 12 }, (_, i) => ({
    id: `tbl-${i + 1}`,
    storeId: store1Id,
    number: String(i + 1),
    capacity: i < 4 ? 2 : i < 10 ? 4 : 6,
    status: i === 1 ? 'OCUPADA' : i === 4 ? 'AGUARDANDO_FECHAMENTO' : 'LIVRE',
    currentOrderId: i === 1 ? 'ord-sample-02' : i === 4 ? 'ord-sample-03' : undefined,
    customerName: i === 1 ? 'Rodrigo Lima' : i === 4 ? 'Camila Rocha' : undefined,
    waiterName: i === 1 || i === 4 ? 'Lucas Garçom' : undefined,
    openedAt: i === 1 || i === 4 ? new Date(Date.now() - 35 * 60000).toISOString() : undefined,
    peopleCount: i === 1 ? 2 : i === 4 ? 4 : undefined,
    totalAmount: i === 1 ? 48.8 : i === 4 ? 92.5 : undefined,
  }));

  const commands: Command[] = [
    {
      id: 'cmd-101',
      storeId: store1Id,
      number: '101',
      customerName: 'Fernando Costa',
      status: 'ABERTA',
      currentOrderId: 'ord-sample-04',
      totalAmount: 33.8,
      openedAt: new Date(Date.now() - 20 * 60000).toISOString(),
    },
    {
      id: 'cmd-102',
      storeId: store1Id,
      number: '102',
      customerName: 'Beatriz Santos',
      status: 'ABERTA',
      totalAmount: 0,
      openedAt: new Date().toISOString(),
    },
  ];

  const drivers: DeliveryDriver[] = [
    {
      id: 'drv-01',
      storeId: store1Id,
      name: 'Carlos Silva (Moto Honda 160)',
      phone: '(11) 97777-1111',
      vehicle: 'Honda CG 160 Fan - ABC1D23',
      status: 'DISPONIVEL',
      activeDeliveriesCount: 0,
      totalDeliveriesCompleted: 142,
    },
    {
      id: 'drv-02',
      storeId: store1Id,
      name: 'Marcos Oliveira (Yamaha Factor)',
      phone: '(11) 97777-2222',
      vehicle: 'Yamaha Factor 150 - XYZ9E87',
      status: 'EM_ENTREGA',
      activeDeliveriesCount: 1,
      totalDeliveriesCompleted: 98,
    },
  ];

  const deliveryZones: DeliveryZone[] = [
    { id: 'zone-01', storeId: store1Id, neighborhood: 'Centro', deliveryFee: 5.0, estimatedMinutes: 25, active: true },
    { id: 'zone-02', storeId: store1Id, neighborhood: 'Jardim América', deliveryFee: 7.0, estimatedMinutes: 30, active: true },
    { id: 'zone-03', storeId: store1Id, neighborhood: 'Vila Nova', deliveryFee: 8.5, estimatedMinutes: 35, active: true },
    { id: 'zone-04', storeId: store1Id, neighborhood: 'Bairro Alto', deliveryFee: 10.0, estimatedMinutes: 40, active: true },
  ];

  const inventoryItems: InventoryItem[] = [
    { id: 'inv-01', storeId: store1Id, name: 'Farinha de Trigo Especial Pastel', category: 'Ingredientes Base', unit: 'kg', currentStock: 85.0, minStock: 20.0, unitCost: 4.2, supplierName: 'Moinho Paulista' },
    { id: 'inv-02', storeId: store1Id, name: 'Óleo Vegetal Fritura', category: 'Insumos', unit: 'l', currentStock: 120.0, minStock: 30.0, unitCost: 6.8, supplierName: 'Distribuidora Fritura' },
    { id: 'inv-03', storeId: store1Id, name: 'Carne Moída Patinho', category: 'Carnes & Recheios', unit: 'kg', currentStock: 34.5, minStock: 10.0, unitCost: 28.0, supplierName: 'Frigorífico Boi Gordo' },
    { id: 'inv-04', storeId: store1Id, name: 'Requeijão Catupiry Pote 1.5kg', category: 'Laticínios', unit: 'un', currentStock: 14, minStock: 5, unitCost: 42.0, supplierName: 'Catupiry Distribuição' },
    { id: 'inv-05', storeId: store1Id, name: 'Queijo Mussarela Peça', category: 'Laticínios', unit: 'kg', currentStock: 22.0, minStock: 8.0, unitCost: 32.5, supplierName: 'Laticínios Minas' },
    { id: 'inv-06', storeId: store1Id, name: 'Cana de Açúcar em Gommos', category: 'Bebidas', unit: 'kg', currentStock: 150.0, minStock: 40.0, unitCost: 2.1, supplierName: 'Sítio CanaDoce' },
    { id: 'inv-07', storeId: store1Id, name: 'Caixa de Papelão Pastel Delivery', category: 'Embalagens', unit: 'un', currentStock: 450, minStock: 100, unitCost: 0.85, supplierName: 'Embalagens Express' },
  ];

  const inventoryMovements: InventoryMovement[] = [
    {
      id: 'mov-01',
      storeId: store1Id,
      inventoryItemId: 'inv-01',
      inventoryItemName: 'Farinha de Trigo Especial Pastel',
      type: 'ENTRADA',
      quantity: 50,
      previousStock: 35,
      newStock: 85,
      costUnit: 4.2,
      notes: 'Compra Semanal Nota Fiscal #48291',
      userEmail: adminEmail,
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
  ];

  const paymentConfigs: PaymentConfig[] = [
    { method: 'DINHEIRO', name: 'Dinheiro', active: true, feePercent: 0, feeFixed: 0, settlementDays: 0 },
    { method: 'PIX', name: 'PIX Instantâneo', active: true, feePercent: 0.8, feeFixed: 0, settlementDays: 0 },
    { method: 'DEBITO', name: 'Cartão de Débito', active: true, feePercent: 1.85, feeFixed: 0, settlementDays: 1 },
    { method: 'CREDITO', name: 'Cartão de Crédito', active: true, feePercent: 3.49, feeFixed: 0, settlementDays: 30 },
    { method: 'VR', name: 'Vale Refeição (Alelo/Sodexo/VR)', active: true, feePercent: 5.2, feeFixed: 0, settlementDays: 15 },
    { method: 'IFOOD', name: 'Pagamento via iFood', active: true, feePercent: 12.0, feeFixed: 0, settlementDays: 7 },
  ];

  const financialEntries: FinancialEntry[] = [
    {
      id: 'fin-01',
      storeId: store1Id,
      type: 'RECEITA',
      category: 'Vendas PDV',
      description: 'Fechamento de Caixa Turno Almoço',
      amount: 1420.8,
      paymentMethod: 'MULTIPLE',
      status: 'PAGO',
      dueDate: new Date().toISOString().split('T')[0],
      paymentDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'fin-02',
      storeId: store1Id,
      type: 'DESPESA',
      category: 'Fornecedor',
      description: 'Pagamento Nota Fiscal Moinho Paulista - Farinha',
      amount: 420.0,
      paymentMethod: 'PIX',
      status: 'PAGO',
      dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      paymentDate: new Date(Date.now() - 86400000).toISOString(),
      supplierName: 'Moinho Paulista',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'fin-03',
      storeId: store1Id,
      type: 'DESPESA',
      category: 'Aluguel',
      description: 'Aluguel do Imóvel Loja Centro',
      amount: 3500.0,
      paymentMethod: 'BOLETO',
      status: 'PENDENTE',
      dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      supplierName: 'Imobiliária Central',
      createdAt: new Date().toISOString(),
    },
  ];

  const customers: Customer[] = [
    {
      id: 'cust-01',
      storeId: store1Id,
      name: 'Gabriel Martins',
      phone: '(11) 98888-1234',
      email: 'gabriel.martins@gmail.com',
      addresses: [
        {
          id: 'addr-01',
          street: 'Rua Augusta',
          number: '800',
          neighborhood: 'Centro',
          city: 'São Paulo',
          complement: 'Apto 42',
          isDefault: true,
        },
      ],
      totalOrders: 14,
      totalSpent: 382.5,
      avgTicket: 27.32,
      cashbackBalance: 19.12,
      preferredChannel: 'Cardápio Digital',
      tags: ['VIP', 'Recorrente', 'Delivery'],
      createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
      lastOrderAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'cust-02',
      storeId: store1Id,
      name: 'Mariana Souza',
      phone: '(11) 97777-5678',
      email: 'mariana.souza@outlook.com',
      addresses: [
        {
          id: 'addr-02',
          street: 'Av. Paulista',
          number: '1200',
          neighborhood: 'Jardim América',
          city: 'São Paulo',
          complement: 'Bloco B 101',
          isDefault: true,
        },
      ],
      totalOrders: 6,
      totalSpent: 168.0,
      avgTicket: 28.0,
      cashbackBalance: 8.4,
      preferredChannel: 'iFood',
      tags: ['Recorrente', 'iFood'],
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      lastOrderAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
  ];

  const coupons: Coupon[] = [
    {
      id: 'coup-01',
      storeId: store1Id,
      code: 'PASTEL10',
      name: '10% OFF Primeira Compra',
      type: 'PERCENTAGE',
      value: 10,
      minOrderValue: 25.0,
      usageLimit: 100,
      usedCount: 18,
      validUntil: '2026-12-31',
      channels: ['Delivery', 'Cardápio Digital', 'WhatsApp'],
      active: true,
    },
    {
      id: 'coup-02',
      storeId: store1Id,
      code: 'CANA5',
      name: 'Desconto de R$ 5,00 no Caldo de Cana',
      type: 'FIXED',
      value: 5.0,
      minOrderValue: 30.0,
      usageLimit: 50,
      usedCount: 7,
      validUntil: '2026-12-31',
      channels: ['Delivery', 'PDV', 'Mesa', 'Cardápio Digital'],
      active: true,
    },
  ];

  const loyaltyPrograms: LoyaltyProgram[] = [
    {
      id: 'loy-01',
      storeId: store1Id,
      active: true,
      cashbackPercent: 5.0, // 5% cashback on every completed order
      minSpendToRedeem: 10.0,
      validityDays: 90,
    },
  ];

  const whatsappConnections: WhatsAppConnection[] = [
    {
      storeId: store1Id,
      connected: true,
      phoneNumber: '+55 11 98765-4321',
      status: 'CONNECTED',
      aiBotEnabled: true,
      aiBotGreeting: 'Olá! Bem-vindo ao Império do Pastel! 🥟 Como posso te ajudar hoje?',
      aiPromptRules: 'Você é o assistente virtual simpático da pastelaria Império do Pastel. Responda dúvidas sobre cardápio, sabores de pastéis, caldo de cana, horários e acompanhe o status dos pedidos dos clientes.',
    },
  ];

  const integrationStatuses: IntegrationStatus[] = [
    {
      storeId: store1Id,
      ifoodConnected: true,
      food99Connected: false,
      lastIfoodSync: new Date(Date.now() - 10 * 60000).toISOString(),
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord-sample-01',
      orderNumber: 1001,
      storeId: store1Id,
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
      updatedAt: new Date(Date.now() - 15 * 60000).toISOString(),
      status: 'Em preparo',
      type: 'DELIVERY',
      origin: 'Cardápio Digital',
      customerId: 'cust-01',
      customerName: 'Gabriel Martins',
      customerPhone: '(11) 98888-1234',
      deliveryAddress: {
        street: 'Rua Augusta',
        number: '800',
        neighborhood: 'Centro',
        city: 'São Paulo',
        complement: 'Apto 42',
      },
      driverId: 'drv-02',
      driverName: 'Marcos Oliveira',
      items: [
        {
          id: 'item-01',
          productId: 'prod-01',
          productName: 'Pastel de Carne com Azeitonas',
          unitPrice: 14.9,
          quantity: 2,
          subtotal: 29.8,
          notes: 'Bem crocante por favor',
          selectedOptions: [
            { groupId: 'grp-molhos', groupName: 'Molhos', optionId: 'opt-m1', optionName: 'Maionese Especial', price: 0 },
            { groupId: 'grp-adicionais', groupName: 'Adicionais', optionId: 'opt-a1', optionName: 'Catupiry Extra', price: 4.5 },
          ],
        },
        {
          id: 'item-02',
          productId: 'prod-09',
          productName: 'Caldo de Cana Gelado 500ml',
          unitPrice: 9.9,
          quantity: 1,
          subtotal: 9.9,
          selectedOptions: [
            { groupId: 'grp-caldo', groupName: 'Sabor Caldo', optionId: 'opt-c2', optionName: 'Com Limão Taiti', price: 0 },
          ],
        },
      ],
      subtotal: 44.2,
      discount: 0,
      deliveryFee: 5.0,
      additionalFee: 0,
      total: 49.2,
      payments: [{ method: 'PIX', amount: 49.2, netAmount: 48.8 }],
      changeDue: 0,
      notes: 'Entregar na portaria',
      pixStatus: 'PAID',
    },
    {
      id: 'ord-sample-02',
      orderNumber: 1002,
      storeId: store1Id,
      createdAt: new Date(Date.now() - 35 * 60000).toISOString(),
      updatedAt: new Date(Date.now() - 25 * 60000).toISOString(),
      status: 'Confirmado',
      type: 'DINE_IN',
      origin: 'Mesa',
      customerName: 'Rodrigo Lima',
      customerPhone: '(11) 91234-5678',
      tableNumber: '2',
      waiterName: 'Lucas Garçom',
      items: [
        {
          id: 'item-03',
          productId: 'prod-04',
          productName: 'Pastel Especial Império Suprema',
          unitPrice: 24.9,
          quantity: 1,
          subtotal: 24.9,
          selectedOptions: [],
        },
        {
          id: 'item-04',
          productId: 'prod-09',
          productName: 'Caldo de Cana Gelado 500ml',
          unitPrice: 9.9,
          quantity: 2,
          subtotal: 19.8,
          selectedOptions: [],
        },
      ],
      subtotal: 44.7,
      discount: 0,
      deliveryFee: 0,
      additionalFee: 4.1, // 10% serviço
      total: 48.8,
      payments: [],
      changeDue: 0,
    },
    {
      id: 'ord-sample-03',
      orderNumber: 1003,
      storeId: store1Id,
      createdAt: new Date(Date.now() - 50 * 60000).toISOString(),
      updatedAt: new Date(Date.now() - 10 * 60000).toISOString(),
      status: 'Aguardando',
      type: 'DINE_IN',
      origin: 'Mesa',
      customerName: 'Camila Rocha',
      customerPhone: '(11) 99999-8888',
      tableNumber: '5',
      waiterName: 'Lucas Garçom',
      items: [
        {
          id: 'item-05',
          productId: 'prod-08',
          productName: 'Porção Mix Mini Pastéis (12 Unidades)',
          unitPrice: 32.9,
          quantity: 2,
          subtotal: 65.8,
          selectedOptions: [],
        },
        {
          id: 'item-06',
          productId: 'prod-10',
          productName: 'Guaraná Antarctica Lança 350ml',
          unitPrice: 6.5,
          quantity: 4,
          subtotal: 26.0,
          selectedOptions: [],
        },
      ],
      subtotal: 91.8,
      discount: 0,
      deliveryFee: 0,
      additionalFee: 0,
      total: 91.8,
      payments: [],
      changeDue: 0,
    },
    {
      id: 'ord-sample-04',
      orderNumber: 1004,
      storeId: store1Id,
      createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
      updatedAt: new Date(Date.now() - 20 * 60000).toISOString(),
      status: 'Em preparo',
      type: 'COUNTER',
      origin: 'Balcão',
      customerName: 'Fernando Costa',
      customerPhone: '(11) 95555-4444',
      commandNumber: '101',
      items: [
        {
          id: 'item-07',
          productId: 'prod-02',
          productName: 'Pastel de Queijo Mussarela Duplo',
          unitPrice: 14.5,
          quantity: 1,
          subtotal: 14.5,
          selectedOptions: [],
        },
        {
          id: 'item-08',
          productId: 'prod-06',
          productName: 'Pastel Doce de Nutella com Morango',
          unitPrice: 18.9,
          quantity: 1,
          subtotal: 18.9,
          selectedOptions: [],
        },
      ],
      subtotal: 33.4,
      discount: 0,
      deliveryFee: 0,
      additionalFee: 0,
      total: 33.4,
      payments: [],
      changeDue: 0,
    },
    {
      id: 'ord-sample-05',
      orderNumber: 1005,
      storeId: store1Id,
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 1.5 * 3600000).toISOString(),
      status: 'Entregue',
      type: 'DELIVERY',
      origin: 'iFood',
      customerName: 'Mariana Souza',
      customerPhone: '(11) 97777-5678',
      deliveryAddress: {
        street: 'Av. Paulista',
        number: '1200',
        neighborhood: 'Jardim América',
        city: 'São Paulo',
      },
      driverId: 'drv-01',
      driverName: 'Carlos Silva',
      items: [
        {
          id: 'item-09',
          productId: 'prod-03',
          productName: 'Pastel de Frango com Catupiry Original',
          unitPrice: 16.9,
          quantity: 2,
          subtotal: 33.8,
          selectedOptions: [],
        },
      ],
      subtotal: 33.8,
      discount: 3.8,
      deliveryFee: 7.0,
      additionalFee: 0,
      total: 37.0,
      payments: [{ method: 'IFOOD', amount: 37.0, netAmount: 32.56 }],
      changeDue: 0,
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'aud-01',
      storeId: store1Id,
      userEmail: adminEmail,
      action: 'SISTEMA_INICIALIZADO',
      module: 'SISTEMA',
      details: 'Sistema Pastelaria Pro inicializado com sucesso e dados de semente carregados.',
      createdAt: new Date().toISOString(),
    },
  ];

  const notifications: Notification[] = [
    {
      id: 'notif-01',
      storeId: store1Id,
      title: 'Novo Pedido Recebido #1001',
      message: 'Pedido Delivery no valor de R$ 49,20 recebido via Cardápio Digital.',
      type: 'INFO',
      read: false,
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    },
  ];

  return {
    stores,
    users,
    categories,
    products,
    orders,
    tables,
    commands,
    drivers,
    deliveryZones,
    inventoryItems,
    inventoryMovements,
    paymentConfigs,
    financialEntries,
    customers,
    coupons,
    loyaltyPrograms,
    whatsappConnections,
    integrationStatuses,
    auditLogs,
    notifications,
  };
}

export function getDB(): DBData {
  if (dbCache) return dbCache;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      dbCache = JSON.parse(content);
      return dbCache!;
    } catch (err) {
      console.error('Erro ao ler banco de dados JSON, recriando semente:', err);
    }
  }

  dbCache = seedInitialData();
  saveDB(dbCache);
  return dbCache;
}

export function saveDB(data: DBData): void {
  dbCache = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Erro ao salvar banco de dados em disco:', err);
  }
}

export function recordAudit(storeId: string, userEmail: string, action: string, module: string, details: string): void {
  const db = getDB();
  const log: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    storeId,
    userEmail,
    action,
    module,
    details,
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(log);
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  saveDB(db);
}
