package com.garage.repo;

import com.garage.domain.ServiceReminder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceReminderRepository extends JpaRepository<ServiceReminder, Long> {
    List<ServiceReminder> findByCarIdAndCompletedIsFalseOrderByDueOnAscDueAtMilesAsc(Long carId);

    List<ServiceReminder> findByCarIdOrderByCompletedAscDueOnAscDueAtMilesAsc(Long carId);
}
