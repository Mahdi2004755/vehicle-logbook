package com.garage.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "service_reminders")
@Getter
@Setter
public class ServiceReminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id")
    private Car car;

    @Column(nullable = false, length = 160)
    private String task;

    private LocalDate dueOn;

    private Integer dueAtMiles;

    @Column(nullable = false)
    private boolean completed = false;

    @Column(length = 1000)
    private String notes;
}
