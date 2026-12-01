package uz.estera.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.estera.model.SupportTicket;
import java.util.List;
import java.util.UUID;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, UUID> {
    List<SupportTicket> findByRequesterIdOrderByCreatedAtDesc(UUID requesterId);
    List<SupportTicket> findAllByOrderByCreatedAtDesc();
}
