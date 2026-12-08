import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Barcode,
  Boxes,
  CheckCircle2,
  Cookie,
  CupSoda,
  Download,
  Edit3,
  History,
  Layers,
  Minus,
  Package,
  PackageCheck,
  PackagePlus,
  Plus,
  QrCode,
  RefreshCw,
  ScanBarcode,
  Search,
  ShoppingBag,
  Soup,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';

// ============================================================================
// Types & Interfaces
// ============================================================================

type CategoryName =
  | 'เครื่องดื่ม'
  | 'ขนมขบเคี้ยว'
  | 'อาหารแห้งและเครื่องปรุง'
  | 'ของใช้ส่วนตัว'
  | 'เบ็ดเตล็ด';

type StockStatus = 'NORMAL' | 'LOW' | 'OUT';
type TransactionType = 'IN' | 'OUT';
type ActiveView = 'inventory' | 'history';
type StatusFilter = 'ALL' | 'NORMAL' | 'LOW' | 'OUT';

interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategoryName;
  unit: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  updatedAt: string;
}

interface Transaction {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  unit: string;
  type: TransactionType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reference: string;
  staff: string;
  timestamp: string;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error';
  title: string;
  detail?: string;
}

// ============================================================================
// Constants & Initial Mock Data
// ============================================================================

const CATEGORIES: CategoryName[] = [
  'เครื่องดื่ม',
  'ขนมขบเคี้ยว',
  'อาหารแห้งและเครื่องปรุง',
  'ของใช้ส่วนตัว',
  'เบ็ดเตล็ด',
];

const STAFF_PRESETS = ['สมชาย (ผู้จัดการ)', 'สุดา (แคชเชียร์)', 'วิชัย (คลังสินค้า)'];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    sku: '8850123450011',
    name: 'น้ำดื่มคริสตัล 600 มล. (แพ็ค 12 ขวด)',
    category: 'เครื่องดื่ม',
    unit: 'แพ็ค',
    costPrice: 42,
    sellPrice: 60,
    stock: 4,
    minStock: 10,
    updatedAt: '2026-12-07T18:10:00',
  },
  {
    id: 'prod-2',
    sku: '8851952350161',
    name: 'กาแฟกระป๋อง เบอร์ดี้ โรบัสต้า 180 มล.',
    category: 'เครื่องดื่ม',
    unit: 'กระป๋อง',
    costPrice: 11.5,
    sellPrice: 17,
    stock: 0,
    minStock: 24,
    updatedAt: '2026-12-07T17:45:00',
  },
  {
    id: 'prod-3',
    sku: '8850157400121',
    name: 'มันฝรั่งทอดกรอบ เลย์ รสมันฝรั่งแท้ 73 ก.',
    category: 'ขนมขบเคี้ยว',
    unit: 'ซอง',
    costPrice: 22,
    sellPrice: 32,
    stock: 38,
    minStock: 15,
    updatedAt: '2026-12-07T15:20:00',
  },
  {
    id: 'prod-4',
    sku: '8850987101234',
    name: 'บะหมี่กึ่งสำเร็จรูป มาม่า ต้มยำกุ้ง (กล่อง 30 ซอง)',
    category: 'อาหารแห้งและเครื่องปรุง',
    unit: 'กล่อง',
    costPrice: 165,
    sellPrice: 210,
    stock: 6,
    minStock: 8,
    updatedAt: '2026-12-07T14:05:00',
  },
  {
    id: 'prod-5',
    sku: '8850006321045',
    name: 'ยาสีฟัน คอลเกต รสยอดนิยม 150 ก.',
    category: 'ของใช้ส่วนตัว',
    unit: 'หลอด',
    costPrice: 48,
    sellPrice: 69,
    stock: 22,
    minStock: 10,
    updatedAt: '2026-12-07T11:30:00',
  },
  {
    id: 'prod-6',
    sku: '8851123210889',
    name: 'น้ำปลาแท้ ตราปลาหมึก 700 มล.',
    category: 'อาหารแห้งและเครื่องปรุง',
    unit: 'ขวด',
    costPrice: 28,
    sellPrice: 39,
    stock: 19,
    minStock: 12,
    updatedAt: '2026-12-07T10:15:00',
  },
  {
    id: 'prod-7',
    sku: '8850309112233',
    name: 'สบู่เหลว ลักส์ ซอฟท์ โรส 450 มล.',
    category: 'ของใช้ส่วนตัว',
    unit: 'ขวด',
    costPrice: 92,
    sellPrice: 139,
    stock: 5,
    minStock: 6,
    updatedAt: '2026-12-06T19:40:00',
  },
  {
    id: 'prod-8',
    sku: '8852008991102',
    name: 'ชาเขียว อิชิตัน น้ำผึ้งผสมมะนาว 420 มล.',
    category: 'เครื่องดื่ม',
    unit: 'ขวด',
    costPrice: 14,
    sellPrice: 20,
    stock: 45,
    minStock: 20,
    updatedAt: '2026-12-07T09:50:00',
  },
  {
    id: 'prod-9',
    sku: '8854001223344',
    name: 'ถ่านไฟฉาย อัลคาไลน์ AA (แพ็ค 4 ก้อน)',
    category: 'เบ็ดเตล็ด',
    unit: 'แพ็ค',
    costPrice: 58,
    sellPrice: 89,
    stock: 14,
    minStock: 6,
    updatedAt: '2026-12-06T16:00:00',
  },
  {
    id: 'prod-10',
    sku: '8859112200338',
    name: 'กระดาษทิชชู่เช็ดหน้า คลีเน็กซ์ (แพ็ค 4 กล่อง)',
    category: 'ของใช้ส่วนตัว',
    unit: 'แพ็ค',
    costPrice: 98,
    sellPrice: 135,
    stock: 0,
    minStock: 5,
    updatedAt: '2026-12-07T16:30:00',
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1008',
    productId: 'prod-1',
    sku: '8850123450011',
    productName: 'น้ำดื่มคริสตัล 600 มล. (แพ็ค 12 ขวด)',
    unit: 'แพ็ค',
    type: 'OUT',
    quantity: 8,
    previousStock: 12,
    newStock: 4,
    reference: 'ขายหน้าร้าน (POS-261207-084)',
    staff: 'สุดา (แคชเชียร์)',
    timestamp: '2026-12-07T18:10:00',
  },
  {
    id: 'tx-1007',
    productId: 'prod-2',
    sku: '8851952350161',
    productName: 'กาแฟกระป๋อง เบอร์ดี้ โรบัสต้า 180 มล.',
    unit: 'กระป๋อง',
    type: 'OUT',
    quantity: 12,
    previousStock: 12,
    newStock: 0,
    reference: 'เบิกเติมตู้แช่หน้าร้าน (รอบบ่าย)',
    staff: 'วิชัย (คลังสินค้า)',
    timestamp: '2026-12-07T17:45:00',
  },
  {
    id: 'tx-1006',
    productId: 'prod-10',
    sku: '8859112200338',
    productName: 'กระดาษทิชชู่เช็ดหน้า คลีเน็กซ์ (แพ็ค 4 กล่อง)',
    unit: 'แพ็ค',
    type: 'OUT',
    quantity: 3,
    previousStock: 3,
    newStock: 0,
    reference: 'ขายหน้าร้าน (POS-261207-061)',
    staff: 'สุดา (แคชเชียร์)',
    timestamp: '2026-12-07T16:30:00',
  },
  {
    id: 'tx-1005',
    productId: 'prod-3',
    sku: '8850157400121',
    productName: 'มันฝรั่งทอดกรอบ เลย์ รสมันฝรั่งแท้ 73 ก.',
    unit: 'ซอง',
    type: 'IN',
    quantity: 24,
    previousStock: 14,
    newStock: 38,
    reference: 'ใบส่งของ PO-2026-1207-04 (PepsiCo)',
    staff: 'สมชาย (ผู้จัดการ)',
    timestamp: '2026-12-07T15:20:00',
  },
  {
    id: 'tx-1004',
    productId: 'prod-4',
    sku: '8850987101234',
    productName: 'บะหมี่กึ่งสำเร็จรูป มาม่า ต้มยำกุ้ง (กล่อง 30 ซอง)',
    unit: 'กล่อง',
    type: 'OUT',
    quantity: 4,
    previousStock: 10,
    newStock: 6,
    reference: 'เบิกจัดเรียงชั้นวางโซน A2',
    staff: 'วิชัย (คลังสินค้า)',
    timestamp: '2026-12-07T14:05:00',
  },
  {
    id: 'tx-1003',
    productId: 'prod-8',
    sku: '8852008991102',
    productName: 'ชาเขียว อิชิตัน น้ำผึ้งผสมมะนาว 420 มล.',
    unit: 'ขวด',
    type: 'IN',
    quantity: 36,
    previousStock: 9,
    newStock: 45,
    reference: 'ใบส่งของ PO-2026-1207-01 (Ichitan)',
    staff: 'สมชาย (ผู้จัดการ)',
    timestamp: '2026-12-07T09:50:00',
  },
  {
    id: 'tx-1002',
    productId: 'prod-7',
    sku: '8850309112233',
    productName: 'สบู่เหลว ลักส์ ซอฟท์ โรส 450 มล.',
    unit: 'ขวด',
    type: 'OUT',
    quantity: 2,
    previousStock: 7,
    newStock: 5,
    reference: 'ขายหน้าร้าน (POS-261206-119)',
    staff: 'สุดา (แคชเชียร์)',
    timestamp: '2026-12-06T19:40:00',
  },
  {
    id: 'tx-1001',
    productId: 'prod-9',
    sku: '8854001223344',
    productName: 'ถ่านไฟฉาย อัลคาไลน์ AA (แพ็ค 4 ก้อน)',
    unit: 'แพ็ค',
    type: 'IN',
    quantity: 10,
    previousStock: 4,
    newStock: 14,
    reference: 'ใบส่งของ PO-2026-1206-09',
    staff: 'สมชาย (ผู้จัดการ)',
    timestamp: '2026-12-06T16:00:00',
  },
];

