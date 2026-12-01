package uz.estera.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.estera.model.SavedService;
import uz.estera.model.SavedServiceId;
import java.util.List;
import java.util.UUID;

public interface SavedServiceRepository extends JpaRepository<SavedService, SavedServiceId> {
    List<SavedService> findByClientId(UUID clientId);
}
