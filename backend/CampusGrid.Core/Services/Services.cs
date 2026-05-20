using System.Net.Http.Json;
using CampusGrid.Core.Entities;
using CampusGrid.Core.Interfaces;

namespace CampusGrid.Core.Services;

public class BuildingService : IBuildingService
{
    private readonly IBuildingRepository _buildingRepo;
    private readonly IAlertService _alertService;
    private readonly IMLService _mlService;

    private static readonly Dictionary<string, (double Min, double Max)> Thresholds = new()
    {
        { "EnergyKWh", (0, 500) },
        { "HVACLoad", (0, 100) },
        { "Temperature", (16, 30) },
        { "Humidity", (30, 70) },
        { "CO2ppm", (400, 1000) },
        { "OccupancyPct", (0, 100) },
    };

    public BuildingService(IBuildingRepository buildingRepo, IAlertService alertService, IMLService mlService)
    {
        _buildingRepo = buildingRepo;
        _alertService = alertService;
        _mlService = mlService;
    }

    public async Task<IEnumerable<Building>> GetAllBuildingsAsync() =>
        await _buildingRepo.GetAllAsync();

    public async Task<Building?> GetBuildingAsync(int id) =>
        await _buildingRepo.GetByIdAsync(id);

    public async Task<SensorReading> AddReadingAndCheckThresholdsAsync(
        int buildingId, string metric, double value, string unit)
    {
        var reading = new SensorReading
        {
            BuildingId = buildingId,
            Metric = metric,
            Value = value,
            Unit = unit,
            Timestamp = DateTime.UtcNow
        };
        await _buildingRepo.AddReadingAsync(reading);

        // Threshold check
        if (Thresholds.TryGetValue(metric, out var t))
        {
            if (value < t.Min || value > t.Max)
            {
                var sev = (value > t.Max * 1.3 || value < t.Min * 0.7) ? "Critical" : "Warning";
                await _alertService.CreateAlertAsync(buildingId, sev,
                    $"{metric} out of range: {value}{unit} (normal: {t.Min}–{t.Max})");
            }
        }

        // ML anomaly check every 10 readings
        var recent = (await _buildingRepo.GetReadingsAsync(buildingId, 20))
            .Where(r => r.Metric == metric).Select(r => r.Value).ToList();

        if (recent.Count >= 10)
        {
            var result = await _mlService.DetectAnomalyAsync(buildingId, recent, metric);
            if (result.IsAnomaly)
                await _alertService.CreateAlertAsync(buildingId, "Warning",
                    $"ML anomaly in {metric}: {result.Message}", isMLGenerated: true);
        }

        return reading;
    }

    public async Task<IEnumerable<SensorReading>> GetReadingsAsync(int buildingId, int limit = 50) =>
        await _buildingRepo.GetReadingsAsync(buildingId, limit);

    public async Task<CampusSummary> GetCampusSummaryAsync()
    {
        var buildings = (await _buildingRepo.GetAllAsync()).ToList();
        var alerts = await _alertService.GetActiveAlertsAsync();

        // Get latest energy readings
        double totalEnergy = 0, totalSolar = 0;
        foreach (var b in buildings)
        {
            var readings = await _buildingRepo.GetReadingsAsync(b.Id, 10);
            var latest = readings.OrderByDescending(r => r.Timestamp).FirstOrDefault(r => r.Metric == "EnergyKWh");
            var solar = readings.OrderByDescending(r => r.Timestamp).FirstOrDefault(r => r.Metric == "SolarGenKWh");
            if (latest != null) totalEnergy += latest.Value;
            if (solar != null) totalSolar += solar.Value;
        }

        return new CampusSummary(
            buildings.Count,
            buildings.Count(b => b.Status == "Normal"),
            buildings.Count(b => b.Status == "Warning"),
            buildings.Count(b => b.Status == "Critical"),
            Math.Round(totalEnergy, 1),
            Math.Round(totalSolar, 1),
            alerts.Count()
        );
    }
}

public class AlertService : IAlertService
{
    private readonly IAlertRepository _alertRepo;
    public AlertService(IAlertRepository alertRepo) => _alertRepo = alertRepo;
    public async Task<IEnumerable<Alert>> GetActiveAlertsAsync() => await _alertRepo.GetActiveAlertsAsync();
    public async Task<Alert> CreateAlertAsync(int buildingId, string severity, string message, bool isMLGenerated = false)
    {
        var alert = new Alert { BuildingId = buildingId, Severity = severity, Message = message, IsMLGenerated = isMLGenerated };
        return await _alertRepo.AddAsync(alert);
    }
    public async Task ResolveAlertAsync(int alertId) => await _alertRepo.ResolveAsync(alertId);
}

public class MLServiceClient : IMLService
{
    private readonly HttpClient _http;
    public MLServiceClient(HttpClient http) => _http = http;
    public async Task<AnomalyResult> DetectAnomalyAsync(int buildingId, List<double> recentValues, string metric)
    {
        try
        {
            var res = await _http.PostAsJsonAsync("/detect", new { building_id = buildingId, values = recentValues, metric });
            if (res.IsSuccessStatusCode)
            {
                var r = await res.Content.ReadFromJsonAsync<MLResp>();
                return new AnomalyResult(r!.IsAnomaly, r.Score, r.Message);
            }
        }
        catch { }
        return new AnomalyResult(false, 0, "ML service unavailable");
    }
    private record MLResp(bool IsAnomaly, double Score, string Message);
}

public class ReportsServiceClient : IReportsService
{
    private readonly HttpClient _http;
    public ReportsServiceClient(HttpClient http) => _http = http;
    public async Task<string> GenerateDailyReportAsync(DateTime date)
    {
        var res = await _http.PostAsJsonAsync("/reports/daily", new { date });
        var r = await res.Content.ReadFromJsonAsync<ReportResp>();
        return r?.FilePath ?? "";
    }
    public async Task<string> GenerateBuildingReportAsync(int buildingId)
    {
        var res = await _http.PostAsJsonAsync("/reports/building", new { building_id = buildingId });
        var r = await res.Content.ReadFromJsonAsync<ReportResp>();
        return r?.FilePath ?? "";
    }
    private record ReportResp(string FilePath);
}