namespace Hmemr.Core.Models;

public class Appointment : BaseEntity
{
    public string AppointmentCode { get; set; } = string.Empty; // e.g., APT-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string PatientPhone { get; set; } = string.Empty;
    public string DepartmentId { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public string DoctorId { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public DateTime AppointmentDate { get; set; }
    public string TimeSlot { get; set; } = string.Empty; // e.g., 10:30 AM
    public int TokenNumber { get; set; }
    public string VisitType { get; set; } = "New Visit"; // New Visit, Follow-up, Emergency
    public string Priority { get; set; } = "Normal";     // Normal, Urgent, VIP
    public decimal ConsultationFee { get; set; }
    public string PaymentStatus { get; set; } = "Unpaid"; // Paid, Unpaid
    public string PaymentMode { get; set; } = "Cash";     // Cash, UPI, Card
    public string Status { get; set; } = "Scheduled";     // Scheduled, CheckedIn, InConsultation, Completed, Cancelled
    public string Reason { get; set; } = string.Empty;
    public string ReferredBy { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}
