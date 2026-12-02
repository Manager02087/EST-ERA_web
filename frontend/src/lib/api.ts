const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://est-era-api.onrender.com";

export interface UserProfile {
  userId: string;
  phone: string;
  fullName: string;
  role: string;
  lang: string;
  walletUzs: number;
  bankAccountMasked?: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  descUz: string;
  descRu: string;
  descEn: string;
  groupKey: string;
  iconKey: string;
  basePriceUzs: number;
}

export interface CategoryMasterItem {
  masterId: string;
  fullName: string;
  serviceId: number;
  customPriceUzs: number;
  descriptionUz: string;
  descriptionRu: string;
  descriptionEn: string;
  tashkentDistrict: string;
  experienceYears: number;
  ratingAvg: number;
  completedOrders: number;
  kycStatus: string;
  online24x7: boolean;
}

export interface MasterItem {
  userId: string;
  bioUz?: string;
  bioRu?: string;
  bioEn?: string;
  experienceYears: number;
  tashkentDistrict: string;
  ratingAvg: number;
  completedOrders: number;
  hourlyRateUzs: number;
  kycStatus: string;
  online24x7: boolean;
}

export interface OrderItem {
  id: string;
  orderCode: string;
  serviceId: number;
  status: string;
  tashkentDistrict: string;
  addressText: string;
  totalAmountUzs: number;
  platformFeeUzs: number;
  masterPayoutUzs: number;
  paymentMethod: string;
  supportChatAccessGranted: boolean;
}

