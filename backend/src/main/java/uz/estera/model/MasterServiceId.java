package uz.estera.model;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

public class MasterServiceId implements Serializable {
    private UUID masterId;
    private Integer serviceId;

    public MasterServiceId() {}
    public MasterServiceId(UUID masterId, Integer serviceId) {
        this.masterId = masterId;
        this.serviceId = serviceId;
    }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof MasterServiceId that)) return false;
        return Objects.equals(masterId, that.masterId) && Objects.equals(serviceId, that.serviceId);
    }
    @Override public int hashCode() { return Objects.hash(masterId, serviceId); }
}
