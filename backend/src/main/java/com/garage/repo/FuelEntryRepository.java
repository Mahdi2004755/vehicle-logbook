package com.garage.repo;

import com.garage.domain.FuelEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FuelEntryRepository extends JpaRepository<FuelEntry, Long> {
    List<FuelEntry> findByCarIdOrderByFilledOnDescOdometerMilesDesc(Long carId);
}
