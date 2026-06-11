# Architectural decisions

## Stack
The simplest options available, yet modern and maintainable.

- React + Vite for the frontend, using a Typescript template.
- .NET 10 with ASP.NET Core for the backend API.

## Project structure

### Backend
- A single solution with a single project due to the extremely small scope of this sample. That said, I tried to structure things in a way that would make it easy to expand to accomodate more complexity later, if necessary.
- Since there is almost no complexity to manage now, only the external API call was abstracted behind an interface in HttpClients. Everything else resides in Program.cs. In a more complex project, I would have added more abstraction layers and patterns to manage complexity and dependencies.

### Frontend
- A single React app with a single component, given the simplicity of the UI at this stage.
- For the same reason, I opted not to use state management libraries or data querying options other than fetch().

## Other decisions
- Kept CSS styling to a minimum.
- Skipped Swagger/OpenAPI documentation.