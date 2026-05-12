package com.garage.web;

import com.garage.service.GarageService;
import com.garage.web.dto.Dtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars/{carId}/reminders")
public class ReminderController {

    private final GarageService garage;

    public ReminderController(GarageService garage) {
        this.garage = garage;
    }

    @GetMapping
    public List<Dtos.ReminderResponse> list(
            @PathVariable Long carId,
            @RequestParam(name = "openOnly", defaultValue = "false") boolean openOnly
    ) {
        return garage.listReminders(carId, openOnly);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Dtos.ReminderResponse create(@PathVariable Long carId, @Valid @RequestBody Dtos.ReminderRequest body) {
        return garage.addReminder(carId, body);
    }

    @PatchMapping("/{reminderId}/complete")
    public Dtos.ReminderResponse complete(
            @PathVariable Long carId,
            @PathVariable Long reminderId,
            @RequestParam boolean value
    ) {
        return garage.completeReminder(carId, reminderId, value);
    }

    @DeleteMapping("/{reminderId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long carId, @PathVariable Long reminderId) {
        garage.deleteReminder(carId, reminderId);
    }
}
