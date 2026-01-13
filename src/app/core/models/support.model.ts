export type TicketStatus = 'open' | 'in_progress' | 'waiting_customer' | 'waiting_admin' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketCategory = 'order' | 'payment' | 'delivery' | 'refund' | 'product' | 'account' | 'technical' | 'feedback' | 'other';

export interface TicketUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
}

export interface TicketAssignee {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

export interface TicketAttachment {
  _id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: string;
}

export interface TicketReply {
  _id: string;
  message: string;
  isAdminReply: boolean;
  isInternal?: boolean;
  author: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
    role?: string;
  };
  attachments?: TicketAttachment[];
  createdAt: string;
  updatedAt?: string;
}

export interface Ticket {
  _id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  priority: TicketPriority;
  user?: TicketUser;
  assignee?: TicketAssignee;
  replies: TicketReply[];
  attachments?: TicketAttachment[];
  orderId?: string;
  productId?: string;
  tags?: string[];
  isRead: boolean;
  lastReplyAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketStats {
  byStatus: {
    open: number;
    in_progress: number;
    waiting_customer: number;
    waiting_admin: number;
    resolved: number;
    closed: number;
  };
  byPriority: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
  byCategory: {
    [key: string]: number;
  };
  todayTickets: number;
  avgResponseTimeMs: number; // in milliseconds
}

export interface TicketListParams {
  page?: number;
  limit?: number;
  status?: TicketStatus | 'all';
  priority?: TicketPriority | 'all';
  category?: TicketCategory | 'all';
  search?: string;
  sort?: string; // e.g., '-lastActivityAt', 'createdAt'
}

export interface TicketListResponse {
  tickets: Ticket[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateReplyPayload {
  message: string;
  isInternal?: boolean;
  newStatus?: TicketStatus;
}

export interface AssignTicketPayload {
  assignedTo: string;
}

export interface UpdateStatusPayload {
  status: TicketStatus;
  resolution?: string;
}

export interface UpdatePriorityPayload {
  priority: TicketPriority;
}

// Notification related
export interface TicketNotification {
  _id: string;
  ticketId: string;
  ticketNumber: string;
  type: 'new_ticket' | 'new_reply' | 'status_change' | 'assignment' | 'priority_change';
  title: string;
  message: string;
  isRead: boolean;
  user: {
    _id: string;
    name: string;
    avatar?: string;
  };
  createdAt: string;
}

// Team Management related
export interface SupportTeamMember {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin' | 'support_agent';
  fullName: string;
  openTickets: number;
  avatar?: string;
}

export interface AgentWorkload {
  _id: string;
  agentName: string;
  agentEmail: string;
  totalOpen: number;
  urgent: number;
  high: number;
  medium: number;
  low: number;
}

export interface TeamWorkloadResponse {
  agents: AgentWorkload[];
  unassignedCount: number;
}

export interface AutoAssignResponse {
  ticketNumber: string;
  assignedTo: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface BulkAssignPayload {
  ticketIds: string[];
  assignedTo: string;
}

export interface TransferTicketPayload {
  transferTo: string;
  reason?: string;
}
