package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars/{carId}/repairs")
public class RepairController {

    private final GarageService garage;

    public RepairController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public List<Dtos.RepairResponse> list(@PathVariable Long carId) {
        return garage.listRepairs(carId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.RepairResponse create(@PathVariable Long carId, @Valid @RequestBody Dtos.RepairRequest body) {
        return garage.addRepair(carId, body);
    }

    @DeleteMapping("/{repairId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long carId, @PathVariable Long repairId) {
        garage.deleteRepair(carId, repairId);
    }
}
