using Microsoft.AspNetCore.SignalR;

namespace CampusGrid.API.Hubs;

public class CampusHub : Hub
{
    public async Task JoinBuildingGroup(string buildingId) =>
        await Groups.AddToGroupAsync(Context.ConnectionId, $"building-{buildingId}");

    public override async Task OnConnectedAsync()
    {
        await Clients.Caller.SendAsync("Connected", new { message = "Connected to CampusGrid", connectionId = Context.ConnectionId });
        await base.OnConnectedAsync();
    }
}
