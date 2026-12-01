package uz.estera.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.StaffMessage;
import uz.estera.model.User;
import uz.estera.repository.StaffMessageRepository;
import uz.estera.repository.UserRepository;

import java.util.*;

@RestController
@RequestMapping("/api/v1/staff/chat")
public class StaffChatController {
    private final StaffMessageRepository staffMsgs;
    private final UserRepository users;

    public StaffChatController(StaffMessageRepository staffMsgs, UserRepository users) {
        this.staffMsgs = staffMsgs;
        this.users = users;
    }

    @GetMapping("/{channel}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3','SUPPORT_L1','SUPPORT_L2','SUPPORT_L3')")
    public List<Map<String, Object>> history(@PathVariable String channel) {
        String ch = "ADMIN_TO_SUPER_ADMIN".equalsIgnoreCase(channel) ? "ADMIN_TO_SUPER_ADMIN" : "SUPPORT_TO_ADMIN";
        List<Map<String, Object>> res = new ArrayList<>();
        for (StaffMessage m : staffMsgs.findByChannelOrderByCreatedAtAsc(ch)) {
            User sender = users.findById(m.getSenderId()).orElse(null);
            res.add(Map.of(
                    "id", m.getId(),
                    "senderId", m.getSenderId(),
                    "senderName", sender != null ? sender.getFullName() : "Staff",
                    "senderRole", sender != null ? sender.getRole().name() : "STAFF",
                    "channel", m.getChannel(),
                    "body", m.getBody(),
                    "createdAt", m.getCreatedAt()
            ));
        }
        return res;
    }

    @PostMapping("/{channel}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN_S1','ADMIN_S2','ADMIN_S3','SUPPORT_L1','SUPPORT_L2','SUPPORT_L3')")
    public StaffMessage send(@PathVariable String channel, @RequestBody Map<String, String> body, Authentication auth) {
        String ch = "ADMIN_TO_SUPER_ADMIN".equalsIgnoreCase(channel) ? "ADMIN_TO_SUPER_ADMIN" : "SUPPORT_TO_ADMIN";
        StaffMessage m = new StaffMessage();
        m.setSenderId(UUID.fromString(auth.getName()));
        m.setChannel(ch);
        m.setBody(body.getOrDefault("body", ""));
        return staffMsgs.save(m);
    }
}
