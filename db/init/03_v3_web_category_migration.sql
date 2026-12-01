-- EST-ERA v3 Migration (Web category.docx full requirements)
-- Safe & Idempotent: runs cleanly on existing Neon PostgreSQL 16 (EST-ERA)

-- 1. Track staff creator (Admin -> Support, Super Admin -> Admin/Staff) & Master payout account
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_account_masked VARCHAR(64);

-- 2. Enhance master_services so Masters can publish custom service offers per category
ALTER TABLE master_services ADD COLUMN IF NOT EXISTS description_uz TEXT;
ALTER TABLE master_services ADD COLUMN IF NOT EXISTS description_ru TEXT;
ALTER TABLE master_services ADD COLUMN IF NOT EXISTS description_en TEXT;
ALTER TABLE master_services ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE master_services ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
CREATE INDEX IF NOT EXISTS idx_master_services_service ON master_services(service_id, is_active);

-- 3. Client Saved Services (alongside existing saved_masters)
CREATE TABLE IF NOT EXISTS saved_services (
    client_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id  INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (client_id, service_id)
);

-- 4. Wallet & Master Account Control Transactions
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tx_type     VARCHAR(30) NOT NULL CHECK (tx_type IN ('TOP_UP', 'ORDER_PAYMENT', 'ESCROW_RELEASE', 'PAYOUT_WITHDRAW', 'REFUND', 'BONUS')),
    amount_uzs  BIGINT NOT NULL,
    provider    VARCHAR(30) NOT NULL DEFAULT 'WALLET',
    order_id    UUID REFERENCES orders(id),
    status      VARCHAR(20) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('PENDING', 'COMPLETED', 'FAILED')),
    note        TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_user ON wallet_transactions(user_id, created_at DESC);

-- 5. Support Tickets (Chat & Call issue management for Client/Master <-> Support L1-L3)
CREATE TABLE IF NOT EXISTS support_tickets (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_code         VARCHAR(24) UNIQUE NOT NULL,
    requester_id        UUID NOT NULL REFERENCES users(id),
    assigned_support_id UUID REFERENCES users(id),
    channel             VARCHAR(16) NOT NULL DEFAULT 'CHAT' CHECK (channel IN ('CHAT', 'CALL')),
    category            VARCHAR(24) NOT NULL DEFAULT 'ORDER' CHECK (category IN ('ORDER', 'PAYMENT', 'TECHNICAL', 'COMPLAINT', 'OTHER')),
    order_id            UUID REFERENCES orders(id),
    subject             VARCHAR(200) NOT NULL,
    status              VARCHAR(24) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'ESCALATED_TO_ADMIN', 'RESOLVED', 'CLOSED')),
    resolution_note     TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at         TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_requester ON support_tickets(requester_id, created_at DESC);

-- 6. Support Ticket Chat Messages
CREATE TABLE IF NOT EXISTS support_ticket_messages (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id        UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_id        UUID NOT NULL REFERENCES users(id),
    body             TEXT NOT NULL,
    is_internal_note BOOLEAN NOT NULL DEFAULT FALSE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ticket_msgs ON support_ticket_messages(ticket_id, created_at ASC);

-- 7. Internal Staff Chat (Support <-> Admin <-> Super Admin)
CREATE TABLE IF NOT EXISTS staff_messages (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id    UUID NOT NULL REFERENCES users(id),
    recipient_id UUID REFERENCES users(id),
    channel      VARCHAR(30) NOT NULL DEFAULT 'SUPPORT_TO_ADMIN' CHECK (channel IN ('SUPPORT_TO_ADMIN', 'ADMIN_TO_SUPER_ADMIN', 'DIRECT')),
    body         TEXT NOT NULL,
    is_read      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_staff_msgs_channel ON staff_messages(channel, created_at ASC);
