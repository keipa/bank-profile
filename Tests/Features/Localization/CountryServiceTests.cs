using BankProfiles.Web.Application.Features.Localization.Services;

namespace BankProfiles.Tests.Features.Localization;

public class CountryServiceTests
{
    private readonly CountryService _sut = new();

    [Theory]
    [InlineData("uk", "United Kingdom", "GBP", "en-GB")]
    [InlineData("US", "United States", "USD", "en-US")]
    [InlineData("de", "Germany", "EUR", "de-DE")]
    [InlineData("fr", "France", "EUR", "fr-FR")]
    [InlineData("es", "Spain", "EUR", "es-ES")]
    public void GetCountryInfo_ReturnsKnownCountryData(string inputCode, string expectedName, string expectedCurrency, string expectedLanguage)
    {
        var result = _sut.GetCountryInfo(inputCode);

        Assert.NotNull(result);
        Assert.Equal(inputCode.ToLowerInvariant(), result!.Code);
        Assert.Equal(expectedName, result.Name);
        Assert.Equal(expectedCurrency, result.Currency);
        Assert.Equal(expectedLanguage, result.Language);
        Assert.False(string.IsNullOrWhiteSpace(result.Flag));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("unknown")]
    public void GetCountryInfo_ReturnsNull_ForUnknownOrInvalidCode(string inputCode)
    {
        var result = _sut.GetCountryInfo(inputCode);

        Assert.Null(result);
    }

    [Fact]
    public void GetAllCountries_ReturnsExpectedCountrySet()
    {
        var countries = _sut.GetAllCountries().ToList();

        Assert.Equal(5, countries.Count);
        Assert.Contains(countries, c => c.Code == "uk");
        Assert.Contains(countries, c => c.Code == "us");
        Assert.Contains(countries, c => c.Code == "de");
        Assert.Contains(countries, c => c.Code == "fr");
        Assert.Contains(countries, c => c.Code == "es");
    }
}
