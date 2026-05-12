package com.garage.service;

import com.garage.domain.*;
import com.garage.repo.*;
import com.garage.web.dto.Dtos;
import com.garage.web.error.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

@Service
public class GarageService {

    private static final DateTimeFormatter ISO_INSTANT_FMT = DateTimeFormatter.ISO_INSTANT;

    private final CarRepository cars;
    private final MaintenanceRecordRepository maintenance;
    private final RepairLogRepository repairs;
    private final ObdCodeRepository obd;
    private final FuelEntryRepository fuel;
    private final ServiceReminderRepository reminders;

    public GarageService(
            CarRepository cars,
            MaintenanceRecordRepository maintenance,
            RepairLogRepository repairs,
            ObdCodeRepository obd,
            FuelEntryRepository fuel,
            ServiceReminderRepository reminders
    ) {
        this.cars = cars;
        this.maintenance = maintenance;
        this.repairs = repairs;
        this.obd = obd;
        this.fuel = fuel;
        this.reminders = reminders;
    }

    @Transactional(readOnly = true)
    public Dtos.DashboardResponse dashboard() {
        List<Car> all = cars.findAll();
        List<Dtos.DashboardCarRow> rows = all.stream().map(car -> {
            int openRem = (int) reminders.findByCarIdAndCompletedIsFalseOrderByDueOnAscDueAtMilesAsc(car.getId()).size();
            int activeObd = (int) obd.findByCarIdOrderByLoggedAtDesc(car.getId()).stream().filter(c -> !c.isCleared()).count();
            BigDecimal mpg = estimateLastFillMpg(car.getId());
            return new Dtos.DashboardCarRow(
                    car.getId(),
                    car.getLabel(),
                    car.getMake(),
                    car.getModel(),
                    openRem,
                    activeObd,
                    mpg
            );
        }).toList();
        return new Dtos.DashboardResponse(all.size(), rows);
    }

    private BigDecimal estimateLastFillMpg(Long carId) {
        List<FuelEntry> entries = fuel.findByCarIdOrderByFilledOnDescOdometerMilesDesc(carId);
        if (entries.size() < 2) {
            return null;
        }
        FuelEntry newest = entries.get(0);
        FuelEntry older = entries.get(1);
        int miles = newest.getOdometerMiles() - older.getOdometerMiles();
        if (miles <= 0 || newest.getGallons().signum() <= 0) {
            return null;
        }
        return BigDecimal.valueOf(miles).divide(newest.getGallons(), 1, RoundingMode.HALF_UP);
    }

    @Transactional(readOnly = true)
    public List<Dtos.CarResponse> listCars() {
        return cars.findAll().stream().sorted(Comparator.comparing(Car::getLabel, String.CASE_INSENSITIVE_ORDER))
                .map(this::toCar).toList();
    }

    @Transactional(readOnly = true)
    public Dtos.CarResponse getCar(Long id) {
        return toCar(requireCar(id));
    }

    @Transactional
    public Dtos.CarResponse createCar(Dtos.CarCreateRequest req) {
        Car c = new Car();
        apply(c, req.label(), req.make(), req.model(), req.year(), req.vinSuffix(), req.odometerMiles());
        c.setCreatedAt(Instant.now());
        return toCar(cars.save(c));
    }

    @Transactional
    public Dtos.CarResponse updateCar(Long id, Dtos.CarUpdateRequest req) {
        Car c = requireCar(id);
        apply(c, req.label(), req.make(), req.model(), req.year(), req.vinSuffix(), req.odometerMiles());
        return toCar(cars.save(c));
    }

    @Transactional
    public void deleteCar(Long id) {
        Car c = requireCar(id);
        cars.delete(c);
    }

    @Transactional(readOnly = true)
    public List<Dtos.MaintenanceResponse> listMaintenance(Long carId) {
        requireCar(carId);
        return maintenance.findByCarIdOrderByPerformedOnDesc(carId).stream().map(this::toMaint).toList();
    }

    @Transactional
    public Dtos.MaintenanceResponse addMaintenance(Long carId, Dtos.MaintenanceRequest req) {
        Car car = requireCar(carId);
        MaintenanceRecord m = new MaintenanceRecord();
        m.setCar(car);
        m.setPerformedOn(req.performedOn());
        m.setSummary(req.summary());
        m.setNotes(req.notes());
        m.setMileage(req.mileage());
        m.setCostUsd(req.costUsd());
        return toMaint(maintenance.save(m));
    }

