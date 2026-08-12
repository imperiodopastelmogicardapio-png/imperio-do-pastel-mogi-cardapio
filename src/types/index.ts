export type UserRole = 'ADMIN' | 'MANAGER' | 'CASHIER' | 'KITCHEN' | 'WAITER' | 'DRIVER';

export interface Permission {
  dashboard: boolean;
  orders: boolean;
  pdv: boolean;
  tables: boolean;
  commands: boolean;
  kds: boolean;
  delivery: boolean;
  products: boolean;
  inventory: boolean;
  customers: boolean;
  crm: boolean;
  loyalty: boolean;
  marketing: boolean;
  whatsapp: boolean;
  financial: boolean;
  reports: boolean;
  employees: boolean;
  integrations: boolean;
  multiStore: boolean;
  settings: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  storeId: string;
  pinCode?: string;
  active: boolean;
  permissions: Permission;
  createdAt: string;
}

export type Employee = User;

export interface Store {
  id: string;
  name: string;
  slug: string;
  companyName: string;
  cnpj: string;
  phone: string;
  email: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  logoUrl: string;
  bannerUrl: string;
  primaryColor: string;
  secondaryColor: string;
  layoutMode: 'SCROLL' | 'STEPS';
  active: boolean;
  minDeliveryOrder: number;
  minTakeoutOrder: number;
  estimatedDeliveryTime: string;
  estimatedTakeoutTime: string;
  allowDelivery: boolean;
  allowTakeout: boolean;
  allowDineIn: boolean;
  allowScheduling: boolean;
  businessHours: {
    dayOfWeek: number; // 0 = Sun, 1 = Mon ...
    dayName: string;
    isOpen: boolean;
    shifts: { open: string; close: string }[];
  }[];
}

export interface OptionItem {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export interface OptionGroup {
  id: string;
  name: string;
  required: boolean;
  minSelection: number;
  maxSelection: number;
  options: OptionItem[];
}

export interface Category {
  id: string;
  storeId: string;
  name: string;
  icon?: string;
  displayOrder: number;
  active: boolean;
}

export interface Product {
  id: string;
  storeId: string;
  categoryId: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  costPrice: number;
  imageUrl: string;
  available: boolean;
  trackInventory: boolean;
  stockQty: number;
  minStockQty: number;
  optionGroups: OptionGroup[];
  createdAt: string;
}

export type OrderStatus =
  | 'Aguardando'
  | 'Confirmado'
  | 'Em preparo'
  | 'Pronto'
  | 'Aguardando retirada'
  | 'Em entrega'
  | 'Entregue'
  | 'Cancelado';

export type OrderOrigin =
  | 'PDV'
  | 'Mesa'
  | 'Balcão'
  | 'Delivery'
  | 'Cardápio Digital'
  | 'iFood'
  | '99Food'
  | 'WhatsApp'
  | 'QR Code'
  | 'Garçom'
  | 'Manual';

export type OrderType = 'DELIVERY' | 'TAKEOUT' | 'DINE_IN' | 'COUNTER';

export type PaymentMethodType =
  | 'DINHEIRO'
  | 'DEBITO'
  | 'CREDITO'
  | 'PIX'
  | 'VR'
  | 'VA'
  | 'IFOOD'
  | 'ONLINE'
  | 'OUTROS';

export interface PaymentSplit {
  method: PaymentMethodType;
  amount: number;
  receivedAmount?: number;
  change?: number;
  feePercent?: number;
  feeFixed?: number;
  netAmount?: number;
}

export interface OrderItemOption {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  price: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  notes?: string;
  selectedOptions: OrderItemOption[];
}

export interface Order {
  id: string;
  orderNumber: number; // e.g. 1001
  storeId: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  type: OrderType;
  origin: OrderOrigin;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress?: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    complement?: string;
    reference?: string;
  };
  tableNumber?: string;
  commandNumber?: string;
  waiterId?: string;
  waiterName?: string;
  driverId?: string;
  driverName?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  additionalFee: number;
  total: number;
  payments: PaymentSplit[];
  changeDue: number;
  notes?: string;
  cancellationReason?: string;
  scheduledFor?: string;
  pixQrCode?: string;
  pixCopyPaste?: string;
  pixStatus?: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED';
}

