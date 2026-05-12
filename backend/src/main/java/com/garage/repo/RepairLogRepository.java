package com.garage.repo;

import com.garage.domain.RepairLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairLogRepository extends JpaRepository<RepairLog, Long> {
    List<RepairLog> findByCarIdOrderByRepairedOnDesc(Long carId);
}
