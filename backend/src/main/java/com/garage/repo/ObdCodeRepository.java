package com.garage.repo;

import com.garage.domain.ObdCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ObdCodeRepository extends JpaRepository<ObdCode, Long> {
    List<ObdCode> findByCarIdOrderByLoggedAtDesc(Long carId);
}
