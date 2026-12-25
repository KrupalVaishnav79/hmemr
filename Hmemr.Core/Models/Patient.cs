namespace Hmemr.Core.Models;

public class Patient : BaseEntity
{
    public string PatientCode { get; set; } = string.Empty; // e.g., PAT-2026-0001
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Gender { get; set; } = "Male"; // Male, Female, Other
    public DateTime? DateOfBirth { get; set; }
    public int Age { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string BloodGroup { get; set; } = string.Empty;
    public string EmergencyContactName { get; set; } = string.Empty;
    public string EmergencyContactPhone { get; set; } = string.Empty;

    public string FullName => $"{FirstName} {LastName}".Trim();
}
