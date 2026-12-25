namespace Hmemr.Core.Models;

public class Doctor : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string? UserId { get; set; }
    public string? DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public string Specialization { get; set; } = string.Empty;
    public string Qualification { get; set; } = string.Empty;
    public decimal ConsultationFee { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string AvailableDays { get; set; } = "Mon - Sat";
    public string OpdTiming { get; set; } = "09:00 AM - 05:00 PM";
}
