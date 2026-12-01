package uz.estera.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "master_services")
@IdClass(MasterServiceId.class)
public class MasterServiceOffer {
    @Id @Column(name = "master_id") private UUID masterId;
    @Id @Column(name = "service_id") private Integer serviceId;
    @Column(name = "custom_price_uzs") private Long customPriceUzs;
    @Column(name = "description_uz") private String descriptionUz;
    @Column(name = "description_ru") private String descriptionRu;
    @Column(name = "description_en") private String descriptionEn;
    @Column(name = "is_active", nullable = false) private boolean active = true;
    @Column(name = "created_at", nullable = false) private OffsetDateTime createdAt = OffsetDateTime.now();

    public UUID getMasterId() { return masterId; }
    public void setMasterId(UUID masterId) { this.masterId = masterId; }
    public Integer getServiceId() { return serviceId; }
    public void setServiceId(Integer serviceId) { this.serviceId = serviceId; }
    public Long getCustomPriceUzs() { return customPriceUzs; }
    public void setCustomPriceUzs(Long customPriceUzs) { this.customPriceUzs = customPriceUzs; }
    public String getDescriptionUz() { return descriptionUz; }
    public void setDescriptionUz(String descriptionUz) { this.descriptionUz = descriptionUz; }
    public String getDescriptionRu() { return descriptionRu; }
    public void setDescriptionRu(String descriptionRu) { this.descriptionRu = descriptionRu; }
    public String getDescriptionEn() { return descriptionEn; }
    public void setDescriptionEn(String descriptionEn) { this.descriptionEn = descriptionEn; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
