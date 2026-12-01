package uz.estera.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import uz.estera.model.*;
import uz.estera.repository.SavedMasterRepository;
import uz.estera.repository.SavedServiceRepository;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/saved")
public class SavedController {
    private final SavedServiceRepository savedServices;
    private final SavedMasterRepository savedMasters;

    public SavedController(SavedServiceRepository savedServices, SavedMasterRepository savedMasters) {
        this.savedServices = savedServices;
        this.savedMasters = savedMasters;
    }

    @GetMapping
    public Map<String, Object> mySaved(Authentication auth) {
        UUID uid = UUID.fromString(auth.getName());
        return Map.of(
                "serviceIds", savedServices.findByClientId(uid).stream().map(SavedService::getServiceId).toList(),
                "masterIds", savedMasters.findByClientId(uid).stream().map(SavedMaster::getMasterId).toList()
        );
    }

    @PostMapping("/services/{serviceId}")
    public Map<String, Object> saveService(@PathVariable Integer serviceId, Authentication auth) {
        SavedService ss = new SavedService();
        ss.setClientId(UUID.fromString(auth.getName()));
        ss.setServiceId(serviceId);
        savedServices.save(ss);
        return Map.of("saved", true, "serviceId", serviceId);
    }

    @DeleteMapping("/services/{serviceId}")
    public Map<String, Object> unsaveService(@PathVariable Integer serviceId, Authentication auth) {
        savedServices.deleteById(new SavedServiceId(UUID.fromString(auth.getName()), serviceId));
        return Map.of("saved", false, "serviceId", serviceId);
    }

    @PostMapping("/masters/{masterId}")
    public Map<String, Object> saveMaster(@PathVariable UUID masterId, Authentication auth) {
        SavedMaster sm = new SavedMaster();
        sm.setClientId(UUID.fromString(auth.getName()));
        sm.setMasterId(masterId);
        savedMasters.save(sm);
        return Map.of("saved", true, "masterId", masterId);
    }

    @DeleteMapping("/masters/{masterId}")
    public Map<String, Object> unsaveMaster(@PathVariable UUID masterId, Authentication auth) {
        savedMasters.deleteById(new SavedMasterId(UUID.fromString(auth.getName()), masterId));
        return Map.of("saved", false, "masterId", masterId);
    }
}
