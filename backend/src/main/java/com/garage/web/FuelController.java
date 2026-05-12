package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars/{carId}/fuel")
public class FuelController {

    private final GarageService garage;

    public FuelController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public List<Dtos.FuelResponse> list(@PathVariable Long carId) {
        return garage.listFuel(carId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.FuelResponse create(@PathVariable Long carId, @Valid @RequestBody Dtos.FuelRequest body) {
        return garage.addFuel(carId, body);
    }

    @DeleteMapping("/{fuelId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long carId, @PathVariable Long fuelId) {
        garage.deleteFuel(carId, fuelId);
    }
}