export interface Table {
  id: string;
  storeId: string;
  number: string;
  capacity: number;
  status: 'LIVRE' | 'OCUPADA' | 'RESERVADA' | 'AGUARDANDO_FECHAMENTO' | 'FECHADA';
  currentOrderId?: string;
  customerName?: string;
  waiterName?: string;
  openedAt?: string;
  peopleCount?: number;
  totalAmount?: number;
}

export interface Command {
  id: string;
  storeId: string;
  number: string;
  customerName: string;
  tableNumber?: string;
  status: 'ABERTA' | 'FECHADA';
  currentOrderId?: string;
  totalAmount?: number;
  openedAt?: string;
}

export interface DeliveryDriver {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  vehicle: string;
  status: 'DISPONIVEL' | 'EM_ENTREGA' | 'INDISPONIVEL';
  activeDeliveriesCount: number;
  totalDeliveriesCompleted: number;
}

export interface DeliveryZone {
  id: string;
  storeId: string;
  neighborhood: string;
  deliveryFee: number;
  estimatedMinutes: number;
  active: boolean;
}

export interface KdsTicket {
  id: string;
  orderId: string;
  orderNumber: number;
  tableNumber?: string;
  commandNumber?: string;
  customerName: string;
  origin: OrderOrigin;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  notes?: string;
}

export interface InventoryItem {
  id: string;
  storeId: string;
  name: string;
  category: string;
  unit: string; // kg, g, un, l, ml
  currentStock: number;
  minStock: number;
  unitCost: number;
  supplierName?: string;
  lastRestockDate?: string;
}

export interface InventoryMovement {
  id: string;
  storeId: string;
  inventoryItemId: string;
  inventoryItemName: string;
  type: 'ENTRADA' | 'SAIDA' | 'AJUSTE' | 'PERDA' | 'PRODUCAO' | 'VENDA';
  quantity: number;
  previousStock: number;
  newStock: number;
  costUnit: number;
  notes: string;
  userEmail: string;
  createdAt: string;
}

export interface PaymentConfig {
  method: PaymentMethodType;
  name: string;
  active: boolean;
  feePercent: number;
  feeFixed: number;
  settlementDays: number;
}

export interface FinancialEntry {
  id: string;
  storeId: string;
  type: 'RECEITA' | 'DESPESA';
  category: string;
  description: string;
  amount: number;
  paymentMethod?: string;
  status: 'PAGO' | 'PENDENTE';
  dueDate: string;
  paymentDate?: string;
  supplierName?: string;
  orderId?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  email?: string;
  addresses: {
    id: string;
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    complement?: string;
    reference?: string;
    isDefault: boolean;
  }[];
  birthDate?: string;
  totalOrders: number;
  totalSpent: number;
  avgTicket: number;
  cashbackBalance: number;
  preferredChannel: string;
  tags: string[]; // e.g. "VIP", "Recorrente", "Inativo", "Delivery"
  createdAt: string;
  lastOrderAt?: string;
}

export interface Coupon {
  id: string;
  storeId: string;
  code: string;
  name?: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderValue: number;
  usageLimit: number;
  usedCount: number;
  validUntil: string;
  channels: OrderOrigin[];
  active: boolean;
}

export interface LoyaltyProgram {
  id: string;
  storeId: string;
  active: boolean;
  cashbackPercent: number;
  minSpendToRedeem: number;
  validityDays: number;
}

export interface WhatsAppConnection {
  storeId: string;
  connected: boolean;
  phoneNumber?: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'PAIRING';
  qrCodeUrl?: string;
  aiBotEnabled: boolean;
  aiBotGreeting: string;
  aiPromptRules: string;
}

export interface IntegrationStatus {
  storeId: string;
  ifoodConnected: boolean;
  food99Connected: boolean;
  lastIfoodSync?: string;
  last99FoodSync?: string;
}

export interface AuditLog {
  id: string;
  storeId: string;
  userEmail: string;
  action: string;
  module: string;
  details: string;
  ip?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  storeId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  read: boolean;
  createdAt: string;
}