    @Transactional
    public void deleteMaintenance(Long carId, Long recordId) {
        requireCar(carId);
        MaintenanceRecord m = maintenance.findById(recordId).orElseThrow(() -> new NotFoundException("Maintenance not found"));
        if (!m.getCar().getId().equals(carId)) {
            throw new NotFoundException("Maintenance not found");
        }
        maintenance.delete(m);
    }

    @Transactional(readOnly = true)
    public List<Dtos.RepairResponse> listRepairs(Long carId) {
        requireCar(carId);
        return repairs.findByCarIdOrderByRepairedOnDesc(carId).stream().map(this::toRepair).toList();
    }

    @Transactional
    public Dtos.RepairResponse addRepair(Long carId, Dtos.RepairRequest req) {
        Car car = requireCar(carId);
        RepairLog r = new RepairLog();
        r.setCar(car);
        r.setRepairedOn(req.repairedOn());
        r.setTitle(req.title());
        r.setDetails(req.details());
        r.setShop(req.shop());
        r.setMileage(req.mileage());
        r.setCostUsd(req.costUsd());
        return toRepair(repairs.save(r));
    }

    @Transactional
    public void deleteRepair(Long carId, Long repairId) {
        requireCar(carId);
        RepairLog r = repairs.findById(repairId).orElseThrow(() -> new NotFoundException("Repair not found"));
        if (!r.getCar().getId().equals(carId)) {
            throw new NotFoundException("Repair not found");
        }
        repairs.delete(r);
    }

    @Transactional(readOnly = true)
    public List<Dtos.ObdCodeResponse> listObd(Long carId) {
        requireCar(carId);
        return obd.findByCarIdOrderByLoggedAtDesc(carId).stream().map(this::toObd).toList();
    }

    @Transactional
    public Dtos.ObdCodeResponse addObd(Long carId, Dtos.ObdCodeRequest req) {
        Car car = requireCar(carId);
        ObdCode o = new ObdCode();
        o.setCar(car);
        o.setCode(req.code().trim().toUpperCase());
        o.setDescription(req.description());
        o.setCleared(req.cleared());
        o.setLoggedAt(Instant.now());
        return toObd(obd.save(o));
    }

    @Transactional
    public Dtos.ObdCodeResponse patchObd(Long carId, Long codeId, Dtos.ObdPatchRequest req) {
        requireCar(carId);
        ObdCode o = obd.findById(codeId).orElseThrow(() -> new NotFoundException("OBD entry not found"));
        if (!o.getCar().getId().equals(carId)) {
            throw new NotFoundException("OBD entry not found");
        }
        if (req.cleared() != null) {
            o.setCleared(req.cleared());
        }
        return toObd(obd.save(o));
    }

    @Transactional
    public void deleteObd(Long carId, Long codeId) {
        requireCar(carId);
        ObdCode o = obd.findById(codeId).orElseThrow(() -> new NotFoundException("OBD entry not found"));
        if (!o.getCar().getId().equals(carId)) {
            throw new NotFoundException("OBD entry not found");
        }
        obd.delete(o);
    }

    @Transactional(readOnly = true)
    public List<Dtos.FuelResponse> listFuel(Long carId) {
        requireCar(carId);
        return fuel.findByCarIdOrderByFilledOnDescOdometerMilesDesc(carId).stream().map(this::toFuel).toList();
    }

    @Transactional
    public Dtos.FuelResponse addFuel(Long carId, Dtos.FuelRequest req) {
        Car car = requireCar(carId);
        FuelEntry f = new FuelEntry();
        f.setCar(car);
        f.setFilledOn(req.filledOn());
        f.setGallons(req.gallons());
        f.setPricePerGallonUsd(req.pricePerGallonUsd());
        f.setOdometerMiles(req.odometerMiles());
        f.setStation(req.station());
        return toFuel(fuel.save(f));
    }

    @Transactional
    public void deleteFuel(Long carId, Long fuelId) {
        requireCar(carId);
        FuelEntry f = fuel.findById(fuelId).orElseThrow(() -> new NotFoundException("Fuel entry not found"));
        if (!f.getCar().getId().equals(carId)) {
            throw new NotFoundException("Fuel entry not found");
        }
        fuel.delete(f);
    }

