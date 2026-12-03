using ImageGallery.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace ImageGallery.Api.Data;

public class GalleryDbContext : DbContext
{
    public GalleryDbContext(DbContextOptions<GalleryDbContext> options) : base(options)
    {
    }

    public DbSet<Album> Albums => Set<Album>();

    public DbSet<GalleryImage> Images => Set<GalleryImage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Album>(entity =>
        {
            entity.Property(a => a.Name).IsRequired().HasMaxLength(100).UseCollation("NOCASE");
            entity.Property(a => a.Description).HasMaxLength(300);
            entity.HasIndex(a => a.Name).IsUnique();
        });

        modelBuilder.Entity<GalleryImage>(entity =>
        {
            entity.Property(i => i.Title).IsRequired().HasMaxLength(150);
            entity.Property(i => i.Description).HasMaxLength(500);
            entity.Property(i => i.OriginalFileName).IsRequired().HasMaxLength(260);
            entity.Property(i => i.StorageKey).IsRequired().HasMaxLength(300);
            entity.Property(i => i.Url).IsRequired().HasMaxLength(1000);
            entity.Property(i => i.ContentType).IsRequired().HasMaxLength(100);
            entity.HasIndex(i => i.StorageKey).IsUnique();
            entity.HasIndex(i => i.AlbumId);
            entity.HasIndex(i => i.Title);
            entity.HasOne(i => i.Album)
                .WithMany(a => a.Images)
                .HasForeignKey(i => i.AlbumId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
