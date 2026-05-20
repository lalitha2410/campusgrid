using Microsoft.EntityFrameworkCore;
using CampusGrid.Core.Entities;
using CampusGrid.Core.Interfaces;
using CampusGrid.Infrastructure.Data;

namespace CampusGrid.Infrastructure.Repositories;

public class BuildingRepository : IBuildingRepository
{
    private readonly CampusGridDbContext _db;
    public BuildingRepository(CampusGridDbContext db) => _db = db;

    public async Task<IEnumerable<Building>> GetAllAsync() =>
        await _db.Buildings.Include(b => b.Alerts.Where(a => !a.IsResolved)).ToListAsync();

    public async Task<Building?> GetByIdAsync(int id) =>
        await _db.Buildings
            .Include(b => b.SensorReadings.OrderByDescending(r => r.Timestamp).Take(10))
            .Include(b => b.Alerts.Where(a => !a.IsResolved))
            .FirstOrDefaultAsync(b => b.Id == id);

    public async Task<Building> AddAsync(Building building)
    {
        _db.Buildings.Add(building);
        await _db.SaveChangesAsync();
        return building;
    }

    public async Task UpdateAsync(Building building)
    {
        _db.Buildings.Update(building);
        await _db.SaveChangesAsync();
    }

    public async Task<IEnumerable<SensorReading>> GetReadingsAsync(int buildingId, int limit = 50) =>
        await _db.SensorReadings
            .Where(r => r.BuildingId == buildingId)
            .OrderByDescending(r => r.Timestamp)
            .Take(limit)
            .ToListAsync();

    public async Task AddReadingAsync(SensorReading reading)
    {
        _db.SensorReadings.Add(reading);
        await _db.SaveChangesAsync();
    }
}

public class AlertRepository : IAlertRepository
{
    private readonly CampusGridDbContext _db;
    public AlertRepository(CampusGridDbContext db) => _db = db;

    public async Task<IEnumerable<Alert>> GetActiveAlertsAsync() =>
        await _db.Alerts.Include(a => a.Building)
            .Where(a => !a.IsResolved)
            .OrderByDescending(a => a.CreatedAt).ToListAsync();

    public async Task<IEnumerable<Alert>> GetAllAsync(int page = 1, int pageSize = 20) =>
        await _db.Alerts.Include(a => a.Building)
            .OrderByDescending(a => a.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

    public async Task<Alert> AddAsync(Alert alert)
    {
        _db.Alerts.Add(alert);
        await _db.SaveChangesAsync();
        return alert;
    }

    public async Task ResolveAsync(int alertId)
    {
        var alert = await _db.Alerts.FindAsync(alertId);
        if (alert != null) { alert.IsResolved = true; alert.ResolvedAt = DateTime.UtcNow; await _db.SaveChangesAsync(); }
    }
}