    @Transactional(readOnly = true)
    public List<Dtos.ReminderResponse> listReminders(Long carId, boolean openOnly) {
        requireCar(carId);
        List<ServiceReminder> list = openOnly
                ? reminders.findByCarIdAndCompletedIsFalseOrderByDueOnAscDueAtMilesAsc(carId)
                : reminders.findByCarIdOrderByCompletedAscDueOnAscDueAtMilesAsc(carId);
        return list.stream().map(this::toReminder).toList();
    }

    @Transactional
    public Dtos.ReminderResponse addReminder(Long carId, Dtos.ReminderRequest req) {
        if (req.dueOn() == null && req.dueAtMiles() == null) {
            throw new IllegalArgumentException("Set a due date or odometer target (or both).");
        }
        Car car = requireCar(carId);
        ServiceReminder r = new ServiceReminder();
        r.setCar(car);
        r.setTask(req.task());
        r.setDueOn(req.dueOn());
        r.setDueAtMiles(req.dueAtMiles());
        r.setNotes(req.notes());
        r.setCompleted(false);
        return toReminder(reminders.save(r));
    }

    @Transactional
    public Dtos.ReminderResponse completeReminder(Long carId, Long reminderId, boolean completed) {
        requireCar(carId);
        ServiceReminder r = reminders.findById(reminderId).orElseThrow(() -> new NotFoundException("Reminder not found"));
        if (!r.getCar().getId().equals(carId)) {
            throw new NotFoundException("Reminder not found");
        }
        r.setCompleted(completed);
        return toReminder(reminders.save(r));
    }

    @Transactional
    public void deleteReminder(Long carId, Long reminderId) {
        requireCar(carId);
        ServiceReminder r = reminders.findById(reminderId).orElseThrow(() -> new NotFoundException("Reminder not found"));
        if (!r.getCar().getId().equals(carId)) {
            throw new NotFoundException("Reminder not found");
        }
        reminders.delete(r);
    }

    private Car requireCar(Long id) {
        return cars.findById(id).orElseThrow(() -> new NotFoundException("Car not found"));
    }

    private void apply(Car c, String label, String make, String model, Integer year, String vinSuffix, Integer odometer) {
        c.setLabel(label.trim());
        c.setMake(make.trim());
        c.setModel(model.trim());
        c.setYear(year);
        c.setVinSuffix(vinSuffix == null ? null : vinSuffix.trim());
        c.setOdometerMiles(odometer);
    }

    private Dtos.CarResponse toCar(Car c) {
        return new Dtos.CarResponse(
                c.getId(),
                c.getLabel(),
                c.getMake(),
                c.getModel(),
                c.getYear(),
                c.getVinSuffix(),
                c.getOdometerMiles(),
                ISO_INSTANT_FMT.format(c.getCreatedAt().atOffset(ZoneOffset.UTC))
        );
    }

    private Dtos.MaintenanceResponse toMaint(MaintenanceRecord m) {
        return new Dtos.MaintenanceResponse(
                m.getId(),
                m.getPerformedOn(),
                m.getSummary(),
                m.getNotes(),
                m.getMileage(),
                m.getCostUsd()
        );
    }

    private Dtos.RepairResponse toRepair(RepairLog r) {
        return new Dtos.RepairResponse(
                r.getId(),
                r.getRepairedOn(),
                r.getTitle(),
                r.getDetails(),
                r.getShop(),
                r.getMileage(),
                r.getCostUsd()
        );
    }

    private Dtos.ObdCodeResponse toObd(ObdCode o) {
        return new Dtos.ObdCodeResponse(
                o.getId(),
                o.getCode(),
                o.getDescription(),
                o.isCleared(),
                ISO_INSTANT_FMT.format(o.getLoggedAt().atOffset(ZoneOffset.UTC))
        );
    }

    private Dtos.FuelResponse toFuel(FuelEntry f) {
        BigDecimal total = null;
        if (f.getGallons() != null && f.getPricePerGallonUsd() != null) {
            total = f.getGallons().multiply(f.getPricePerGallonUsd()).setScale(2, RoundingMode.HALF_UP);
        }
        return new Dtos.FuelResponse(
                f.getId(),
                f.getFilledOn(),
                f.getGallons(),
                f.getPricePerGallonUsd(),
                f.getOdometerMiles(),
                f.getStation(),
                total
        );
    }

    private Dtos.ReminderResponse toReminder(ServiceReminder r) {
        return new Dtos.ReminderResponse(
                r.getId(),
                r.getTask(),
                r.getDueOn(),
                r.getDueAtMiles(),
                r.isCompleted(),
                r.getNotes()
        );
    }
}
