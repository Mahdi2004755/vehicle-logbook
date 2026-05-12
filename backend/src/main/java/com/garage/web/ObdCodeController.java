package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars/{carId}/obd-codes")
public class ObdCodeController {

    private final GarageService garage;

    public ObdCodeController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public List<Dtos.ObdCodeResponse> list(@PathVariable Long carId) {
        return garage.listObd(carId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.ObdCodeResponse create(@PathVariable Long carId, @Valid @RequestBody Dtos.ObdCodeRequest body) {
        return garage.addObd(carId, body);
    }

    @PatchMapping("/{codeId}")
    public Dtos.ObdCodeResponse patch(
            @PathVariable Long carId,
            @PathVariable Long codeId,
            @RequestBody Dtos.ObdPatchRequest body
    ) {
        return garage.patchObd(carId, codeId, body);
    }

    @DeleteMapping("/{codeId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long carId, @PathVariable Long codeId) {
        garage.deleteObd(carId, codeId);
    }
}
