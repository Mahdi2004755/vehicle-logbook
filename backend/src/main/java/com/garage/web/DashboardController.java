package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final GarageService garage;

    public DashboardController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public Dtos.DashboardResponse summary() {
        return garage.dashboard();
    }
}
