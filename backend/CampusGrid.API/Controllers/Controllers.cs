using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using CampusGrid.Core.Interfaces;
using CampusGrid.API.Hubs;

namespace CampusGrid.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BuildingsController : ControllerBase
{
    private readonly IBuildingService _service;
    private readonly IHubContext<CampusHub> _hub;

    public BuildingsController(IBuildingService service, IHubContext<CampusHub> hub)
    {
        _service = service;
        _hub = hub;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllBuildingsAsync());

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary() => Ok(await _service.GetCampusSummaryAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var b = await _service.GetBuildingAsync(id);
        return b is null ? NotFound() : Ok(b);
    }

    [HttpGet("{id}/readings")]
    public async Task<IActionResult> GetReadings(int id, [FromQuery] int limit = 50) =>
        Ok(await _service.GetReadingsAsync(id, limit));

    [HttpPost("{id}/readings")]
    public async Task<IActionResult> PostReading(int id, [FromBody] ReadingDto dto)
    {
        var reading = await _service.AddReadingAndCheckThresholdsAsync(id, dto.Metric, dto.Value, dto.Unit);

        await _hub.Clients.All.SendAsync("ReceiveReading", new
        {
            buildingId = id,
            metric = dto.Metric,
            value = dto.Value,
            unit = dto.Unit,
            timestamp = reading.Timestamp
        });

        return Ok(reading);
    }
}

[ApiController]
[Route("api/[controller]")]
public class AlertsController : ControllerBase
{
    private readonly IAlertService _service;
    private readonly IHubContext<CampusHub> _hub;

    public AlertsController(IAlertService service, IHubContext<CampusHub> hub)
    {
        _service = service;
        _hub = hub;
    }

    [HttpGet("active")]
    public async Task<IActionResult> GetActive() => Ok(await _service.GetActiveAlertsAsync());

    [HttpPost("{id}/resolve")]
    public async Task<IActionResult> Resolve(int id)
    {
        await _service.ResolveAlertAsync(id);
        await _hub.Clients.All.SendAsync("AlertResolved", id);
        return NoContent();
    }
}

[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IReportsService _reportsService;
    public ReportsController(IReportsService reportsService) => _reportsService = reportsService;

    [HttpPost("daily")]
    public async Task<IActionResult> GenerateDaily([FromQuery] DateTime? date)
    {
        var path = await _reportsService.GenerateDailyReportAsync(date ?? DateTime.Today);
        return Ok(new { filePath = path });
    }

    [HttpPost("building/{id}")]
    public async Task<IActionResult> GenerateBuilding(int id)
    {
        var path = await _reportsService.GenerateBuildingReportAsync(id);
        return Ok(new { filePath = path });
    }
}

public record ReadingDto(string Metric, double Value, string Unit);
