using System.Text.Json.Serialization;
using DevFlow.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddControllers()
    .AddJsonOptions(opts =>
    {
        opts.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddSingleton<IBoardStore, InMemoryBoardStore>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
        policy
            .WithOrigins("http://localhost:5173", "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

app.UseCors("FrontendPolicy");
app.MapControllers();
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy", service = "devflow-api" }));

app.Run();

public partial class Program { }
