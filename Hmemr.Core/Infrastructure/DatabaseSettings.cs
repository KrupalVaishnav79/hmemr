namespace Hmemr.Core.Infrastructure;

public class DatabaseSettings
{
    public string Provider { get; set; } = "MongoDB"; // MongoDB | MySQL | MSSQL
    public string MongoDbConnectionString { get; set; } = "mongodb://localhost:27017";
    public string MongoDbDatabaseName { get; set; } = "HmemrDb";
    public string MsSqlConnectionString { get; set; } = string.Empty;
    public string MySqlConnectionString { get; set; } = string.Empty;
}