// ============================================================================
// Helper Functions
// ============================================================================

function getStockStatus(product: Pick<Product, 'stock' | 'minStock'>): StockStatus {
  if (product.stock <= 0) return 'OUT';
  if (product.stock <= product.minStock) return 'LOW';
  return 'NORMAL';
}

function formatCurrency(amount: number): string {
  return `฿${amount.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function generateEan13(): string {
  const prefix = '885';
  let body = '';
  for (let i = 0; i < 10; i += 1) {
    body += Math.floor(Math.random() * 10).toString();
  }
  return prefix + body;
}

function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: CategoryName;
  className?: string;
}) {
  switch (category) {
    case 'เครื่องดื่ม':
      return <CupSoda className={className} />;
    case 'ขนมขบเคี้ยว':
      return <Cookie className={className} />;
    case 'อาหารแห้งและเครื่องปรุง':
      return <Soup className={className} />;
    case 'ของใช้ส่วนตัว':
      return <ShoppingBag className={className} />;
    case 'เบ็ดเตล็ด':
    default:
      return <Package className={className} />;
  }
}

function getCategoryStyle(category: CategoryName): string {
  switch (category) {
    case 'เครื่องดื่ม':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'ขนมขบเคี้ยว':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'อาหารแห้งและเครื่องปรุง':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'ของใช้ส่วนตัว':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'เบ็ดเตล็ด':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function StatusDisplay({ status }: { status: StockStatus }) {
  if (status === 'OUT') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        หมดสต็อก
      </span>
    );
  }
  if (status === 'LOW') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-md whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        ใกล้หมด
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      ปกติ
    </span>
  );
}

// ============================================================================
// Main Application Component
// ============================================================================

export default function App() {
  // Core Inventory State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);

  // Navigation & Filters
  const [activeView, setActiveView] = useState<ActiveView>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryName | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  // History Filters
  const [historySearch, setHistorySearch] = useState('');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<'ALL' | TransactionType>('ALL');

  // Modals State
  const [stockModal, setStockModal] = useState<{
    productId: string;
    mode: TransactionType;
  } | null>(null);
  const [productFormModal, setProductFormModal] = useState<{
    mode: 'add' | 'edit';
    product?: Product;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannedProductId, setScannedProductId] = useState<string | null>(null);

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  };

  // Close top-most modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (deleteTarget) {
        setDeleteTarget(null);
      } else if (stockModal) {
        setStockModal(null);
      } else if (productFormModal) {
        setProductFormModal(null);
      } else if (scannerOpen) {
        setScannerOpen(false);
        setScannedProductId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteTarget, stockModal, productFormModal, scannerOpen]);

  // Derived Dashboard Metrics
  const metrics = useMemo(() => {
    let totalUnits = 0;
    let totalCostValue = 0;
    let totalRetailValue = 0;
    let lowCount = 0;
    let outCount = 0;

    for (const p of products) {
      totalUnits += p.stock;
      totalCostValue += p.stock * p.costPrice;
      totalRetailValue += p.stock * p.sellPrice;
      const st = getStockStatus(p);
      if (st === 'LOW') lowCount += 1;
      if (st === 'OUT') outCount += 1;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    let todayInUnits = 0;
    let todayOutUnits = 0;
    let todayTxCount = 0;

    // Also include 2026-12-07 mock baseline if system date differs or match current day
    const referenceDate =
      transactions.some((tx) => tx.timestamp.startsWith(todayStr))
        ? todayStr
        : '2026-12-07';

    for (const tx of transactions) {
      if (tx.timestamp.startsWith(referenceDate)) {
        todayTxCount += 1;
        if (tx.type === 'IN') todayInUnits += tx.quantity;
        else todayOutUnits += tx.quantity;
      }
    }

    return {
      totalSkus: products.length,
      totalUnits,
      totalCostValue,
      totalRetailValue,
      lowCount,
      outCount,
      alertTotal: lowCount + outCount,
      todayTxCount,
      todayInUnits,
      todayOutUnits,
    };
  }, [products, transactions]);

  const urgentProducts = useMemo(() => {
    return products
      .filter((p) => getStockStatus(p) !== 'NORMAL')
      .sort((a, b) => a.stock - a.minStock - (b.stock - b.minStock));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      const st = getStockStatus(p);
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const filteredTransactions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (historyTypeFilter !== 'ALL' && tx.type !== historyTypeFilter) return false;
      if (!q) return true;
      return (
        tx.productName.toLowerCase().includes(q) ||
        tx.sku.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.staff.toLowerCase().includes(q)
      );
    });
  }, [transactions, historySearch, historyTypeFilter]);

  const historySummary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'IN') totalIn += tx.quantity;
      else totalOut += tx.quantity;
    }
    return { count: filteredTransactions.length, totalIn, totalOut };
  }, [filteredTransactions]);

  // Quick Barcode Enter Handler on Top Search Input
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const raw = searchQuery.trim().toLowerCase();
    if (!raw) return;

    const exactSkuMatch = products.find((p) => p.sku.toLowerCase() === raw);
    if (exactSkuMatch) {
      setScannedProductId(exactSkuMatch.id);
      setScannerOpen(true);
      return;
    }

    if (filteredProducts.length === 1) {
      setScannedProductId(filteredProducts[0].id);
      setScannerOpen(true);
    }
  };

  // Stock Transaction Execution
  const handleExecuteStockTransaction = (payload: {
    productId: string;
    type: TransactionType;
    quantity: number;
    reference: string;
    staff: string;
  }) => {
    const target = products.find((p) => p.id === payload.productId);
    if (!target) return;

    if (payload.type === 'OUT' && payload.quantity > target.stock) {
      pushToast({
        type: 'error',
        title: 'เบิกสินค้าไม่สำเร็จ',
        detail: `คงเหลือเพียง ${target.stock} ${target.unit}`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const newStock =
      payload.type === 'IN'
        ? target.stock + payload.quantity
        : target.stock - payload.quantity;

    setProducts((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? { ...item, stock: newStock, updatedAt: nowIso }
          : item
      )
    );

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      productId: target.id,
      sku: target.sku,
      productName: target.name,
      unit: target.unit,
      type: payload.type,
      quantity: payload.quantity,
      previousStock: target.stock,
      newStock,
      reference: payload.reference.trim(),
      staff: payload.staff.trim() || STAFF_PRESETS[0],
      timestamp: nowIso,
    };

    setTransactions((prev) => [newTx, ...prev]);

    const newStatus = getStockStatus({ stock: newStock, minStock: target.minStock });
    pushToast({
      type: newStatus === 'OUT' || newStatus === 'LOW' ? 'warning' : 'success',
      title:
        payload.type === 'IN'
          ? `รับเข้า +${payload.quantity} ${target.unit} สำเร็จ`
          : `เบิกออก -${payload.quantity} ${target.unit} สำเร็จ`,
      detail: `${target.name} · คงเหลือปัจจุบัน ${newStock} ${target.unit}`,
    });

    setStockModal(null);
  };

  // Product Create / Update
  const handleSaveProduct = (formData: {
    sku: string;
    name: string;
    category: CategoryName;
    unit: string;
    costPrice: number;
    sellPrice: number;
    stock: number;
    minStock: number;
  }) => {
    const nowIso = new Date().toISOString();

    if (productFormModal?.mode === 'edit' && productFormModal.product) {
      const editingId = productFormModal.product.id;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? {
                ...p,
                sku: formData.sku,
                name: formData.name,
                category: formData.category,
                unit: formData.unit,
                costPrice: formData.costPrice,
                sellPrice: formData.sellPrice,
                minStock: formData.minStock,
                updatedAt: nowIso,
              }
            : p
        )
      );
      pushToast({
        type: 'success',
        title: 'บันทึกการแก้ไขสินค้าแล้ว',
        detail: `${formData.name} (${formData.sku})`,
      });
    } else {
      const newId = `prod-${Date.now()}`;
      const created: Product = {
        id: newId,
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        unit: formData.unit,
        costPrice: formData.costPrice,
        sellPrice: formData.sellPrice,
        stock: formData.stock,
        minStock: formData.minStock,
        updatedAt: nowIso,
      };
      setProducts((prev) => [created, ...prev]);

      if (formData.stock > 0) {
        const openingTx: Transaction = {
          id: `tx-${Date.now()}`,
          productId: newId,
          sku: created.sku,
          productName: created.name,
          unit: created.unit,
          type: 'IN',
          quantity: created.stock,
          previousStock: 0,
          newStock: created.stock,
          reference: 'สต็อกตั้งต้น (เพิ่มสินค้าใหม่เข้าระบบ)',
          staff: STAFF_PRESETS[0],
          timestamp: nowIso,
        };
        setTransactions((prev) => [openingTx, ...prev]);
      }

      pushToast({
        type: 'success',
        title: 'เพิ่มสินค้าใหม่เรียบร้อย',
        detail: `${created.name} · สต็อกเริ่มต้น ${created.stock} ${created.unit}`,
      });
    }

    setProductFormModal(null);
  };

  // Product Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    pushToast({
      type: 'warning',
      title: 'ลบรายการสินค้าแล้ว',
      detail: `${deleteTarget.name} (${deleteTarget.sku})`,
    });
    setDeleteTarget(null);
  };

  // Export CSV History
  const handleExportHistoryCsv = () => {
    const headers = [
      'วัน-เวลา',
      'ประเภท',
      'รหัส SKU/Barcode',
      'ชื่อสินค้า',
      'จำนวน',
      'หน่วย',
      'ก่อนทำรายการ',
      'คงเหลือหลังทำรายการ',
      'เลขที่อ้างอิง/หมายเหตุ',
      'ผู้ทำรายการ',
    ];
    const rows = filteredTransactions.map((tx) => [
      formatDateTime(tx.timestamp),
      tx.type === 'IN' ? 'รับสินค้าเข้า' : 'เบิกสินค้าออก',
      tx.sku,
      tx.productName,
      tx.type === 'IN' ? `+${tx.quantity}` : `-${tx.quantity}`,
      tx.unit,
      String(tx.previousStock),
      String(tx.newStock),
      tx.reference,
      tx.staff,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stockflow-history-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    pushToast({
      type: 'success',
      title: 'ดาวน์โหลดไฟล์ CSV สำเร็จ',
      detail: `ส่งออกประวัติทั้งหมด ${filteredTransactions.length} รายการ`,
    });
  };

  const activeStockProduct = stockModal
    ? products.find((p) => p.id === stockModal.productId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* =================================================================== */}
      {/* Top Navigation Bar (Strict 3-Zone Contract)                         */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveView('inventory');
              setStatusFilter('ALL');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1"
          >
            <Boxes className="w-5 h-5 text-blue-600 shrink-0" />
            <span>StockFlow Retail</span>
          </button>

          {/* Zone 2: Primary Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setActiveView('inventory');
                setStatusFilter('ALL');
              }}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'inventory' && statusFilter !== 'LOW'
                  ? 'border-blue-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              คลังสินค้าทั้งหมด
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('inventory');
                setStatusFilter('LOW');
              }}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'inventory' && statusFilter === 'LOW'
                  ? 'border-amber-600 text-amber-800 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              สินค้าใกล้หมด ({metrics.alertTotal})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('history')}
              className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'history'
                  ? 'border-blue-600 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              ประวัติรับเข้า-เบิกออก
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setScannedProductId(null);
                setScannerOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <ScanBarcode className="w-4 h-4 shrink-0" />
              <span>จำลองสแกน Barcode</span>
            </button>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* Main Content Viewport                                               */}
      {/* =================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Mobile View Switcher (kept inside main workspace to respect sticky height cap) */}
        <div className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setActiveView('inventory');
              setStatusFilter('ALL');
            }}
            className={`flex-1 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeView === 'inventory' && statusFilter !== 'LOW'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            สินค้าทั้งหมด
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveView('inventory');
              setStatusFilter('LOW');
            }}
            className={`flex-1 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeView === 'inventory' && statusFilter === 'LOW'
                ? 'bg-white text-amber-800 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            ใกล้หมด ({metrics.alertTotal})
          </button>
          <button
            type="button"
            onClick={() => setActiveView('history')}
            className={`flex-1 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeView === 'history'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            ประวัติ ({transactions.length})
          </button>
        </div>

        {/* 1. Dashboard Summary KPI Strip */}
        <section aria-label="ภาพรวมคลังสินค้า">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Total SKUs */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                <span>จำนวนสินค้าทั้งหมด</span>
                <Layers className="w-4 h-4 text-slate-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {metrics.totalSkus}
                </span>
                <span className="text-sm text-slate-600">รายการ (SKU)</span>
              </div>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                รวมคงเหลือในคลัง {metrics.totalUnits.toLocaleString('th-TH')} หน่วย
              </p>
            </div>

            {/* KPI 2: Total Inventory Value */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                <span>มูลค่าสต็อกรวม (ราคาทุน)</span>
                <PackageCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {formatCurrency(metrics.totalCostValue)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                มูลค่าขายปลีก {formatCurrency(metrics.totalRetailValue)}
              </p>
            </div>

            {/* KPI 3: Low Stock / Out of Stock Alert */}
            <button
              type="button"
              onClick={() => {
                setActiveView('inventory');
                setStatusFilter(statusFilter === 'LOW' ? 'ALL' : 'LOW');
              }}
              className={`text-left border rounded-xl p-5 flex flex-col justify-between transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                metrics.alertTotal > 0
                  ? 'bg-amber-50/50 border-amber-300 hover:bg-amber-50'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-medium">
                <span className={metrics.alertTotal > 0 ? 'text-amber-900' : 'text-slate-500'}>
                  สินค้าใกล้หมด / หมดสต็อก
                </span>
                <AlertTriangle
                  className={`w-4 h-4 ${
                    metrics.alertTotal > 0 ? 'text-amber-600' : 'text-slate-400'
                  }`}
                />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className={`text-2xl font-bold tabular-nums ${
                    metrics.alertTotal > 0 ? 'text-amber-800' : 'text-slate-900'
                  }`}
                >
                  {metrics.alertTotal}
                </span>
                <span
                  className={`text-sm ${
                    metrics.alertTotal > 0 ? 'text-amber-800' : 'text-slate-600'
                  }`}
                >
                  รายการต้องสั่งเพิ่ม
                </span>
              </div>
              <p className="mt-1 text-xs text-amber-800/90 tabular-nums">
                หมดสต็อก {metrics.outCount} · ใกล้หมด {metrics.lowCount} (คลิกเพื่อกรอง)
              </p>
            </button>

            {/* KPI 4: Today's Movement */}
            <button
              type="button"
              onClick={() => setActiveView('history')}
              className="text-left bg-white border border-slate-200 hover:bg-slate-50 rounded-xl p-5 flex flex-col justify-between transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                <span>ความเคลื่อนไหวล่าสุด</span>
                <History className="w-4 h-4 text-blue-600" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {metrics.todayTxCount}
                </span>
                <span className="text-sm text-slate-600">รายการวันนี้</span>
              </div>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                <span className="text-emerald-700 font-medium">รับเข้า +{metrics.todayInUnits}</span>
                <span className="mx-1.5 text-slate-300">·</span>
                <span className="text-rose-700 font-medium">เบิกออก -{metrics.todayOutUnits}</span>
              </p>
            </button>
          </div>
        </section>

        {/* 2. Low Stock Alert Banner */}
        {urgentProducts.length > 0 && activeView === 'inventory' && (
          <section
            aria-label="แจ้งเตือนสินค้าถึงจุดสั่งซื้อขั้นต่ำ"
            className="bg-amber-50/80 border border-amber-300 rounded-xl px-4 py-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-amber-950">
                  แจ้งเตือนสต็อกต่ำกว่าเกณฑ์ (Min Stock): พบสินค้า {urgentProducts.length} รายการต้องเติมสต็อก
                </p>
                <p className="text-xs text-amber-900 leading-relaxed">
                  รายการเร่งด่วน:{' '}
                  {urgentProducts.slice(0, 3).map((item, idx) => (
                    <span key={item.id}>
                      {idx > 0 && <span className="mx-1.5 text-amber-600">·</span>}
                      <span className="font-medium">{item.name}</span>{' '}
                      <span className="font-mono tabular-nums text-red-700 font-semibold">
                        ({item.stock === 0 ? 'หมดสต็อก' : `เหลือ ${item.stock}/${item.minStock}`})
                      </span>
                    </span>
                  ))}
                  {urgentProducts.length > 3 && (
                    <span className="ml-1.5 text-amber-800">
                      และอีก {urgentProducts.length - 3} รายการ
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setStatusFilter(statusFilter === 'LOW' ? 'ALL' : 'LOW')
                }
                className="px-3.5 py-2 text-xs font-semibold text-amber-950 bg-white border border-amber-300 hover:bg-amber-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {statusFilter === 'LOW' ? 'แสดงสินค้าทั้งหมด' : 'กรองเฉพาะสินค้าใกล้หมด'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setStockModal({ productId: urgentProducts[0].id, mode: 'IN' })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                รับสินค้าเข้าด่วน
              </button>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* VIEW 1: Product Management & Stock Operations                     */}
        {/* ================================================================= */}
        {activeView === 'inventory' && (
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Workspace Toolbar */}
            <div className="p-4 sm:p-5 border-b border-slate-200 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                {/* Quick Barcode / SKU / Name Search */}
                <div className="relative flex-1 max-w-xl">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="ค้นหาชื่อสินค้า, SKU หรือยิงบาร์โค้ดแล้วกด Enter..."
                    className="w-full pl-10 pr-24 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="ล้างคำค้นหา"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="hidden sm:inline-flex items-center gap-1 absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-mono text-slate-400 pointer-events-none">
                      <Barcode className="w-3.5 h-3.5" />
                      Enter
                    </span>
                  )}
                </div>

                {/* Toolbar Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="กรองตามหมวดหมู่"
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as CategoryName | 'ALL')
                    }
                    className="px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:border-blue-600 cursor-pointer"
                  >
                    <option value="ALL">ทุกหมวดหมู่ ({products.length})</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setProductFormModal({ mode: 'add' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PackagePlus className="w-4 h-4 shrink-0" />
                    <span>เพิ่มสินค้าใหม่</span>
                  </button>
                </div>
              </div>

              {/* Status Segmented Filter Tabs & Result Count */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="ตัวกรองสถานะสินค้า"
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
                >
                  {(
                    [
                      { key: 'ALL', label: 'ทั้งหมด', count: products.length },
                      {
                        key: 'NORMAL',
                        label: 'ปกติ',
                        count: products.filter((p) => getStockStatus(p) === 'NORMAL')
                          .length,
                      },
                      {
                        key: 'LOW',
                        label: 'ใกล้หมด',
                        count: metrics.lowCount,
                      },
                      {
                        key: 'OUT',
                        label: 'หมดสต็อก',
                        count: metrics.outCount,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStatusFilter(tab.key)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                          active
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label} ({tab.count})
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-slate-500 tabular-nums">
                  แสดง {filteredProducts.length} จาก {products.length} รายการ
                </p>
              </div>
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 px-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                  <Package className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    ไม่พบรายการสินค้าที่ตรงกับเงื่อนไข
                  </p>
                  <p className="text-xs text-slate-500">
                    ลองล้างคำค้นหา เปลี่ยนหมวดหมู่ หรือเพิ่มสินค้าใหม่เข้าสู่ระบบ
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCategoryFilter('ALL');
                      setStatusFilter('ALL');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    ล้างตัวกรองทั้งหมด
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductFormModal({ mode: 'add' })}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                  >
                    + เพิ่มสินค้าใหม่
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                        <th className="py-3 pl-5 pr-3">สินค้า / รหัส SKU</th>
                        <th className="py-3 px-3 text-right">ราคาทุน / ขาย</th>
                        <th className="py-3 px-3 text-right">คงเหลือปัจจุบัน</th>
                        <th className="py-3 px-3 text-right">Min Stock</th>
                        <th className="py-3 px-3">สถานะ</th>
                        <th className="py-3 pl-3 pr-5 text-right">
                          รับเข้า / เบิกออก / จัดการ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredProducts.map((product) => {
                        const status = getStockStatus(product);
                        const ratio = Math.min(
                          100,
                          Math.round(
                            (product.stock / Math.max(product.minStock * 2, 1)) * 100
                          )
                        );
                        const barColor =
                          status === 'OUT'
                            ? 'bg-red-500'
                            : status === 'LOW'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500';

                        return (
                          <tr
                            key={product.id}
                            className="hover:bg-slate-50/90 transition-colors group"
                          >
                            {/* Product & SKU */}
                            <td className="py-3.5 pl-5 pr-3">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${getCategoryStyle(
                                    product.category
                                  )}`}
                                >
                                  <CategoryIcon
                                    category={product.category}
                                    className="w-5 h-5"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-900 truncate max-w-xs lg:max-w-sm">
                                    {product.name}
                                  </p>
                                  <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                                    <span className="font-mono tabular-nums text-slate-600">
                                      {product.sku}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{product.category}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Cost / Sell Price */}
                            <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-slate-900">
                                {formatCurrency(product.sellPrice)}
                              </div>
                              <div className="text-xs text-slate-500">
                                ทุน {formatCurrency(product.costPrice)}
                              </div>
                            </td>

                            {/* Stock Quantity + Indicator Bar */}
                            <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                              <div className="inline-flex flex-col items-end">
                                <div className="flex items-baseline gap-1">
                                  <span
                                    className={`text-base font-bold ${
                                      status === 'OUT'
                                        ? 'text-red-700'
                                        : status === 'LOW'
                                        ? 'text-amber-700'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {product.stock}
                                  </span>
                                  <span className="text-xs text-slate-500">
                                    {product.unit}
                                  </span>
                                </div>
                                <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                                  <div
                                    className={`h-full rounded-full ${barColor}`}
                                    style={{ width: `${ratio}%` }}
                                  />
                                </div>
                              </div>
                            </td>

                            {/* Min Stock */}
                            <td className="py-3.5 px-3 text-right tabular-nums text-slate-600 whitespace-nowrap">
                              {product.minStock} {product.unit}
                            </td>

                            {/* Status */}
                            <td className="py-3.5 px-3">
                              <StatusDisplay status={status} />
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setStockModal({
                                      productId: product.id,
                                      mode: 'IN',
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  รับเข้า
                                </button>
                                <button
                                  type="button"
                                  disabled={product.stock <= 0}
                                  onClick={() =>
                                    setStockModal({
                                      productId: product.id,
                                      mode: 'OUT',
                                    })
                                  }
                                  title={
                                    product.stock <= 0
                                      ? 'สินค้าหมดสต็อก ไม่สามารถเบิกออกได้'
                                      : 'เบิกสินค้าออก / ขาย'
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                                    product.stock <= 0
                                      ? 'text-slate-400 bg-slate-50 border-slate-200 cursor-not-allowed'
                                      : 'text-rose-700 bg-rose-50 hover:bg-rose-100 border-rose-200 cursor-pointer'
                                  }`}
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                  เบิกออก
                                </button>
                                <button
                                  type="button"
                                  aria-label={`แก้ไข ${product.name}`}
                                  onClick={() =>
                                    setProductFormModal({
                                      mode: 'edit',
                                      product,
                                    })
                                  }
                                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`ลบ ${product.name}`}
                                  onClick={() => setDeleteTarget(product)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card List View */}
                <div className="md:hidden divide-y divide-slate-200">
                  {filteredProducts.map((product) => {
                    const status = getStockStatus(product);
                    return (
                      <div key={product.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${getCategoryStyle(
                                product.category
                              )}`}
                            >
                              <CategoryIcon
                                category={product.category}
                                className="w-5 h-5"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 leading-snug">
                                {product.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                                {product.sku} · {product.category}
                              </p>
                            </div>
                          </div>
                          <StatusDisplay status={status} />
                        </div>

                        <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-50 rounded-lg text-xs tabular-nums">
                          <div>
                            <span className="text-slate-500 block">คงเหลือ</span>
                            <span
                              className={`text-sm font-bold ${
                                status === 'OUT'
                                  ? 'text-red-700'
                                  : status === 'LOW'
                                  ? 'text-amber-700'
                                  : 'text-slate-900'
                              }`}
                            >
                              {product.stock} {product.unit}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Min Stock</span>
                            <span className="text-sm font-semibold text-slate-700">
                              {product.minStock} {product.unit}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-500 block">ทุน / ขาย</span>
                            <span className="text-sm font-semibold text-slate-900">
                              {product.costPrice}/{product.sellPrice}฿
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setStockModal({
                                productId: product.id,
                                mode: 'IN',
                              })
                            }
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg"
                          >
                            <Plus className="w-4 h-4" />
                            รับเข้า
                          </button>
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() =>
                              setStockModal({
                                productId: product.id,
                                mode: 'OUT',
                              })
                            }
                            className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold border rounded-lg ${
                              product.stock <= 0
                                ? 'text-slate-400 bg-slate-50 border-slate-200'
                                : 'text-rose-700 bg-rose-50 border-rose-200'
                            }`}
                          >
                            <Minus className="w-4 h-4" />
                            เบิกออก
                          </button>
                          <button
                            type="button"
                            aria-label="แก้ไข"
                            onClick={() =>
                              setProductFormModal({ mode: 'edit', product })
                            }
                            className="min-h-[44px] px-3 text-slate-600 bg-white border border-slate-200 rounded-lg"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="ลบ"
                            onClick={() => setDeleteTarget(product)}
                            className="min-h-[44px] px-3 text-red-600 bg-white border border-slate-200 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {/* ================================================================= */}
        {/* VIEW 2: Transaction History Log                                   */}
        {/* ================================================================= */}
        {activeView === 'history' && (
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-lg font-bold text-slate-900">
                    ประวัติการเคลื่อนไหวสินค้า (Transaction Log)
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ตรวจสอบย้อนหลังทุกรายการรับเข้า-เบิกออก พร้อมยอดคงเหลือและผู้บันทึก
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportHistoryCsv}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  ส่งออก CSV
                </button>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div className="relative flex-1 max-w-lg">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="ค้นหาชื่อสินค้า, SKU, เลขที่ใบส่งของ หรือผู้ทำรายการ..."
                    className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                  {historySearch && (
                    <button
                      type="button"
                      onClick={() => setHistorySearch('')}
                      aria-label="ล้างคำค้นหาประวัติ"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { key: 'ALL', label: 'ทั้งหมด' },
                        { key: 'IN', label: 'รับสินค้าเข้า (IN)' },
                        { key: 'OUT', label: 'เบิกสินค้าออก (OUT)' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setHistoryTypeFilter(item.key)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          historyTypeFilter === item.key
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 text-xs tabular-nums text-slate-600">
                    <span>พบ {historySummary.count} รายการ</span>
                    <span className="text-slate-300">|</span>
                    <span className="font-semibold text-emerald-700">
                      รับเข้า +{historySummary.totalIn}
                    </span>
                    <span className="font-semibold text-rose-700">
                      เบิกออก -{historySummary.totalOut}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="py-16 px-6 text-center space-y-2">
                <History className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-900">
                  ไม่พบประวัติรายการตามเงื่อนไขที่เลือก
                </p>
                <p className="text-xs text-slate-500">
                  ลองเปลี่ยนตัวกรองประเภทหรือคำค้นหา
                </p>
              </div>
            ) : (
              <>
                {/* Desktop History Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                        <th className="py-3 pl-5 pr-3">วัน-เวลา</th>
                        <th className="py-3 px-3">ประเภท</th>
                        <th className="py-3 px-3">สินค้า / SKU</th>
                        <th className="py-3 px-3 text-right">จำนวน</th>
                        <th className="py-3 px-3 text-right">คงเหลือ (ก่อน → หลัง)</th>
                        <th className="py-3 px-3">เลขที่อ้างอิง / หมายเหตุ</th>
                        <th className="py-3 pl-3 pr-5">ผู้ทำรายการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredTransactions.map((tx) => {
                        const isIn = tx.type === 'IN';
                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/80">
                            <td className="py-3.5 pl-5 pr-3 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {formatDateTime(tx.timestamp)}
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap">
                              {isIn ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                                  <ArrowDownLeft className="w-3.5 h-3.5" />
                                  รับเข้า
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-md">
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                  เบิกออก
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-3">
                              <p className="font-semibold text-slate-900 max-w-xs truncate">
                                {tx.productName}
                              </p>
                              <p className="text-xs font-mono tabular-nums text-slate-500">
                                {tx.sku}
                              </p>
                            </td>
                            <td
                              className={`py-3.5 px-3 text-right font-bold tabular-nums whitespace-nowrap ${
                                isIn ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {isIn ? `+${tx.quantity}` : `-${tx.quantity}`} {tx.unit}
                            </td>
                            <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                              <span>{tx.previousStock}</span>
                              <span className="mx-1.5 text-slate-400">→</span>
                              <span className="font-bold text-slate-900">
                                {tx.newStock}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 text-xs text-slate-700 max-w-xs">
                              {tx.reference}
                            </td>
                            <td className="py-3.5 pl-3 pr-5 text-xs text-slate-600 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                                {tx.staff}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile History Cards */}
                <div className="md:hidden divide-y divide-slate-200">
                  {filteredTransactions.map((tx) => {
                    const isIn = tx.type === 'IN';
                    return (
                      <div key={tx.id} className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          {isIn ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                              รับเข้า +{tx.quantity} {tx.unit}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              เบิกออก -{tx.quantity} {tx.unit}
                            </span>
                          )}
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            {formatDateTime(tx.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {tx.productName}
                        </p>
                        <div className="text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
                          <span>หมายเหตุ: {tx.reference}</span>
                          <span className="font-mono tabular-nums">
                            คงเหลือ: {tx.previousStock} → <strong>{tx.newStock}</strong>
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">ผู้ทำรายการ: {tx.staff}</p>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}
      </main>

      {/* =================================================================== */}
      {/* MODAL 1: Stock In / Stock Out Transaction                           */}
      {/* =================================================================== */}
      {stockModal && activeStockProduct && (
        <StockTransactionModal
          product={activeStockProduct}
          initialMode={stockModal.mode}
          onClose={() => setStockModal(null)}
          onSubmit={handleExecuteStockTransaction}
        />
      )}

      {/* =================================================================== */}
      {/* MODAL 2: Add / Edit Product                                         */}
      {/* =================================================================== */}
      {productFormModal && (
        <ProductFormModal
          mode={productFormModal.mode}
          initialProduct={productFormModal.product}
          existingSkus={products
            .filter((p) => p.id !== productFormModal.product?.id)
            .map((p) => p.sku.toLowerCase())}
          onClose={() => setProductFormModal(null)}
          onSubmit={handleSaveProduct}
        />
      )}

      {/* =================================================================== */}
      {/* MODAL 3: Barcode / QR Scanner Simulation                            */}
      {/* =================================================================== */}
      {scannerOpen && (
        <BarcodeScannerModal
          products={products}
          scannedProductId={scannedProductId}
          onSelectScanned={(id) => setScannedProductId(id)}
          onQuickStockAction={(productId, mode) => {
            setScannerOpen(false);
            setScannedProductId(null);
            setStockModal({ productId, mode });
          }}
          onClose={() => {
            setScannerOpen(false);
            setScannedProductId(null);
          }}
        />
      )}

      {/* =================================================================== */}
      {/* MODAL 4: Delete Confirmation                                        */}
      {/* =================================================================== */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="delete-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  ยืนยันการลบรายการสินค้า
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  ต้องการลบ <span className="font-semibold text-slate-900">{deleteTarget.name}</span>{' '}
                  (รหัส <span className="font-mono">{deleteTarget.sku}</span>) ออกจากคลังใช่หรือไม่?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                ลบสินค้า
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* Non-Blocking Toast Notifications                                    */}
      {/* =================================================================== */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto bg-white border rounded-xl p-3.5 shadow-lg flex items-start gap-3 ${
                toast.type === 'error'
                  ? 'border-red-300'
                  : toast.type === 'warning'
                  ? 'border-amber-300'
                  : 'border-emerald-300'
              }`}
            >
              {toast.type === 'error' ? (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              ) : toast.type === 'warning' ? (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
                {toast.detail && (
                  <p className="text-xs text-slate-600 mt-0.5 truncate">
                    {toast.detail}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                }
                className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Sub-Modal 1: Stock In / Stock Out Transaction Modal
// ============================================================================

function StockTransactionModal({
  product,
  initialMode,
  onClose,
  onSubmit,
}: {
  product: Product;
  initialMode: TransactionType;
  onClose: () => void;
  onSubmit: (payload: {
    productId: string;
    type: TransactionType;
    quantity: number;
    reference: string;
    staff: string;
  }) => void;
}) {
  const [mode, setMode] = useState<TransactionType>(initialMode);
  const [quantity, setQuantity] = useState<string>('1');
  const [reference, setReference] = useState<string>('');
  const [staff, setStaff] = useState<string>(STAFF_PRESETS[0]);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const parsedQty = Number(quantity);
  const isQtyValid = Number.isInteger(parsedQty) && parsedQty > 0;
  const isOverWithdraw = mode === 'OUT' && isQtyValid && parsedQty > product.stock;
  const projectedStock = isQtyValid
    ? mode === 'IN'
      ? product.stock + parsedQty
      : product.stock - parsedQty
    : product.stock;

  const presets =
    mode === 'IN'
      ? [
          `ใบส่งของ PO-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}`,
          'รับเข้าคลังจากซัพพลายเออร์',
          'รับคืนสินค้าจากหน้าร้าน',
        ]
      : [
          'ขายหน้าร้าน (POS)',
          'เบิกเติมชั้นวางหน้าร้าน',
          'สินค้าชำรุด / หมดอายุ',
        ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isQtyValid) {
      setErrorMsg('กรุณาระบุจำนวนเป็นตัวเลขจำนวนเต็มที่มากกว่า 0');
      return;
    }
    if (isOverWithdraw) {
      setErrorMsg(
        `ไม่สามารถเบิกเกินจำนวนคงเหลือจริงได้ (คงเหลือ ${product.stock} ${product.unit})`
      );
      return;
    }
    if (!reference.trim()) {
      setErrorMsg('กรุณาระบุหมายเหตุ หรือเลขที่อ้างอิงทุกครั้งที่ทำรายการ');
      return;
    }

    onSubmit({
      productId: product.id,
      type: mode,
      quantity: parsedQty,
      reference,
      staff,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2
              id="stock-modal-title"
              className="text-base font-bold text-slate-900"
            >
              บันทึกรับเข้า / เบิกจ่ายสินค้า
            </h2>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              SKU: {product.sku}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('IN');
                setErrorMsg('');
              }}
              className={`py-2.5 px-3 text-sm font-semibold rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                mode === 'IN'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              รับสินค้าเข้า (Stock In)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('OUT');
                setErrorMsg('');
              }}
              className={`py-2.5 px-3 text-sm font-semibold rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                mode === 'OUT'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              เบิกออก / ขาย (Stock Out)
            </button>
          </div>

          {/* Product Summary Strip */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {product.name}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                จุดสั่งซื้อขั้นต่ำ (Min): {product.minStock} {product.unit}
              </p>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <span className="text-xs text-slate-500 block">คงเหลือปัจจุบัน</span>
              <span className="text-lg font-bold text-slate-900">
                {product.stock} {product.unit}
              </span>
            </div>
          </div>

          {/* Quantity Input with Quick Stepper */}
          <div className="space-y-2">
            <label
              htmlFor="tx-qty-input"
              className="block text-sm font-semibold text-slate-700"
            >
              จำนวน ({product.unit}) <span className="text-red-600">*</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setQuantity(String(Math.max(1, (parsedQty || 1) - 1)))
                }
                className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                id="tx-qty-input"
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  setErrorMsg('');
                }}
                className="flex-1 h-11 px-3 text-center text-lg font-bold font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
              <button
                type="button"
                onClick={() => setQuantity(String((parsedQty || 0) + 1))}
                className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {[5, 10, 12, 24].map((presetQty) => (
                <button
                  key={presetQty}
                  type="button"
                  onClick={() => {
                    setQuantity(String(presetQty));
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 text-xs font-mono font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer"
                >
                  +{presetQty}
                </button>
              ))}
              {mode === 'OUT' && product.stock > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuantity(String(product.stock));
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md cursor-pointer"
                >
                  เบิกทั้งหมด ({product.stock})
                </button>
              )}
            </div>
          </div>

          {/* Live Projected Stock Preview */}
          <div
            className={`px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between tabular-nums ${
              isOverWithdraw
                ? 'bg-red-50 border-red-300 text-red-800'
                : mode === 'IN'
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {isOverWithdraw ? (
              <span className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                จำนวนเบิกเกินสต็อกที่มีอยู่จริง (มีอยู่ {product.stock} {product.unit})
              </span>
            ) : (
              <>
                <span>ยอดคงเหลือหลังบันทึกรายการ:</span>
                <span className="font-bold text-sm">
                  {product.stock} → {projectedStock} {product.unit}
                </span>
              </>
            )}
          </div>

          {/* Mandatory Reference / Note */}
          <div className="space-y-2">
            <label
              htmlFor="tx-ref-input"
              className="block text-sm font-semibold text-slate-700"
            >
              หมายเหตุ / เลขที่อ้างอิง <span className="text-red-600">*</span>
            </label>
            <input
              id="tx-ref-input"
              type="text"
              required
              value={reference}
              onChange={(e) => {
                setReference(e.target.value);
                setErrorMsg('');
              }}
              placeholder={
                mode === 'IN'
                  ? 'เช่น เลขที่ใบส่งของ PO-2026-1207-05'
                  : 'เช่น ขายหน้าร้าน POS / เบิกเติมชั้นวาง'
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
            <div className="flex flex-wrap gap-1.5">
              {presets.map((presetText) => (
                <button
                  key={presetText}
                  type="button"
                  onClick={() => {
                    setReference(presetText);
                    setErrorMsg('');
                  }}
                  className="px-2.5 py-1 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  {presetText}
                </button>
              ))}
            </div>
          </div>

          {/* Staff Selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="tx-staff-select"
              className="block text-sm font-semibold text-slate-700"
            >
              ผู้ทำรายการ
            </label>
            <select
              id="tx-staff-select"
              value={staff}
              onChange={(e) => setStaff(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            >
              {STAFF_PRESETS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isOverWithdraw || !isQtyValid}
              className={`px-5 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                mode === 'IN'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {mode === 'IN' ? 'ยืนยันรับสินค้าเข้า' : 'ยืนยันเบิกสินค้าออก'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// Sub-Modal 2: Add / Edit Product Form Modal
// ============================================================================

function ProductFormModal({
  mode,
  initialProduct,
  existingSkus,
  onClose,
  onSubmit,
}: {
  mode: 'add' | 'edit';
  initialProduct?: Product;
  existingSkus: string[];
  onClose: () => void;
  onSubmit: (data: {
    sku: string;
    name: string;
    category: CategoryName;
    unit: string;
    costPrice: number;
    sellPrice: number;
    stock: number;
    minStock: number;
  }) => void;
}) {
  const [sku, setSku] = useState(initialProduct?.sku ?? '');
  const [name, setName] = useState(initialProduct?.name ?? '');
  const [category, setCategory] = useState<CategoryName>(
    initialProduct?.category ?? 'เครื่องดื่ม'
  );
  const [unit, setUnit] = useState(initialProduct?.unit ?? 'ชิ้น');
  const [costPrice, setCostPrice] = useState(
    initialProduct ? String(initialProduct.costPrice) : ''
  );
  const [sellPrice, setSellPrice] = useState(
    initialProduct ? String(initialProduct.sellPrice) : ''
  );
  const [stock, setStock] = useState(
    initialProduct ? String(initialProduct.stock) : '0'
  );
  const [minStock, setMinStock] = useState(
    initialProduct ? String(initialProduct.minStock) : '5'
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSku = sku.trim();
    const cleanName = name.trim();
    const cleanUnit = unit.trim() || 'ชิ้น';
    const cost = Number(costPrice);
    const sell = Number(sellPrice);
    const initialQty = Number(stock);
    const minQty = Number(minStock);

    if (!cleanSku || !cleanName) {
      setErrorMsg('กรุณากรอกรหัส SKU/Barcode และชื่อสินค้า');
      return;
    }
    if (existingSkus.includes(cleanSku.toLowerCase())) {
      setErrorMsg('รหัส SKU/Barcode นี้มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่น');
      return;
    }
    if (Number.isNaN(cost) || cost < 0 || Number.isNaN(sell) || sell < 0) {
      setErrorMsg('ราคาทุนและราคาขายต้องเป็นตัวเลขที่ไม่ติดลบ');
      return;
    }
    if (
      mode === 'add' &&
      (!Number.isInteger(initialQty) || initialQty < 0)
    ) {
      setErrorMsg('จำนวนสต็อกตั้งต้นต้องเป็นจำนวนเต็ม 0 ขึ้นไป');
      return;
    }
    if (!Number.isInteger(minQty) || minQty < 0) {
      setErrorMsg('จุดสั่งซื้อขั้นต่ำ (Min Stock) ต้องเป็นจำนวนเต็ม 0 ขึ้นไป');
      return;
    }

    onSubmit({
      sku: cleanSku,
      name: cleanName,
      category,
      unit: cleanUnit,
      costPrice: cost,
      sellPrice: sell,
      stock: mode === 'add' ? initialQty : initialProduct?.stock ?? 0,
      minStock: minQty,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full overflow-hidden shadow-xl max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h2
            id="product-modal-title"
            className="text-base font-bold text-slate-900"
          >
            {mode === 'add' ? 'เพิ่มสินค้าใหม่เข้าคลัง' : 'แก้ไขข้อมูลสินค้า'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="space-y-1.5">
            <label
              htmlFor="prod-sku"
              className="block text-sm font-semibold text-slate-700"
            >
              รหัสสินค้า (SKU / Barcode) <span className="text-red-600">*</span>
            </label>
            <div className="flex gap-2">
              <input
                id="prod-sku"
                type="text"
                required
                value={sku}
                onChange={(e) => {
                  setSku(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="เช่น 8850123456789"
                className="flex-1 px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => setSku(generateEan13())}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                สุ่มรหัส
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="prod-name"
              className="block text-sm font-semibold text-slate-700"
            >
              ชื่อสินค้า <span className="text-red-600">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorMsg('');
              }}
              placeholder="เช่น น้ำส้มแท้ ทิปโก้ 1 ลิตร"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="prod-category"
                className="block text-sm font-semibold text-slate-700"
              >
                หมวดหมู่
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryName)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="prod-unit"
                className="block text-sm font-semibold text-slate-700"
              >
                หน่วยนับ
              </label>
              <input
                id="prod-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="ชิ้น, ขวด, แพ็ค, กล่อง"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="prod-cost"
                className="block text-sm font-semibold text-slate-700"
              >
                ราคาทุน (บาท) <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-cost"
                type="number"
                min={0}
                step="0.01"
                required
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="prod-sell"
                className="block text-sm font-semibold text-slate-700"
              >
                ราคาขาย (บาท) <span className="text-red-600">*</span>
              </label>
              <input
                id="prod-sell"
                type="number"
                min={0}
                step="0.01"
                required
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {mode === 'add' ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="prod-stock"
                  className="block text-sm font-semibold text-slate-700"
                >
                  สต็อกเริ่มต้น
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  step={1}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <span className="block text-sm font-semibold text-slate-700">
                  คงเหลือปัจจุบัน
                </span>
                <div className="px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-100 border border-slate-200 rounded-lg text-slate-700">
                  {initialProduct?.stock ?? 0} {unit} (ปรับผ่านรับเข้า/เบิกออก)
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="prod-min"
                className="block text-sm font-semibold text-slate-700"
              >
                จุดสั่งซื้อขั้นต่ำ (Min Stock)
              </label>
              <input
                id="prod-min"
                type="number"
                min={0}
                step={1}
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              {mode === 'add' ? 'เพิ่มสินค้า' : 'บันทึกการแก้ไข'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// Sub-Modal 3: Barcode / QR Code Scanner Simulation Modal
// ============================================================================

function BarcodeScannerModal({
  products,
  scannedProductId,
  onSelectScanned,
  onQuickStockAction,
  onClose,
}: {
  products: Product[];
  scannedProductId: string | null;
  onSelectScanned: (id: string | null) => void;
  onQuickStockAction: (productId: string, mode: TransactionType) => void;
  onClose: () => void;
}) {
  const [manualCode, setManualCode] = useState('');
  const [scanError, setScanError] = useState('');
  const [isScanningEffect, setIsScanningEffect] = useState(false);

  const scannedProduct = scannedProductId
    ? products.find((p) => p.id === scannedProductId) ?? null
    : null;

  const triggerSimulatedScan = (targetProduct: Product) => {
    setScanError('');
    setIsScanningEffect(true);
    setTimeout(() => {
      setIsScanningEffect(false);
      onSelectScanned(targetProduct.id);
    }, 240);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = manualCode.trim().toLowerCase();
    if (!q) return;
    const found = products.find(
      (p) =>
        p.sku.toLowerCase() === q || p.name.toLowerCase().includes(q)
    );
    if (!found) {
      setScanError(`ไม่พบรหัสสินค้า "${manualCode}" ในระบบ`);
      return;
    }
    triggerSimulatedScan(found);
  };

  const handleRandomScan = () => {
    if (products.length === 0) return;
    const randomIndex = Math.floor(Math.random() * products.length);
    triggerSimulatedScan(products[randomIndex]);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full overflow-hidden shadow-xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-blue-600" />
            <div>
              <h2
                id="scanner-modal-title"
                className="text-base font-bold text-slate-900"
              >
                จำลองการสแกน Barcode / QR Code
              </h2>
              <p className="text-xs text-slate-500">
                สแกนหรือเลือกรหัสสินค้าเพื่อรับเข้า-เบิกออกอย่างรวดเร็ว
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดเครื่องสแกน"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {scannedProduct ? (
            /* Scanned Result Action Card */
            <div className="space-y-5">
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${getCategoryStyle(
                        scannedProduct.category
                      )}`}
                    >
                      <CategoryIcon
                        category={scannedProduct.category}
                        className="w-6 h-6"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-emerald-700">
                        สแกนรหัสสินค้าสำเร็จ
                      </p>
                      <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                        {scannedProduct.name}
                      </h3>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">
                        SKU/Barcode: {scannedProduct.sku} · {scannedProduct.category}
                      </p>
                    </div>
                  </div>
                  <StatusDisplay status={getStockStatus(scannedProduct)} />
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200 tabular-nums">
                  <div className="bg-white border border-slate-200 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">คงเหลือปัจจุบัน</span>
                    <span className="text-xl font-bold text-slate-900">
                      {scannedProduct.stock}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        {scannedProduct.unit}
                      </span>
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">Min Stock</span>
                    <span className="text-xl font-bold text-slate-700">
                      {scannedProduct.minStock}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        {scannedProduct.unit}
                      </span>
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">ราคาขาย</span>
                    <span className="text-xl font-bold text-slate-900">
                      {formatCurrency(scannedProduct.sellPrice)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onQuickStockAction(scannedProduct.id, 'IN')}
                  className="py-3.5 px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowDownLeft className="w-5 h-5" />
                  รับสินค้าเข้า (Stock In)
                </button>
                <button
                  type="button"
                  disabled={scannedProduct.stock <= 0}
                  onClick={() => onQuickStockAction(scannedProduct.id, 'OUT')}
                  className={`py-3.5 px-4 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors ${
                    scannedProduct.stock <= 0
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer'
                  }`}
                >
                  <ArrowUpRight className="w-5 h-5" />
                  {scannedProduct.stock <= 0
                    ? 'หมดสต็อก (เบิกออกไม่ได้)'
                    : 'เบิกสินค้าออก / ขาย (Stock Out)'}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onSelectScanned(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <ScanBarcode className="w-4 h-4" />
                  สแกนรายการถัดไป
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          ) : (
            /* Camera Viewfinder + Sample Barcode Selector */
            <>
              {/* Simulated Camera Viewfinder */}
              <div className="relative bg-slate-950 rounded-xl h-52 overflow-hidden flex flex-col items-center justify-center border border-slate-800">
                {/* Corner Reticles */}
                <div className="absolute inset-6 pointer-events-none">
                  <div className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-emerald-400 rounded-tl-md" />
                  <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-emerald-400 rounded-tr-md" />
                  <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-emerald-400 rounded-bl-md" />
                  <div className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-emerald-400 rounded-br-md" />
                  {/* Animated Laser Line */}
                  <div className="w-full h-0.5 bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)] animate-scan-sweep" />
                </div>

                {isScanningEffect ? (
                  <div className="z-10 text-emerald-400 font-semibold text-sm flex items-center gap-2 bg-slate-900/90 px-4 py-2 rounded-lg border border-emerald-500/40">
                    <CheckCircle2 className="w-4 h-4" />
                    ตรวจพบบาร์โค้ด กำลังเปิดข้อมูลสินค้า...
                  </div>
                ) : (
                  <div className="z-10 text-center space-y-3 px-4">
                    <Barcode className="w-12 h-12 text-slate-400 mx-auto" />
                    <p className="text-xs text-slate-300">
                      วางบาร์โค้ดให้อยู่ในกรอบ หรือกดปุ่มด้านล่างเพื่อจำลองการยิงบาร์โค้ด
                    </p>
                    <button
                      type="button"
                      onClick={handleRandomScan}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
                    >
                      <ScanBarcode className="w-4 h-4" />
                      จำลองยิงบาร์โค้ดอัตโนมัติ
                    </button>
                  </div>
                )}
              </div>

              {/* Manual Barcode Entry */}
              <form onSubmit={handleManualSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => {
                    setManualCode(e.target.value);
                    setScanError('');
                  }}
                  placeholder="พิมพ์รหัส Barcode หรือ SKU (เช่น 8850123450011)..."
                  className="flex-1 px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  ค้นหารหัส
                </button>
              </form>

              {scanError && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {scanError}
                </p>
              )}

              {/* Quick Tap Product Barcodes */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-600">
                  คลิกที่รหัสสินค้าด้านล่างเพื่อจำลองการสแกนทันที:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                  {products.map((p) => {
                    const st = getStockStatus(p);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => triggerSimulatedScan(p)}
                        className="text-left p-3 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                            {p.sku}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold tabular-nums shrink-0 ${
                            st === 'OUT'
                              ? 'text-red-700'
                              : st === 'LOW'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {p.stock} {p.unit}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
