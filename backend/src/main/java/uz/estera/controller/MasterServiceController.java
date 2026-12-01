package uz.estera.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.*;
import uz.estera.repository.*;

import java.util.*;

@RestController
public class MasterServiceController {
    private final MasterServiceOfferRepository offers;
    private final MasterProfileRepository profiles;
    private final UserRepository users;

    public MasterServiceController(MasterServiceOfferRepository offers, MasterProfileRepository profiles, UserRepository users) {
        this.offers = offers;
        this.profiles = profiles;
        this.users = users;
    }

    @GetMapping("/api/v1/public/services/{serviceId}/masters")
    public List<Map<String, Object>> mastersByService(@PathVariable Integer serviceId) {
        List<MasterServiceOffer> list = offers.findByServiceIdAndActiveTrue(serviceId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (MasterServiceOffer offer : list) {
            MasterProfile mp = profiles.findById(offer.getMasterId()).orElse(null);
            User u = users.findById(offer.getMasterId()).orElse(null);
            if (mp == null || u == null || !u.isActive()) continue;
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("masterId", u.getId());
            item.put("fullName", u.getFullName());
            item.put("serviceId", offer.getServiceId());
            item.put("customPriceUzs", offer.getCustomPriceUzs() != null ? offer.getCustomPriceUzs() : mp.getHourlyRateUzs());
            item.put("descriptionUz", offer.getDescriptionUz() != null ? offer.getDescriptionUz() : (mp.getBioUz() != null ? mp.getBioUz() : ""));
            item.put("descriptionRu", offer.getDescriptionRu() != null ? offer.getDescriptionRu() : (mp.getBioRu() != null ? mp.getBioRu() : ""));
            item.put("descriptionEn", offer.getDescriptionEn() != null ? offer.getDescriptionEn() : (mp.getBioEn() != null ? mp.getBioEn() : ""));
            item.put("tashkentDistrict", mp.getTashkentDistrict());
            item.put("experienceYears", mp.getExperienceYears());
            item.put("ratingAvg", mp.getRatingAvg());
            item.put("completedOrders", mp.getCompletedOrders());
            item.put("kycStatus", mp.getKycStatus());
            item.put("online24x7", mp.isOnline24x7());
            result.add(item);
        }
        return result;
    }

    public record OfferReq(Integer serviceId, Long customPriceUzs, String descriptionUz, String descriptionRu, String descriptionEn) {}

    @GetMapping("/api/v1/masters/services/my")
    @PreAuthorize("hasRole('MASTER')")
    public List<MasterServiceOffer> myOffers(Authentication auth) {
        return offers.findByMasterId(UUID.fromString(auth.getName()));
    }

    @PostMapping("/api/v1/masters/services")
    @PreAuthorize("hasRole('MASTER')")
    public MasterServiceOffer saveOffer(@RequestBody OfferReq req, Authentication auth) {
        UUID masterId = UUID.fromString(auth.getName());
        MasterServiceOffer o = offers.findById(new MasterServiceId(masterId, req.serviceId())).orElseGet(() -> {
            MasterServiceOffer created = new MasterServiceOffer();
            created.setMasterId(masterId);
            created.setServiceId(req.serviceId());
            return created;
        });
        o.setCustomPriceUzs(req.customPriceUzs());
        o.setDescriptionUz(req.descriptionUz());
        o.setDescriptionRu(req.descriptionRu());
        o.setDescriptionEn(req.descriptionEn());
        o.setActive(true);
        return offers.save(o);
    }

    @DeleteMapping("/api/v1/masters/services/{serviceId}")
    @PreAuthorize("hasRole('MASTER')")
    public Map<String, Object> removeOffer(@PathVariable Integer serviceId, Authentication auth) {
        offers.deleteById(new MasterServiceId(UUID.fromString(auth.getName()), serviceId));
        return Map.of("deleted", true, "serviceId", serviceId);
    }
}
