package uz.estera.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.SupportTicket;
import uz.estera.model.SupportTicketMessage;
import uz.estera.repository.SupportTicketMessageRepository;
import uz.estera.repository.SupportTicketRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/support/tickets")
public class SupportTicketController {
    private final SupportTicketRepository tickets;
    private final SupportTicketMessageRepository messages;

    public SupportTicketController(SupportTicketRepository tickets, SupportTicketMessageRepository messages) {
        this.tickets = tickets;
        this.messages = messages;
    }

    public record CreateTicketReq(String channel, String category, UUID orderId, String subject, String firstMessage) {}

    @PostMapping
    public SupportTicket createTicket(@RequestBody CreateTicketReq req, Authentication auth) {
        UUID uid = UUID.fromString(auth.getName());
        SupportTicket t = new SupportTicket();
        t.setTicketCode("SUP-" + (10000 + (int) (Math.random() * 90000)));
        t.setRequesterId(uid);
        t.setChannel("CALL".equalsIgnoreCase(req.channel()) ? "CALL" : "CHAT");
        t.setCategory(req.category() != null ? req.category().toUpperCase() : "ORDER");
        t.setOrderId(req.orderId());
        t.setSubject(req.subject());
        SupportTicket saved = tickets.save(t);

        if (req.firstMessage() != null && !req.firstMessage().isBlank()) {
            SupportTicketMessage m = new SupportTicketMessage();
            m.setTicketId(saved.getId());
            m.setSenderId(uid);
            m.setBody(req.firstMessage());
            messages.save(m);
        }
        return saved;
    }

    @GetMapping("/my")
    public List<SupportTicket> myTickets(Authentication auth) {
        return tickets.findByRequesterIdOrderByCreatedAtDesc(UUID.fromString(auth.getName()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3','SUPPORT_L1','SUPPORT_L2','SUPPORT_L3')")
    public List<SupportTicket> allTickets() {
        return tickets.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/{id}/messages")
    public List<SupportTicketMessage> getMessages(@PathVariable UUID id) {
        return messages.findByTicketIdOrderByCreatedAtAsc(id);
    }

    @PostMapping("/{id}/messages")
    public SupportTicketMessage sendMessage(@PathVariable UUID id, @RequestBody Map<String, String> body, Authentication auth) {
        SupportTicketMessage m = new SupportTicketMessage();
        m.setTicketId(id);
        m.setSenderId(UUID.fromString(auth.getName()));
        m.setBody(body.getOrDefault("body", ""));
        m.setInternalNote("true".equalsIgnoreCase(body.getOrDefault("internalNote", "false")));
        return messages.save(m);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3','SUPPORT_L1','SUPPORT_L2','SUPPORT_L3')")
    public ResponseEntity<?> updateStatus(@PathVariable UUID id, @RequestBody Map<String, String> body, Authentication auth) {
        return tickets.findById(id).map(t -> {
            String nextStatus = body.getOrDefault("status", "IN_PROGRESS");
            t.setStatus(nextStatus);
            t.setAssignedSupportId(UUID.fromString(auth.getName()));
            if (body.containsKey("resolutionNote")) t.setResolutionNote(body.get("resolutionNote"));
            t.setUpdatedAt(OffsetDateTime.now());
            if ("RESOLVED".equals(nextStatus) || "CLOSED".equals(nextStatus)) {
                t.setResolvedAt(OffsetDateTime.now());
            }
            return ResponseEntity.ok(tickets.save(t));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
