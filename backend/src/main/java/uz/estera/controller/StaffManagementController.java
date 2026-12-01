package uz.estera.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.*;
import uz.estera.repository.*;
import uz.estera.security.UserRole;

import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
public class StaffManagementController {
    private final UserRepository users;
    private final MasterProfileRepository masters;
    private final OrderRepository orders;
    private final SupportTicketRepository tickets;
    private final AuditLogRepository auditLogs;
    private final PasswordEncoder encoder;

    public StaffManagementController(
            UserRepository users, MasterProfileRepository masters, OrderRepository orders,
            SupportTicketRepository tickets, AuditLogRepository auditLogs, PasswordEncoder encoder
    ) {
        this.users = users;
        this.masters = masters;
        this.orders = orders;
        this.tickets = tickets;
        this.auditLogs = auditLogs;
        this.encoder = encoder;
    }

    public record CreateStaffReq(String phone, String fullName, String password, String role) {}

    @PostMapping("/staff/create")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3')")
    public ResponseEntity<?> createStaff(@RequestBody CreateStaffReq req, Authentication auth) {
        if (users.existsByPhone(req.phone())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Phone already exists"));
        }
        UserRole targetRole = UserRole.valueOf(req.role().toUpperCase());
        boolean isSuperAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));
        boolean isSupportRole = targetRole == UserRole.SUPPORT_L1 || targetRole == UserRole.SUPPORT_L2 || targetRole == UserRole.SUPPORT_L3;

        // Admin S1-S3 can ONLY create Support accounts; Super Admin can create Admins & Support
        if (!isSuperAdmin && !isSupportRole) {
            return ResponseEntity.status(403).body(Map.of("error", "Only SUPER_ADMIN can create Admin roles. Admins can create SUPPORT_L1..L3."));
        }

        User u = new User();
        u.setPhone(req.phone());
        u.setFullName(req.fullName());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setRole(targetRole);
        u.setCreatedBy(UUID.fromString(auth.getName()));
        u.setVerified(true);
        users.save(u);

        AuditLog log = new AuditLog();
        log.setActorId(UUID.fromString(auth.getName()));
        log.setAction("STAFF_CREATED_" + targetRole.name());
        log.setTargetEntity("users");
        log.setTargetId(u.getId().toString());
        auditLogs.save(log);

        return ResponseEntity.ok(Map.of(
                "userId", u.getId(),
                "phone", u.getPhone(),
                "fullName", u.getFullName(),
                "role", u.getRole().name()
        ));
    }

    @GetMapping("/staff")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3')")
    public List<Map<String, Object>> listStaff() {
        return users.findAll().stream()
                .filter(u -> u.getRole().isStaff())
                .map(u -> Map.<String, Object>of(
                        "id", u.getId(),
                        "phone", u.getPhone(),
                        "fullName", u.getFullName(),
                        "role", u.getRole().name(),
                        "active", u.isActive()
                )).toList();
    }

    @PatchMapping("/staff/{id}/promote")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> promoteOrToggle(@PathVariable UUID id, @RequestBody Map<String, Object> body, Authentication auth) {
        return users.findById(id).map(u -> {
            if (body.containsKey("role")) {
                u.setRole(UserRole.valueOf(String.valueOf(body.get("role")).toUpperCase()));
            }
            if (body.containsKey("active")) {
                u.setActive(Boolean.parseBoolean(String.valueOf(body.get("active"))));
            }
            users.save(u);

            AuditLog log = new AuditLog();
            log.setActorId(UUID.fromString(auth.getName()));
            log.setAction("STAFF_UPDATED_" + u.getRole().name());
            log.setTargetEntity("users");
            log.setTargetId(id.toString());
            auditLogs.save(log);
            return ResponseEntity.ok(Map.of("id", u.getId(), "role", u.getRole().name(), "active", u.isActive()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/analytics/overview")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3')")
    public Map<String, Object> analyticsOverview() {
        List<Order> allOrders = orders.findAll();
        List<SupportTicket> allTickets = tickets.findAll();
        List<User> allUsers = users.findAll();

        long paymentIssues = allOrders.stream().filter(o -> "DISPUTED".equals(o.getStatus()) || "REFUNDED".equals(o.getStatus())).count()
                + allTickets.stream().filter(t -> "PAYMENT".equals(t.getCategory()) && !"RESOLVED".equals(t.getStatus())).count();
        long totalVolume = allOrders.stream().mapToLong(Order::getTotalAmountUzs).sum();
        long totalFee2Pct = allOrders.stream().mapToLong(Order::getPlatformFeeUzs).sum();
        long totalMasterPayout98Pct = allOrders.stream().mapToLong(Order::getMasterPayoutUzs).sum();

        // Top Masters
        List<Map<String, Object>> topMasters = masters.findAllByOrderByRatingAvgDescCompletedOrdersDesc().stream()
                .limit(5)
                .map(mp -> {
                    String name = users.findById(mp.getUserId()).map(User::getFullName).orElse("Master");
                    return Map.<String, Object>of(
                            "masterId", mp.getUserId(),
                            "fullName", name,
                            "rating", mp.getRatingAvg(),
                            "completedOrders", mp.getCompletedOrders(),
                            "district", mp.getTashkentDistrict()
                    );
                }).toList();

        // Top Support Staff (by resolved tickets)
        Map<UUID, Long> resolvedByStaff = new HashMap<>();
        for (SupportTicket t : allTickets) {
            if (("RESOLVED".equals(t.getStatus()) || "CLOSED".equals(t.getStatus())) && t.getAssignedSupportId() != null) {
                resolvedByStaff.merge(t.getAssignedSupportId(), 1L, Long::sum);
            }
        }
        List<Map<String, Object>> topStaff = resolvedByStaff.entrySet().stream()
                .sorted(Map.Entry.<UUID, Long>comparingByValue().reversed())
                .limit(5)
                .map(e -> {
                    User u = users.findById(e.getKey()).orElse(null);
                    return Map.<String, Object>of(
                            "staffId", e.getKey(),
                            "fullName", u != null ? u.getFullName() : "Support",
                            "role", u != null ? u.getRole().name() : "SUPPORT",
                            "resolvedTickets", e.getValue()
                    );
                }).toList();

        // Top Clients (by order count)
        Map<UUID, Long> ordersByClient = new HashMap<>();
        for (Order o : allOrders) {
            ordersByClient.merge(o.getClientId(), 1L, Long::sum);
        }
        List<Map<String, Object>> topClients = ordersByClient.entrySet().stream()
                .sorted(Map.Entry.<UUID, Long>comparingByValue().reversed())
                .limit(5)
                .map(e -> {
                    User u = users.findById(e.getKey()).orElse(null);
                    return Map.<String, Object>of(
                            "clientId", e.getKey(),
                            "fullName", u != null ? u.getFullName() : "Client",
                            "orderCount", e.getValue()
                    );
                }).toList();

        return Map.of(
                "totalUsers", allUsers.size(),
                "totalOrders", allOrders.size(),
                "paymentIssuesCount", paymentIssues,
                "financial", Map.of(
                        "totalEscrowVolumeUzs", totalVolume,
                        "platformRevenue2PctUzs", totalFee2Pct,
                        "masterPayouts98PctUzs", totalMasterPayout98Pct
                ),
                "topMasters", topMasters,
                "topStaff", topStaff,
                "topClients", topClients
        );
    }
}
