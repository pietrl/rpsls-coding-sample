public class RandomNumberApiClient(HttpClient http)
{
    public async Task<int> GetRandomNumberAsync(CancellationToken cancellationToken)
    {
        var response = await http.GetAsync($"/random", cancellationToken);
        response.EnsureSuccessStatusCode();
        var jsonResponse = await response.Content.ReadFromJsonAsync<Dictionary<string, int>>(cancellationToken);
        if (jsonResponse == null || !jsonResponse.ContainsKey("random_number"))
        {
            throw new Exception("Invalid response from random number API");
        }
        return jsonResponse["random_number"];
    }
}
