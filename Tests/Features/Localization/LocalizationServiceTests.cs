using System.Text.Json;
using BankProfiles.Tests.Infrastructure.Persistence;
using BankProfiles.Web.Application.Features.Localization.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.FileProviders;

namespace BankProfiles.Tests.Features.Localization;

public class LocalizationServiceTests
{
    [Fact]
    public void GetCurrentLanguage_ReturnsCookieLanguage_WhenSupported()
    {
        var (sut, _, tempDirectory) = CreateSut(cookieLanguage: "de-DE");

        try
        {
            var language = sut.GetCurrentLanguage();
            Assert.Equal("de-DE", language);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Theory]
    [InlineData(null)]
    [InlineData("it-IT")]
    public void GetCurrentLanguage_ReturnsDefault_WhenCookieMissingOrUnsupported(string? cookieLanguage)
    {
        var (sut, _, tempDirectory) = CreateSut(cookieLanguage: cookieLanguage);

        try
        {
            var language = sut.GetCurrentLanguage();
            Assert.Equal("en-US", language);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Fact]
    public async Task SetLanguageAsync_SetsLanguageCookie_ForSupportedLanguage()
    {
        var (sut, httpContext, tempDirectory) = CreateSut();

        try
        {
            await sut.SetLanguageAsync("de-DE");

            Assert.Contains(httpContext.Response.Headers.SetCookie, value =>
                value?.Contains("lang=de-DE", StringComparison.Ordinal) == true);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Fact]
    public async Task SetLanguageAsync_ThrowsArgumentException_ForUnsupportedLanguage()
    {
        var (sut, _, tempDirectory) = CreateSut();

        try
        {
            await Assert.ThrowsAsync<ArgumentException>(() => sut.SetLanguageAsync("it-IT"));
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Fact]
    public void GetString_ReturnsCurrentLanguageValue_WhenAvailable()
    {
        var resources = new Dictionary<string, Dictionary<string, string>>
        {
            ["en-US"] = new() { ["nav.home"] = "Home" },
            ["de-DE"] = new() { ["nav.home"] = "Startseite" }
        };

        var (sut, _, tempDirectory) = CreateSut(resources, "de-DE");

        try
        {
            var value = sut.GetString("nav.home");
            Assert.Equal("Startseite", value);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Fact]
    public void GetString_FallsBackToDefaultLanguage_WhenCurrentLanguageMissesKey()
    {
        var resources = new Dictionary<string, Dictionary<string, string>>
        {
            ["en-US"] = new() { ["nav.home"] = "Home" },
            ["de-DE"] = new() { ["other.key"] = "Anders" }
        };

        var (sut, _, tempDirectory) = CreateSut(resources, "de-DE");

        try
        {
            var value = sut.GetString("nav.home");
            Assert.Equal("Home", value);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Fact]
    public void GetString_ReturnsKey_WhenMissingFromAllLanguages()
    {
        var (sut, _, tempDirectory) = CreateSut();

        try
        {
            var value = sut.GetString("missing.translation.key");
            Assert.Equal("missing.translation.key", value);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    [Theory]
    [InlineData("uk", "en-GB")]
    [InlineData("GB", "en-GB")]
    [InlineData("us", "en-US")]
    [InlineData("de", "de-DE")]
    [InlineData("fr", "fr-FR")]
    [InlineData("es", "es-ES")]
    [InlineData("ru", "ru-RU")]
    [InlineData("ge", "ka-GE")]
    [InlineData("unknown", "en-US")]
    [InlineData("", "en-US")]
    public void GetDefaultLanguageForCountry_ReturnsMappedOrDefaultLanguage(string countryCode, string expectedLanguage)
    {
        var (sut, _, tempDirectory) = CreateSut();

        try
        {
            var language = sut.GetDefaultLanguageForCountry(countryCode);
            Assert.Equal(expectedLanguage, language);
        }
        finally
        {
            DeleteDirectory(tempDirectory);
        }
    }

    private static (LocalizationService Service, DefaultHttpContext HttpContext, string TempDirectory) CreateSut(
        Dictionary<string, Dictionary<string, string>>? resources = null,
        string? cookieLanguage = null)
    {
        var tempDirectory = Path.Combine(Path.GetTempPath(), $"localization-tests-{Guid.NewGuid():N}");
        var resourcesDirectory = Path.Combine(tempDirectory, "Resources");
        Directory.CreateDirectory(resourcesDirectory);

        var allResources = resources ?? new Dictionary<string, Dictionary<string, string>>
        {
            ["en-US"] = new() { ["nav.home"] = "Home" }
        };

        foreach (var (language, entries) in allResources)
        {
            var filePath = Path.Combine(resourcesDirectory, $"Strings.{language}.json");
            File.WriteAllText(filePath, JsonSerializer.Serialize(entries));
        }

        var httpContext = new DefaultHttpContext();
        if (!string.IsNullOrWhiteSpace(cookieLanguage))
        {
            httpContext.Request.Headers.Cookie = $"lang={cookieLanguage}";
        }

        var httpContextAccessor = new HttpContextAccessor { HttpContext = httpContext };
        var environment = new FakeWebHostEnvironment { ContentRootPath = tempDirectory };

        var service = new LocalizationService(
            httpContextAccessor,
            environment,
            TestDbContextFactory.CreateLogger<LocalizationService>());

        return (service, httpContext, tempDirectory);
    }

    private static void DeleteDirectory(string path)
    {
        if (Directory.Exists(path))
        {
            Directory.Delete(path, recursive: true);
        }
    }

    private sealed class FakeWebHostEnvironment : IWebHostEnvironment
    {
        public string EnvironmentName { get; set; } = "Development";
        public string ApplicationName { get; set; } = "BankProfiles.Tests";
        public string WebRootPath { get; set; } = string.Empty;
        public IFileProvider WebRootFileProvider { get; set; } = new NullFileProvider();
        public string ContentRootPath { get; set; } = string.Empty;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }
}
