package uz.estera.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.estera.model.SavedMaster;
import uz.estera.model.SavedMasterId;
import java.util.List;
import java.util.UUID;

public interface SavedMasterRepository extends JpaRepository<SavedMaster, SavedMasterId> {
    List<SavedMaster> findByClientId(UUID clientId);
}
