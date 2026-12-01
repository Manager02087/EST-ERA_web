package uz.estera.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "support_tickets")
public class SupportTicket {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "ticket_code", nullable = false, unique = true) private String ticketCode;
    @Column(name = "requester_id", nullable = false) private UUID requesterId;
    @Column(name = "assigned_support_id") private UUID assignedSupportId;
    @Column(nullable = false) private String channel = "CHAT"; // CHAT or CALL
    @Column(nullable = false) private String category = "ORDER"; // ORDER, PAYMENT, TECHNICAL, COMPLAINT, OTHER
    @Column(name = "order_id") private UUID orderId;
    @Column(nullable = false) private String subject;
    @Column(nullable = false) private String status = "OPEN"; // OPEN, IN_PROGRESS, ESCALATED_TO_ADMIN, RESOLVED, CLOSED
    @Column(name = "resolution_note") private String resolutionNote;
    @Column(name = "created_at", nullable = false) private OffsetDateTime createdAt = OffsetDateTime.now();
    @Column(name = "updated_at", nullable = false) private OffsetDateTime updatedAt = OffsetDateTime.now();
    @Column(name = "resolved_at") private OffsetDateTime resolvedAt;

    public UUID getId() { return id; }
    public String getTicketCode() { return ticketCode; }
    public void setTicketCode(String ticketCode) { this.ticketCode = ticketCode; }
    public UUID getRequesterId() { return requesterId; }
    public void setRequesterId(UUID requesterId) { this.requesterId = requesterId; }
    public UUID getAssignedSupportId() { return assignedSupportId; }
    public void setAssignedSupportId(UUID assignedSupportId) { this.assignedSupportId = assignedSupportId; }
    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public UUID getOrderId() { return orderId; }
    public void setOrderId(UUID orderId) { this.orderId = orderId; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getResolutionNote() { return resolutionNote; }
    public void setResolutionNote(String resolutionNote) { this.resolutionNote = resolutionNote; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
    public OffsetDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(OffsetDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
}
