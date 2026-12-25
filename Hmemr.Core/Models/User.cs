namespace Hmemr.Core.Models;

public class User : BaseEntity
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "Receptionist"; // Admin, Doctor, Receptionist, BillingStaff
    public List<string> Permissions { get; set; } = new();
    public string Phone { get; set; } = string.Empty;
    public string? DepartmentId { get; set; }
}
