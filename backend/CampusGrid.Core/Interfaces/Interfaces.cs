using CampusGrid.Core.Entities;

namespace CampusGrid.Core.Interfaces;

public interface IBuildingRepository
{
    Task<IEnumerable<Building>> GetAllAsync();
    Task<Building?> GetByIdAsync(int id);
    Task<Building> AddAsync(Building building);
    Task UpdateAsync(Building building);
    Task<IEnumerable<SensorReading>> GetReadingsAsync(int buildingId, int limit = 50);
    Task AddReadingAsync(SensorReading reading);
}

public interface IAlertRepository
{
    Task<IEnumerable<Alert>> GetActiveAlertsAsync();
    Task<IEnumerable<Alert>> GetAllAsync(int page = 1, int pageSize = 20);
    Task<Alert> AddAsync(Alert alert);
    Task ResolveAsync(int alertId);
}

public interface IBuildingService
{
    Task<IEnumerable<Building>> GetAllBuildingsAsync();
    Task<Building?> GetBuildingAsync(int id);
    Task<SensorReading> AddReadingAndCheckThresholdsAsync(int buildingId, string metric, double value, string unit);
    Task<IEnumerable<SensorReading>> GetReadingsAsync(int buildingId, int limit = 50);
    Task<CampusSummary> GetCampusSummaryAsync();
}

public interface IAlertService
{
    Task<IEnumerable<Alert>> GetActiveAlertsAsync();
    Task<Alert> CreateAlertAsync(int buildingId, string severity, string message, bool isMLGenerated = false);
    Task ResolveAlertAsync(int alertId);
}

public interface IMLService
{
    Task<AnomalyResult> DetectAnomalyAsync(int buildingId, List<double> recentValues, string metric);
}

public interface IReportsService
{
    Task<string> GenerateDailyReportAsync(DateTime date);
    Task<string> GenerateBuildingReportAsync(int buildingId);
}

public record AnomalyResult(bool IsAnomaly, double AnomalyScore, string Message);

public record CampusSummary(
    int TotalBuildings,
    int NormalCount,
    int WarningCount,
    int CriticalCount,
    double TotalEnergyKWh,
    double TotalSolarKWh,
    int ActiveAlerts
);
