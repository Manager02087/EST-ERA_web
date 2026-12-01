package uz.estera.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import uz.estera.model.MasterServiceId;
import uz.estera.model.MasterServiceOffer;
import java.util.List;
import java.util.UUID;

public interface MasterServiceOfferRepository extends JpaRepository<MasterServiceOffer, MasterServiceId> {
    List<MasterServiceOffer> findByServiceIdAndActiveTrue(Integer serviceId);
    List<MasterServiceOffer> findByMasterId(UUID masterId);
}
