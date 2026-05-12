package com.garage.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class Dtos {

    private Dtos() {
    }

    public record CarCreateRequest(
            @NotBlank @Size(max = 120) String label,
            @NotBlank @Size(max = 80) String make,
            @NotBlank @Size(max = 80) String model,
            Integer year,
            @Size(max = 32) String vinSuffix,
            Integer odometerMiles
    ) {
    }

    public record CarUpdateRequest(
            @NotBlank @Size(max = 120) String label,
            @NotBlank @Size(max = 80) String make,
            @NotBlank @Size(max = 80) String model,
            Integer year,
            @Size(max = 32) String vinSuffix,
            Integer odometerMiles
    ) {
    }

    public record CarResponse(
            Long id,
            String label,
            String make,
            String model,
            Integer year,
            String vinSuffix,
            Integer odometerMiles,
            String createdAt
    ) {
    }

    public record MaintenanceRequest(
            @NotNull LocalDate performedOn,
            @NotBlank @Size(max = 160) String summary,
            @Size(max = 2000) String notes,
            @Positive Integer mileage,
            BigDecimal costUsd
    ) {
    }

    public record MaintenanceResponse(
            Long id,
            LocalDate performedOn,
            String summary,
            String notes,
            Integer mileage,
            BigDecimal costUsd
    ) {
    }

    public record RepairRequest(
            @NotNull LocalDate repairedOn,
            @NotBlank @Size(max = 200) String title,
            @Size(max = 4000) String details,
            @Size(max = 160) String shop,
            @Positive Integer mileage,
            BigDecimal costUsd
    ) {
    }

    public record RepairResponse(
            Long id,
            LocalDate repairedOn,
            String title,
            String details,
            String shop,
            Integer mileage,
            BigDecimal costUsd
    ) {
    }

    public record ObdCodeRequest(
            @NotBlank @Size(max = 16) String code,
            @Size(max = 2000) String description,
            boolean cleared
    ) {
    }

    public record ObdCodeResponse(
            Long id,
            String code,
            String description,
            boolean cleared,
            String loggedAt
    ) {
    }

    public record ObdPatchRequest(Boolean cleared) {
    }

    public record FuelRequest(
            @NotNull LocalDate filledOn,
            @NotNull @Positive BigDecimal gallons,
            @NotNull @Positive BigDecimal pricePerGallonUsd,
            @NotNull @Positive Integer odometerMiles,
            @Size(max = 120) String station
    ) {
    }

    public record FuelResponse(
            Long id,
            LocalDate filledOn,
            BigDecimal gallons,
            BigDecimal pricePerGallonUsd,
            Integer odometerMiles,
            String station,
            BigDecimal totalUsd
    ) {
    }

    public record ReminderRequest(
            @NotBlank @Size(max = 160) String task,
            LocalDate dueOn,
            @Positive Integer dueAtMiles,
            @Size(max = 1000) String notes
    ) {
    }

    public record ReminderResponse(
            Long id,
            String task,
            LocalDate dueOn,
            Integer dueAtMiles,
            boolean completed,
            String notes
    ) {
    }

    public record DashboardCarRow(
            Long id,
            String label,
            String make,
            String model,
            int openReminders,
            int activeObdCodes,
            BigDecimal estMpgLastFill
    ) {
    }

    public record DashboardResponse(int carCount, java.util.List<DashboardCarRow> cars) {
    }
}
