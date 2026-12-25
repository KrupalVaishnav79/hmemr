namespace Hmemr.Core.Models;

public class WardBed : BaseEntity
{
    public string WardName { get; set; } = "General Ward"; // General Ward, Semi-Private, Private Room, ICU
    public string BedCode { get; set; } = string.Empty;    // e.g., GEN-01
    public decimal DailyRate { get; set; }
    public bool IsOccupied { get; set; }
    public string? CurrentAdmissionId { get; set; }
}
