package com.garage.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "repair_logs")
@Getter
@Setter
public class RepairLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id")
    private Car car;

    @Column(nullable = false)
    private LocalDate repairedOn;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 4000)
    private String details;

    @Column(length = 160)
    private String shop;

    private Integer mileage;

    @Column(precision = 10, scale = 2)
    private BigDecimal costUsd;
}
