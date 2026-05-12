package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars/{carId}/maintenance")
public class MaintenanceController {

    private final GarageService garage;

    public MaintenanceController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public List<Dtos.MaintenanceResponse> list(@PathVariable Long carId) {
        return garage.listMaintenance(carId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.MaintenanceResponse create(@PathVariable Long carId, @Valid @RequestBody Dtos.MaintenanceRequest body) {
        return garage.addMaintenance(carId, body);
    }

    @DeleteMapping("/{recordId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long carId, @PathVariable Long recordId) {
        garage.deleteMaintenance(carId, recordId);
    }
}
