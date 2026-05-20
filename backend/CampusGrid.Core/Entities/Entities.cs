namespace CampusGrid.Core.Entities;

public class Building
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // Academic, Lab, Admin, Residential, Sports
    public int FloorCount { get; set; }
    public double AreaSqM { get; set; }
    public bool HasSolar { get; set; }
    public string Status { get; set; } = "Normal"; // Normal, Warning, Critical
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    public ICollection<SensorReading> SensorReadings { get; set; } = new List<SensorReading>();
    public ICollection<Alert> Alerts { get; set; } = new List<Alert>();
}

public class SensorReading
{
    public int Id { get; set; }
    public int BuildingId { get; set; }
    public Building Building { get; set; } = null!;
    public string Metric { get; set; } = string.Empty;
    // EnergyKWh, HVACLoad, Temperature, Humidity, CO2ppm, SolarGenKWh, OccupancyPct
    public double Value { get; set; }
    public string Unit { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

public class Alert
{
    public int Id { get; set; }
    public int BuildingId { get; set; }
    public Building Building { get; set; } = null!;
    public string Severity { get; set; } = "Info"; // Info, Warning, Critical
    public string Message { get; set; } = string.Empty;
    public bool IsResolved { get; set; } = false;
    public bool IsMLGenerated { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }
}

public class ReportRecord
{
    public int Id { get; set; }
    public string ReportType { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
    public string GeneratedBy { get; set; } = "System";
}