export interface ChatMsg {
  id: string;
  orderId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface DisputeItem {
  id: string;
  orderId: string;
  escalationTier: string;
  reason: string;
  status: string;
  resolutionNotes?: string;
}

export interface SupportTicketItem {
  id: string;
  ticketCode: string;
  requesterId: string;
  assignedSupportId?: string;
  channel: "CHAT" | "CALL";
  category: string;
  subject: string;
  status: string;
  resolutionNote?: string;
  createdAt: string;
}

export interface StaffMsgItem {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  channel: string;
  body: string;
  createdAt: string;
}

export interface SiteSettingItem {
  key: string;
  valueUz: string;
  valueRu: string;
  valueEn: string;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("estera_jwt") : null;
  const isForm = init.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isForm ? {} : { "Content-Type": "application/json" }),
    ...(init.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

// Public Catalog & Category -> Masters
export const getPublicServices = () => apiFetch<ServiceItem[]>("/api/v1/public/services");
export const getMastersByService = (serviceId: number) =>
  apiFetch<CategoryMasterItem[]>(`/api/v1/public/services/${serviceId}/masters`);
export const getPublicMasters = (district = "all", onlineOnly = false) =>
  apiFetch<MasterItem[]>(`/api/v1/public/masters?district=${encodeURIComponent(district)}&onlineOnly=${onlineOnly}`);
export const getPublicSettings = () => apiFetch<SiteSettingItem[]>("/api/v1/public/settings");

// Auth & Profile
export const getMe = () => apiFetch<UserProfile>("/api/v1/auth/me");
export const loginUser = (phone: string, password: string) =>
  apiFetch<{ token: string; userId: string; fullName: string; role: string }>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
export const registerUser = (payload: {
  phone: string;
  fullName: string;
  password: string;
  role: "CLIENT" | "MASTER";
  preferredLang: "uz" | "ru" | "en";
}) =>
  apiFetch<{ token: string; userId: string; fullName: string; role: string }>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// Master Services & Promos
export const getMyMasterOffers = () => apiFetch<{ serviceId: number; customPriceUzs: number; descriptionUz?: string }[]>("/api/v1/masters/services/my");
export const saveMasterOffer = (payload: { serviceId: number; customPriceUzs: number; descriptionUz: string; descriptionRu: string; descriptionEn: string }) =>
  apiFetch("/api/v1/masters/services", { method: "POST", body: JSON.stringify(payload) });
export const deleteMasterOffer = (serviceId: number) =>
  apiFetch(`/api/v1/masters/services/${serviceId}`, { method: "DELETE" });
export const createPromo = (payload: { code: string; discountType: "PERCENT" | "FIXED_UZS"; discountValue: number; validHours: number; maxUses: number }) =>
  apiFetch("/api/v1/masters/promos", { method: "POST", body: JSON.stringify(payload) });
export const validatePromo = (code: string, orderAmountUzs: number) =>
  apiFetch<{ valid: boolean; discountUzs: number; finalAmountUzs: number }>("/api/v1/promos/validate", {
    method: "POST",
    body: JSON.stringify({ code, orderAmountUzs }),
  });

// Client Saved Services & Masters
export const getMySaved = () => apiFetch<{ serviceIds: number[]; masterIds: string[] }>("/api/v1/saved");
export const saveService = (serviceId: number) => apiFetch(`/api/v1/saved/services/${serviceId}`, { method: "POST" });
export const unsaveService = (serviceId: number) => apiFetch(`/api/v1/saved/services/${serviceId}`, { method: "DELETE" });
export const saveMaster = (masterId: string) => apiFetch(`/api/v1/saved/masters/${masterId}`, { method: "POST" });
export const unsaveMaster = (masterId: string) => apiFetch(`/api/v1/saved/masters/${masterId}`, { method: "DELETE" });

// Wallet & Master Account Control
export const getMyWallet = () =>
  apiFetch<{ walletUzs: number; bankAccountMasked: string; escrowPendingUzs: number; totalEarnedUzs: number; transactions: { id: string; txType: string; amountUzs: number; provider: string; note: string; createdAt: string }[] }>("/api/v1/wallet/me");
export const topUpWallet = (amountUzs: number, provider: string) =>
  apiFetch("/api/v1/wallet/top-up", { method: "POST", body: JSON.stringify({ amountUzs, provider }) });
export const withdrawWallet = (amountUzs: number) =>
  apiFetch("/api/v1/wallet/withdraw", { method: "POST", body: JSON.stringify({ amountUzs, provider: "BANK_CARD" }) });
export const updateBankAccount = (bankAccountMasked: string) =>
  apiFetch("/api/v1/wallet/bank-account", { method: "PUT", body: JSON.stringify({ bankAccountMasked }) });

// Orders, 40MB Proofs, Chat & Disputes
export const getMyOrders = () => apiFetch<OrderItem[]>("/api/v1/orders/my");
export const createOrder = (payload: { serviceId: number; tashkentDistrict: string; addressText: string; amountUzs: number; paymentMethod: string }) =>
  apiFetch<OrderItem>("/api/v1/orders", { method: "POST", body: JSON.stringify(payload) });
export const confirmOrder = (orderId: string) => apiFetch(`/api/v1/orders/${orderId}/confirm`, { method: "POST" });
export const cancelOrder = (orderId: string) => apiFetch(`/api/v1/orders/${orderId}/cancel`, { method: "POST" });
export const grantSupportChat = (orderId: string) => apiFetch(`/api/v1/orders/${orderId}/grant-support-chat`, { method: "POST" });
export const uploadOrderProof = (orderId: string, proofType: "PHOTO" | "VIDEO" | "REPORT_TXT", file: File) => {
  const fd = new FormData();
  fd.append("proofType", proofType);
  fd.append("file", file);
  return apiFetch<{ usedBytes: number; remainingBytes: number }>(`/api/v1/orders/${orderId}/proofs`, { method: "POST", body: fd });
};
export const getOrderProofs = (orderId: string) =>
  apiFetch<{ items: { id: string; originalFilename: string; proofType: string; fileSizeBytes: number }[]; usedBytes: number; maxBytes: number }>(`/api/v1/orders/${orderId}/proofs`);
export const getOrderChat = (orderId: string) => apiFetch<ChatMsg[]>(`/api/v1/orders/${orderId}/chat`);
export const sendOrderChat = (orderId: string, body: string) =>
  apiFetch<ChatMsg>(`/api/v1/orders/${orderId}/chat`, { method: "POST", body: JSON.stringify({ body }) });
export const openOrderDispute = (orderId: string, reason: string) =>
  apiFetch<DisputeItem>(`/api/v1/orders/${orderId}/disputes`, { method: "POST", body: JSON.stringify({ reason }) });

// Support Tickets & Staff Internal Chat
export const createSupportTicket = (payload: { channel: "CHAT" | "CALL"; category: string; subject: string; firstMessage: string }) =>
  apiFetch<SupportTicketItem>("/api/v1/support/tickets", { method: "POST", body: JSON.stringify(payload) });
export const getMySupportTickets = () => apiFetch<SupportTicketItem[]>("/api/v1/support/tickets/my");
export const getAllSupportTickets = () => apiFetch<SupportTicketItem[]>("/api/v1/support/tickets");
export const getTicketMessages = (id: string) => apiFetch<{ id: string; senderId: string; body: string; createdAt: string }[]>(`/api/v1/support/tickets/${id}/messages`);
export const sendTicketMessage = (id: string, body: string) =>
  apiFetch(`/api/v1/support/tickets/${id}/messages`, { method: "POST", body: JSON.stringify({ body }) });
export const updateTicketStatus = (id: string, status: string, resolutionNote = "") =>
  apiFetch<SupportTicketItem>(`/api/v1/support/tickets/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, resolutionNote }) });

export const getStaffChat = (channel: "SUPPORT_TO_ADMIN" | "ADMIN_TO_SUPER_ADMIN") =>
  apiFetch<StaffMsgItem[]>(`/api/v1/staff/chat/${channel}`);
export const sendStaffChat = (channel: "SUPPORT_TO_ADMIN" | "ADMIN_TO_SUPER_ADMIN", body: string) =>
  apiFetch(`/api/v1/staff/chat/${channel}`, { method: "POST", body: JSON.stringify({ body }) });

// Admin & Super Admin Management + Analytics
export const getAdminDashboard = () =>
  apiFetch<{ totalUsers: number; totalOrders: number; totalEscrowVolumeUzs: number; platformCommission2PctUzs: number; openDisputes: number }>("/api/v1/admin/dashboard");
export const getAdminOrders = () => apiFetch<OrderItem[]>("/api/v1/admin/orders");
export const getAdminDisputes = () => apiFetch<DisputeItem[]>("/api/v1/admin/disputes");
export const escalateDispute = (id: string) => apiFetch<DisputeItem>(`/api/v1/admin/disputes/${id}/escalate`, { method: "POST" });
export const resolveDispute = (id: string, status: string, resolutionNotes: string) =>
  apiFetch<DisputeItem>(`/api/v1/admin/disputes/${id}/resolve`, { method: "POST", body: JSON.stringify({ status, resolutionNotes }) });
export const reviewMasterKyc = (userId: string, kycStatus: "VERIFIED" | "REJECTED") =>
  apiFetch(`/api/v1/admin/masters/${userId}/kyc`, { method: "PATCH", body: JSON.stringify({ kycStatus }) });
export const updateSiteSetting = (key: string, uz: string, ru: string, en: string) =>
  apiFetch<SiteSettingItem>(`/api/v1/admin/settings/${key}`, { method: "PUT", body: JSON.stringify({ uz, ru, en }) });
export const createStaffAccount = (payload: { phone: string; fullName: string; password: string; role: string }) =>
  apiFetch("/api/v1/admin/staff/create", { method: "POST", body: JSON.stringify(payload) });
export const listStaff = () => apiFetch<{ id: string; phone: string; fullName: string; role: string; active: boolean }[]>("/api/v1/admin/staff");
export const promoteStaff = (id: string, payload: { role?: string; active?: boolean }) =>
  apiFetch(`/api/v1/admin/staff/${id}/promote`, { method: "PATCH", body: JSON.stringify(payload) });
export const getAnalyticsOverview = () =>
  apiFetch<{
    totalUsers: number;
    totalOrders: number;
    paymentIssuesCount: number;
    financial: { totalEscrowVolumeUzs: number; platformRevenue2PctUzs: number; masterPayouts98PctUzs: number };
    topMasters: { masterId: string; fullName: string; rating: number; completedOrders: number; district: string }[];
    topStaff: { staffId: string; fullName: string; role: string; resolvedTickets: number }[];
    topClients: { clientId: string; fullName: string; orderCount: number }[];
  }>("/api/v1/admin/analytics/overview");
