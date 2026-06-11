var builder = WebApplication.CreateBuilder(args);

builder.Services.AddHttpClient<RandomNumberApiClient>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["RandomNumberApi:BaseUrl"]!);
});

builder.Services.AddCors(options =>
    options.AddDefaultPolicy(p =>
        p.WithOrigins("http://localhost:5173")
         .AllowAnyMethod()
         .AllowAnyHeader()));

var app = builder.Build();

app.MapGet("/choices", () =>
{
    Dictionary<string, object>[] choices = [
        new() { ["id"] = 1, ["name"] = "rock" },
        new() { ["id"] = 2, ["name"] = "paper" },
        new() { ["id"] = 3, ["name"] = "scissors" },
        new() { ["id"] = 4, ["name"] = "lizard" },
        new() { ["id"] = 5, ["name"] = "spock" }
    ];
    return choices;
})
.WithName("GetPossibleChoices");

app.MapGet("/choice", (RandomNumberApiClient randomApiClient, CancellationToken cancellationToken) =>
{
    string[] choices = [
        "rock",
        "paper",
        "scissors",
        "lizard",
        "spock"
    ];

    var random = randomApiClient.GetRandomNumberAsync(cancellationToken).Result;
    var choiceIndex = (random - 1) % choices.Length;
    var choiceName = choices[choiceIndex];

    Dictionary<string, object> response = 
        new() { ["id"] = choiceIndex + 1, ["name"] = choiceName };

    return response;
})
.WithName("GetRandomChoice");

app.MapPost("/play", (Dictionary<string, int> request, RandomNumberApiClient randomApiClient, CancellationToken cancellationToken) =>
{
    var random = randomApiClient.GetRandomNumberAsync(cancellationToken).Result;

    var computerPick = (random - 1) % 5 + 1;

    int playerPick = request["player"];

    string result;
    if (playerPick == computerPick)
    {
        result = "tie";
    }
    else if ((playerPick == 1 && (computerPick == 3 || computerPick == 4)) ||
             (playerPick == 2 && (computerPick == 1 || computerPick == 5)) ||
             (playerPick == 3 && (computerPick == 2 || computerPick == 4)) ||
             (playerPick == 4 && (computerPick == 5 || computerPick == 2)) ||
             (playerPick == 5 && (computerPick == 3 || computerPick == 1)))
    {
        result = "win";
    }
    else
    {
        result = "lose";
    }

    Dictionary<string, object> response = 
        new() { ["results"] = result, ["player"] = playerPick, ["computer"] = computerPick };

    return response;
})
.WithName("PlayGame");

app.UseCors();

app.Run();
