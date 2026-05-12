package com.garage.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "fuel_entries")
@Getter
@Setter
public class FuelEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id")
    private Car car;

    @Column(nullable = false)
    private LocalDate filledOn;

    @Column(nullable = false, precision = 8, scale = 3)
    private BigDecimal gallons;

    @Column(nullable = false, precision = 8, scale = 3)
    private BigDecimal pricePerGallonUsd;

    @Column(nullable = false)
    private Integer odometerMiles;

    @Column(length = 120)
    private String station;
}
