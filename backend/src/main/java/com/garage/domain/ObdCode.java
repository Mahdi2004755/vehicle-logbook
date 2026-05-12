package com.garage.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "obd_codes")
@Getter
@Setter
public class ObdCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "car_id")
    private Car car;

    @Column(nullable = false, length = 16)
    private String code;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private boolean cleared = false;

    @Column(nullable = false)
    private Instant loggedAt = Instant.now();
}
