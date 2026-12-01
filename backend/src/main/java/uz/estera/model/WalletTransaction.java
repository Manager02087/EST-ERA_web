package uz.estera.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "wallet_transactions")
public class WalletTransaction {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "user_id", nullable = false) private UUID userId;
    @Column(name = "tx_type", nullable = false) private String txType;
    @Column(name = "amount_uzs", nullable = false) private long amountUzs;
    @Column(nullable = false) private String provider = "WALLET";
    @Column(name = "order_id") private UUID orderId;
    @Column(nullable = false) private String status = "COMPLETED";
    private String note;
    @Column(name = "created_at", nullable = false) private OffsetDateTime createdAt = OffsetDateTime.now();

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getTxType() { return txType; }
    public void setTxType(String txType) { this.txType = txType; }
    public long getAmountUzs() { return amountUzs; }
    public void setAmountUzs(long amountUzs) { this.amountUzs = amountUzs; }
    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }
    public UUID getOrderId() { return orderId; }
    public void setOrderId(UUID orderId) { this.orderId = orderId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
