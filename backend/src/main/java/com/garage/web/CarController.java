package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars")
public class CarController {

    private final GarageService garage;

    public CarController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public List<Dtos.CarResponse> list() {
        return garage.listCars();
    }

    @GetMapping("/{id}")
    public Dtos.CarResponse get(@PathVariable Long id) {
        return garage.getCar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.CarResponse create(@Valid @RequestBody Dtos.CarCreateRequest body) {
        return garage.createCar(body);
    }

    @PutMapping("/{id}")
    public Dtos.CarResponse update(@PathVariable Long id, @Valid @RequestBody Dtos.CarUpdateRequest body) {
        return garage.updateCar(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        garage.deleteCar(id);
    }
}
