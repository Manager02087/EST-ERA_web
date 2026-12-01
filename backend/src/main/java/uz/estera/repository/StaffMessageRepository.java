package uz.estera.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.estera.model.StaffMessage;
import java.util.List;
import java.util.UUID;

public interface StaffMessageRepository extends JpaRepository<StaffMessage, UUID> {
    List<StaffMessage> findByChannelOrderByCreatedAtAsc(String channel);
}
