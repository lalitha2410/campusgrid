using Microsoft.EntityFrameworkCore;
using CampusGrid.Infrastructure.Data;
using CampusGrid.Core.Interfaces;
using CampusGrid.Infrastructure.Repositories;
using CampusGrid.Core.Services;
using CampusGrid.API.Hubs;
using Serilog;
using Microsoft.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);

Log.Logger = new LoggerConfiguration().WriteTo.Console()
    .WriteTo.File("logs/campusgrid-.log", rollingInterval: RollingInterval.Day).CreateLogger();
builder.Host.UseSerilog();

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler =
            System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();


builder.Services.AddDbContext<CampusGridDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IBuildingRepository, BuildingRepository>();
builder.Services.AddScoped<IAlertRepository, AlertRepository>();
builder.Services.AddScoped<IBuildingService, BuildingService>();
builder.Services.AddScoped<IAlertService, AlertService>();

builder.Services.AddHttpClient<IMLService, MLServiceClient>(c =>
    c.BaseAddress = new Uri(builder.Configuration["MLService:BaseUrl"] ?? "http://localhost:8001"));
builder.Services.AddHttpClient<IReportsService, ReportsServiceClient>(c =>
    c.BaseAddress = new Uri(builder.Configuration["ReportsService:BaseUrl"] ?? "http://localhost:8002"));

builder.Services.AddCors(o => o.AddPolicy("AllowAll",
    p => p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();

// Step 1: Wait for SQL Server, then create DB manually, then seed
var connStr = builder.Configuration.GetConnectionString("DefaultConnection")!;
var masterConnStr = connStr.Replace("Database=CampusGridDB", "Database=master");

var retries = 15;
while (retries > 0)
{
    try
    {
        // Connect to master first to create the database
        using var masterConn = new SqlConnection(masterConnStr);
        masterConn.Open();
        using var cmd = masterConn.CreateCommand();
        cmd.CommandText = "IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'CampusGridDB') CREATE DATABASE CampusGridDB";
        cmd.ExecuteNonQuery();
        masterConn.Close();
        Log.Information("✅ CampusGridDB created/verified!");

        // Now create tables and seed
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<CampusGridDbContext>();
        db.Database.EnsureCreated();
        DbSeeder.Seed(db);
        Log.Information("✅ Tables created and seeded!");
        break;
    }
    catch (Exception ex)
    {
        retries--;
        Log.Warning("⏳ Waiting for SQL Server... ({R} left). {M}", retries, ex.Message);
        Thread.Sleep(5000);
    }
}

if (app.Environment.IsDevelopment()) { app.UseSwagger(); app.UseSwaggerUI(); }

app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();
app.MapHub<CampusHub>("/campushub");
app.Run();