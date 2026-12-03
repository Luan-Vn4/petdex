package com.petdex.backend.pet.entity;

import com.petdex.backend.auth.entity.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "pets")
public class Pet {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(nullable = false)
    private Integer ageValue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private AgeUnit ageUnit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Species species;

    @Column(nullable = false)
    private Integer breedId;

    @Column(nullable = false, unique = true, length = 20)
    private String cardCode;

    @Column(length = 500)
    private String photoUrl;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @ElementCollection
    @CollectionTable(name = "pet_card_fields", joinColumns = @JoinColumn(name = "pet_id"))
    @Column(name = "field_name", nullable = false, length = 40)
    private List<String> cardFields = new ArrayList<>();

    @OneToMany(mappedBy = "pet", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PetOwner> owners = new ArrayList<>();

    @OneToMany(mappedBy = "pet", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PetVaccine> vaccines = new ArrayList<>();

    protected Pet() {
    }

    public Pet(User user, String name, Integer ageValue, AgeUnit ageUnit,
            Species species, Integer breedId, String cardCode, String photoUrl) {
        this.user = user;
        this.name = name;
        this.ageValue = ageValue;
        this.ageUnit = ageUnit;
        this.species = species;
        this.breedId = breedId;
        this.cardCode = cardCode;
        this.photoUrl = photoUrl;
    }

    public void replaceOwners(List<String> names) {
        owners.clear();
        names.forEach(ownerName -> owners.add(new PetOwner(this, ownerName)));
    }

    public void replaceVaccines(List<Vaccine> items) {
        vaccines.clear();
        items.forEach(vaccine -> vaccines.add(new PetVaccine(this, vaccine)));
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public void setCardFields(List<String> fields) {
        cardFields.clear();
        cardFields.addAll(fields);
    }

    public void update(String name, Integer ageValue, AgeUnit ageUnit, Integer breedId, List<String> fields) {
        if (name != null) {
            this.name = name;
        }
        if (ageValue != null) {
            this.ageValue = ageValue;
        }
        if (ageUnit != null) {
            this.ageUnit = ageUnit;
        }
        if (breedId != null) {
            this.breedId = breedId;
        }
        if (fields != null) {
            setCardFields(fields);
        }
    }

    public UUID getId() { return id; }
    public User getUser() { return user; }
    public String getName() { return name; }
    public Integer getAgeValue() { return ageValue; }
    public AgeUnit getAgeUnit() { return ageUnit; }
    public Species getSpecies() { return species; }
    public Integer getBreedId() { return breedId; }
    public String getCardCode() { return cardCode; }
    public String getPhotoUrl() { return photoUrl; }
    public Instant getCreatedAt() { return createdAt; }
    public List<String> getCardFields() { return cardFields; }
    public List<PetOwner> getOwners() { return owners; }
    public List<PetVaccine> getVaccines() { return vaccines; }
}
