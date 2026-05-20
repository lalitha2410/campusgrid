using Microsoft.EntityFrameworkCore;
using CampusGrid.Core.Entities;

namespace CampusGrid.Infrastructure.Data;

public class CampusGridDbContext : DbContext
{
    public CampusGridDbContext(DbContextOptions<CampusGridDbContext> options) : base(options) { }

    public DbSet<Building> Buildings => Set<Building>();
    public DbSet<SensorReading> SensorReadings => Set<SensorReading>();
    public DbSet<Alert> Alerts => Set<Alert>();
    public DbSet<ReportRecord> ReportRecords => Set<ReportRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Building>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(100);
            e.Property(x => x.Code).IsRequired().HasMaxLength(20);
            e.Property(x => x.Type).IsRequired().HasMaxLength(50);
            e.Property(x => x.Status).HasMaxLength(20).HasDefaultValue("Normal");
        });
        modelBuilder.Entity<SensorReading>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Building).WithMany(x => x.SensorReadings)
             .HasForeignKey(x => x.BuildingId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(x => new { x.BuildingId, x.Timestamp });
        });
        modelBuilder.Entity<Alert>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Building).WithMany(x => x.Alerts)
             .HasForeignKey(x => x.BuildingId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(x => x.IsResolved);
        });
    }
}

public static class DbSeeder
{
    public static void Seed(CampusGridDbContext db)
    {
        if (db.Buildings.Any()) return;

        db.Buildings.AddRange(new List<Building>
        {
            new() { Name = "Academic Block 1 (+ Library)", Code = "AB-1",  Type = "Academic",        FloorCount = 6, AreaSqM = 12000, HasSolar = true,  Status = "Normal"   },
            new() { Name = "Academic Block 2",             Code = "AB-2",  Type = "Academic",        FloorCount = 6, AreaSqM = 11500, HasSolar = true,  Status = "Normal"   },
            new() { Name = "Central Block",                Code = "CB",    Type = "Admin",           FloorCount = 4, AreaSqM = 5000,  HasSolar = false, Status = "Normal"   },
            new() { Name = "SAC — Games & Gym",            Code = "SAC",   Type = "Sports & Games",  FloorCount = 2, AreaSqM = 6000,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Rock Plaza",                   Code = "ROCK",  Type = "Recreation",      FloorCount = 1, AreaSqM = 2000,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Food Street",                  Code = "FS",    Type = "Food & Beverage", FloorCount = 1, AreaSqM = 1800,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Ladies Hostel 1",              Code = "LH-1",  Type = "Residential",     FloorCount = 5, AreaSqM = 6000,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Ladies Hostel 2",              Code = "LH-2",  Type = "Residential",     FloorCount = 5, AreaSqM = 6000,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Ladies Hostel 3",              Code = "LH-3",  Type = "Residential",     FloorCount = 5, AreaSqM = 6000,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Men's Hostel 1",               Code = "MH-1",  Type = "Residential",     FloorCount = 5, AreaSqM = 5800,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Men's Hostel 2",               Code = "MH-2",  Type = "Residential",     FloorCount = 5, AreaSqM = 5800,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Men's Hostel 3",               Code = "MH-3",  Type = "Residential",     FloorCount = 5, AreaSqM = 5800,  HasSolar = false, Status = "Warning"  },
            new() { Name = "Men's Hostel 4",               Code = "MH-4",  Type = "Residential",     FloorCount = 5, AreaSqM = 5800,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Men's Hostel 5",               Code = "MH-5",  Type = "Residential",     FloorCount = 5, AreaSqM = 5800,  HasSolar = false, Status = "Normal"   },
            new() { Name = "Men's Hostel 6",               Code = "MH-6",  Type = "Residential",     FloorCount = 5, AreaSqM = 5800,  HasSolar = false, Status = "Critical" },
        });

        db.SaveChanges();
    }
}
